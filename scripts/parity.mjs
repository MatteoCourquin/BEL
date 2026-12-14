// SEO parity between two deployments: every sitemap path and every legacy redirect must answer the same
// status, redirect target, head tags, h1, JSON-LD and internal links on both.
// Usage: node scripts/parity.mjs <reference base URL> <candidate base URL>
import { pathToFileURL } from 'node:url';
import { sitemapUrls } from '../src/lib/seo.js';
import { LEGACY_PROJECT_SLUGS } from '../src/lib/legacyProjectSlugs.js';

const decode = (text) =>
  text.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const clean = (text) => decode(text.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1];

const metaContent = (html, key, value) =>
  [...html.matchAll(/<meta\s[^>]*>/gi)].map(([tag]) => tag).find((tag) => attr(tag, key) === value);

// Sorting object keys makes two equal JSON-LD graphs compare equal whatever order they were serialised in.
const sortKeys = (value) =>
  Array.isArray(value) ? value.map(sortKeys)
    : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortKeys(value[key])]))
      : value;

export const seoSnapshot = (html, origin) => {
  const snapshot = {
    title: clean(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ''),
    canonical: attr([...html.matchAll(/<link\s[^>]*>/gi)].map(([tag]) => tag).find((tag) => attr(tag, 'rel') === 'canonical') ?? '', 'href'),
    h1: [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map(([, inner]) => clean(inner)),
    jsonLd: [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
      .map(([, json]) => JSON.stringify(sortKeys(JSON.parse(json)))).sort(),
    internalLinks: [...new Set([...html.matchAll(/<a\s[^>]*href="([^"#]+)/gi)]
      .map(([, href]) => decode(href))
      .map((href) => (href.startsWith(origin) ? href.slice(origin.length) || '/' : href))
      .filter((href) => href.startsWith('/') && !href.startsWith('//')))].sort(),
  };
  for (const [key, name] of [['description', 'description'], ['robots', 'robots']]) {
    snapshot[key] = decode(attr(metaContent(html, 'name', name) ?? '', 'content') ?? '');
  }
  for (const name of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type']) {
    snapshot[name] = decode(attr(metaContent(html, 'property', name) ?? '', 'content') ?? '');
  }
  return snapshot;
};

export const compareSnapshots = (reference, candidate) =>
  Object.keys({ ...reference, ...candidate })
    .filter((key) => JSON.stringify(reference[key]) !== JSON.stringify(candidate[key]))
    .map((key) => ({ field: key, reference: reference[key], candidate: candidate[key] }));

export const parityPaths = (sitemapXml, legacySlugs) => [
  ...sitemapUrls(sitemapXml).map((url) => new URL(url).pathname),
  ...Object.keys(legacySlugs).map((slug) => `/realisation/${slug}`),
];

const capture = async (base, path) => {
  const response = await fetch(new URL(path, base), { redirect: 'manual', headers: { 'user-agent': 'agent-local' } });
  const location = response.headers.get('location');
  const result = { status: response.status, location: location && new URL(location, base).pathname };
  if (response.status === 200) Object.assign(result, seoSnapshot(await response.text(), 'https://www.be-legavre.com'));
  return result;
};

const inBatches = async (items, size, task) => {
  const results = [];
  for (let index = 0; index < items.length; index += size) results.push(...(await Promise.all(items.slice(index, index + size).map(task))));
  return results;
};

const main = async ([reference, candidate]) => {
  if (!reference || !candidate) throw new Error('Usage: node scripts/parity.mjs <reference base URL> <candidate base URL>');
  const sitemap = await (await fetch(new URL('/sitemap.xml', reference))).text();
  const paths = parityPaths(sitemap, LEGACY_PROJECT_SLUGS);
  const reports = await inBatches(paths, 6, async (path) => ({
    path,
    differences: compareSnapshots(await capture(reference, path), await capture(candidate, path)),
  }));
  const failing = reports.filter((report) => report.differences.length);
  for (const { path, differences } of failing) {
    console.log(`✗ ${path}`);
    for (const { field, reference: before, candidate: after } of differences) {
      console.log(`    ${field}\n      - ${JSON.stringify(before)}\n      + ${JSON.stringify(after)}`);
    }
  }
  console.log(`${paths.length - failing.length}/${paths.length} paths match`);
  process.exitCode = failing.length ? 1 : 0;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2));
