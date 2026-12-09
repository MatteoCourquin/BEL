import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SITE_URL,
  absoluteAssetUrl,
  organizationGraph,
  projectGraph,
  projectListGraph,
  projectPath,
  serializeJsonLd,
  sitemapXml,
} from '../utils/seo.js';

const project = {
  title: 'Baden - Giratoire de Tourlarec',
  date: '2023-05-01',
  shortdescription: 'Création d’un giratoire.',
  photos: ['//images.ctfassets.net/a.jpg', 'https://example.com/b.jpg'],
};

test('serializeJsonLd escapes "<" so a value cannot close the script tag', () => {
  const output = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
  assert.ok(!output.includes('<'));
  assert.deepEqual(JSON.parse(output), { name: '</script><script>alert(1)</script>' });
});

test('projectPath matches the slug used by site links', () => {
  assert.equal(projectPath('Baden - Giratoire de Tourlarec'), '/realisation/baden-giratoiredetourlarec');
});

test('absoluteAssetUrl adds https to protocol-relative URLs only', () => {
  assert.equal(absoluteAssetUrl('//images.ctfassets.net/a.jpg'), 'https://images.ctfassets.net/a.jpg');
  assert.equal(absoluteAssetUrl('https://example.com/b.jpg'), 'https://example.com/b.jpg');
});

test('organizationGraph exposes NAP data and the founding year', () => {
  const [organization, website] = organizationGraph()['@graph'];
  assert.equal(organization.address.addressLocality, 'Theix-Noyalo');
  assert.equal(organization.telephone, '+33297475327');
  assert.equal(organization.foundingDate, '1988');
  assert.deepEqual(website.publisher, { '@id': organization['@id'] });
});

test('projectGraph builds breadcrumb, absolute images and location', () => {
  const [breadcrumb, work] = projectGraph(project)['@graph'];
  assert.equal(work.url, `${SITE_URL}/realisation/baden-giratoiredetourlarec`);
  assert.deepEqual(work.image, ['https://images.ctfassets.net/a.jpg', 'https://example.com/b.jpg']);
  assert.deepEqual(work.contentLocation, { '@type': 'Place', name: 'Baden' });
  assert.equal(work.abstract, 'Création d’un giratoire.');
  assert.equal(breadcrumb.itemListElement.length, 3);
  assert.equal(breadcrumb.itemListElement[2].item, work.url);
});

test('projectGraph omits location and abstract when unknown', () => {
  const [, work] = projectGraph({ ...project, title: 'Projet sans commune', shortdescription: '' })['@graph'];
  assert.equal(work.contentLocation, undefined);
  assert.equal(work.abstract, undefined);
});

test('projectListGraph lists projects in order with absolute URLs', () => {
  const [, list] = projectListGraph([project, { ...project, title: 'Arzon - Chemin du Prince' }])['@graph'];
  assert.deepEqual(
    list.itemListElement.map((item) => [item.position, item.url]),
    [
      [1, `${SITE_URL}/realisation/baden-giratoiredetourlarec`],
      [2, `${SITE_URL}/realisation/arzon-cheminduprince`],
    ],
  );
});

test('sitemapXml keeps a single entry per path', () => {
  const xml = sitemapXml([{ path: '/a', lastmod: '2024-01-01' }, { path: '/a', lastmod: '2025-01-01' }]);
  assert.equal(xml.match(/<url>/g).length, 1);
  assert.match(xml, /2024-01-01/);
});

test('sitemapXml escapes values and only writes lastmod when known', () => {
  const xml = sitemapXml([{ path: '/' }, { path: '/a&b', lastmod: '2024-01-01T00:00:00Z' }]);
  assert.match(xml, /<url><loc>https:\/\/www\.be-legavre\.com\/<\/loc><\/url>/);
  assert.match(xml, /<loc>https:\/\/www\.be-legavre\.com\/a&amp;b<\/loc><lastmod>2024-01-01T00:00:00Z<\/lastmod>/);
});
