import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BUDGETS, overBudget, pageScripts, weighPage } from '../scripts/budget.mjs';

test('scripts are the local src and modulepreload files, once each', () => {
  const html = `<script type="module" src="/_astro/page.js"></script>
    <link rel="modulepreload" href="/_nuxt/entry.js"><link rel="modulepreload" href="/_nuxt/entry.js">
    <script src="https://cdn.example.com/x.js"></script><link rel="stylesheet" href="/style.css">`;
  assert.deepEqual(pageScripts(html), ['/_astro/page.js', '/_nuxt/entry.js']);
});

test('a page over a budget gets one problem per limit', () => {
  assert.deepEqual(overBudget({ page: '/', htmlKb: 10, jsKb: 10 }), []);
  assert.equal(overBudget({ page: '/', htmlKb: 30, jsKb: 16 }).length, 2);
});

test('the contact page has its own script budget', () => {
  assert.deepEqual(overBudget({ page: '/contact', htmlKb: 10, jsKb: 18 }), []);
  assert.equal(overBudget({ page: '/contact', htmlKb: 10, jsKb: BUDGETS.jsKbByPage['/contact'] + 1 }).length, 1);
});

test('a page is weighed with the scripts it loads', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'budget-'));
  fs.mkdirSync(path.join(root, 'equipe'));
  fs.mkdirSync(path.join(root, '_astro'));
  fs.writeFileSync(path.join(root, '_astro', 'a.js'), 'console.log(1);'.repeat(200));
  fs.writeFileSync(path.join(root, 'equipe', 'index.html'), '<script src="/_astro/a.js"></script><h1>Équipe</h1>');
  const row = weighPage(root, path.join(root, 'equipe', 'index.html'));
  assert.equal(row.page, '/equipe');
  assert.equal(row.scripts, 1);
  assert.ok(row.jsKb > 0 && row.htmlKb > 0);
  fs.rmSync(root, { recursive: true });
});
