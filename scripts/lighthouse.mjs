// Lighthouse gate: every sitemap page, mobile and desktop, must score 100 in all four categories.
// One run is noisy (cold image CDN, machine load), so each page runs three times and the median counts.
// Lighthouse is not a project dependency: point LIGHTHOUSE_BIN at an installed CLI (and CHROME_PATH at Chrome).
// Usage: LIGHTHOUSE_BIN=… node scripts/lighthouse.mjs <base URL serving the build> [path …]
import { execFile } from 'node:child_process';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import { sitemapUrls } from '../src/lib/seo.js';

export const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];
export const FORM_FACTORS = ['mobile', 'desktop'];
const RUNS = 3;

export const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

// Median score (0-100) per category over several runs of one page.
export const medianScores = (runs) =>
  Object.fromEntries(CATEGORIES.map((category) => [category, median(runs.map((run) => Math.round(run[category] * 100)))]));

export const belowTarget = (scores, target = 100) =>
  Object.entries(scores).filter(([, score]) => score < target).map(([category, score]) => `${category} ${score}`);

const run = async (bin, url, formFactor, outFile) => {
  const preset = formFactor === 'desktop' ? ['--preset=desktop'] : [];
  await promisify(execFile)(bin, [url, ...preset, `--only-categories=${CATEGORIES.join(',')}`, '--output=json',
    `--output-path=${outFile}`, '--chrome-flags=--headless=new --no-first-run', '--quiet'], { maxBuffer: 1 << 26 });
  const { categories } = JSON.parse(await readFile(outFile, 'utf8'));
  return Object.fromEntries(CATEGORIES.map((category) => [category, categories[category].score]));
};

const main = async ([base, ...only]) => {
  const bin = process.env.LIGHTHOUSE_BIN;
  if (!base || !bin) throw new Error('Usage: LIGHTHOUSE_BIN=… node scripts/lighthouse.mjs <base URL> [path …]');
  const paths = only.length ? only : sitemapUrls(await (await fetch(new URL('/sitemap.xml', base))).text()).map((url) => new URL(url).pathname);
  const dir = await mkdtemp(path.join(tmpdir(), 'lighthouse-'));
  let failures = 0;
  for (const page of paths) {
    for (const formFactor of FORM_FACTORS) {
      const runs = [];
      for (let i = 0; i < RUNS; i++) runs.push(await run(bin, new URL(page, base).href, formFactor, path.join(dir, 'report.json')));
      const scores = medianScores(runs);
      const low = belowTarget(scores);
      failures += low.length ? 1 : 0;
      console.log(`${low.length ? '✗' : '✓'} ${formFactor.padEnd(7)} ${page} ${CATEGORIES.map((c) => scores[c]).join(' ')}${low.length ? `  (${low.join(', ')})` : ''}`);
    }
  }
  console.log(`${paths.length * FORM_FACTORS.length - failures}/${paths.length * FORM_FACTORS.length} reports at 100`);
  if (failures) process.exitCode = 1;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2));
