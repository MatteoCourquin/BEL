// Weight budget of every built page: Brotli size of its HTML and of the local scripts it loads.
// Works on any static output (Nuxt `.output/public`, Astro `dist`). Exits 1 when a page is over budget.
// Usage: node scripts/budget.mjs <build output directory>
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';

const KB = 1024;
// Budgets from docs/static-migration-plan.md; /contact also loads the form sender.
export const BUDGETS = { htmlKb: 25, jsKb: 15, jsKbByPage: { '/contact': 20 } };

const brotliSize = (bytes) => zlib.brotliCompressSync(bytes).length;

// Every local script a page makes the browser download: <script src> and <link rel="modulepreload">.
export const pageScripts = (html) =>
  [...new Set([...html.matchAll(/<(?:script|link)\s[^>]*>/gi)]
    .map(([tag]) => tag.match(/\s(?:src|href)="([^"]+\.m?js)"/i)?.[1])
    .filter((url) => url && url.startsWith('/') && !url.startsWith('//')))];

export const overBudget = ({ page, htmlKb, jsKb }, budgets = BUDGETS) => {
  const jsLimit = budgets.jsKbByPage[page] ?? budgets.jsKb;
  return [
    htmlKb > budgets.htmlKb && `HTML ${htmlKb.toFixed(1)} kB > ${budgets.htmlKb} kB`,
    jsKb > jsLimit && `JS ${jsKb.toFixed(1)} kB > ${jsLimit} kB`,
  ].filter(Boolean);
};

const htmlFiles = (dir) =>
  fs.readdirSync(dir, { recursive: true }).filter((file) => file.endsWith('index.html')).map((file) => path.join(dir, file));

export const weighPage = (root, file) => {
  const html = fs.readFileSync(file);
  const scripts = pageScripts(html.toString());
  const jsBytes = scripts.reduce((sum, url) => {
    const scriptFile = path.join(root, url);
    return sum + (fs.existsSync(scriptFile) ? brotliSize(fs.readFileSync(scriptFile)) : 0);
  }, 0);
  const page = `/${path.relative(root, path.dirname(file)).split(path.sep).join('/')}`.replace(/\/$/, '') || '/';
  return { page, htmlKb: brotliSize(html) / KB, jsKb: jsBytes / KB, scripts: scripts.length };
};

const main = ([dir]) => {
  if (!dir) throw new Error('Usage: node scripts/budget.mjs <build output directory>');
  const rows = htmlFiles(dir).map((file) => weighPage(dir, file)).sort((a, b) => b.jsKb - a.jsKb);
  const failing = rows.map((row) => ({ ...row, problems: overBudget(row) })).filter((row) => row.problems.length);
  console.table(rows.map(({ page, htmlKb, jsKb, scripts }) => ({ page, 'HTML kB': htmlKb.toFixed(1), 'JS kB': jsKb.toFixed(1), scripts })));
  for (const { page, problems } of failing) console.log(`✗ ${page}: ${problems.join(', ')}`);
  console.log(`${rows.length - failing.length}/${rows.length} pages within budget`);
  process.exitCode = failing.length ? 1 : 0;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
