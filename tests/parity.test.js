import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareSnapshots, parityPaths, seoSnapshot } from '../scripts/parity.mjs';

const page = `<html><head>
<title>BEL &amp; co · Accueil</title>
<meta name="description" content="Bureau d&#39;études">
<meta property="og:url" content="https://www.be-legavre.com/">
<link rel="canonical" href="https://www.be-legavre.com/">
<script type="application/ld+json">{"name":"BEL","@type":"Organization"}</script>
</head><body>
<h1>Bureau <span>d'études</span></h1>
<a href="/equipe">Équipe</a><a href="https://www.be-legavre.com/contact">Contact</a>
<a href="#top">Haut</a><a href="https://example.com/">Ailleurs</a><a href="/equipe">Encore</a>
</body></html>`;

test('a snapshot keeps the SEO fields, decoded and normalised', () => {
  const snapshot = seoSnapshot(page, 'https://www.be-legavre.com');
  assert.equal(snapshot.title, 'BEL & co · Accueil');
  assert.equal(snapshot.description, "Bureau d'études");
  assert.equal(snapshot.canonical, 'https://www.be-legavre.com/');
  assert.equal(snapshot['og:url'], 'https://www.be-legavre.com/');
  assert.deepEqual(snapshot.h1, ["Bureau d'études"]);
  assert.deepEqual(snapshot.internalLinks, ['/contact', '/equipe']);
});

test('JSON-LD compares equal whatever the key order', () => {
  const reordered = page.replace('{"name":"BEL","@type":"Organization"}', '{"@type":"Organization","name":"BEL"}');
  const origin = 'https://www.be-legavre.com';
  assert.deepEqual(compareSnapshots(seoSnapshot(page, origin), seoSnapshot(reordered, origin)), []);
});

test('a changed field is reported with both values', () => {
  const differences = compareSnapshots({ status: 200, title: 'A' }, { status: 200, title: 'B' });
  assert.deepEqual(differences, [{ field: 'title', reference: 'A', candidate: 'B' }]);
});

test('paths cover the sitemap and every legacy project slug', () => {
  const sitemap = '<urlset><url><loc>https://www.be-legavre.com/</loc></url><url><loc>https://www.be-legavre.com/equipe</loc></url></urlset>';
  assert.deepEqual(parityPaths(sitemap, { 'old-slug': 'new-slug' }), ['/', '/equipe', '/realisation/old-slug']);
});
