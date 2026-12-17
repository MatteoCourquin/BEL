import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SITE_URL,
  absoluteAssetUrl,
  cleanTitle,
  faqGraph,
  organizationGraph,
  projectGraph,
  projectListGraph,
  projectCommunes,
  projectDescription,
  projectPath,
  projectSlugs,
  serializeJsonLd,
  sitemapEntries,
  sitemapXml,
  sitemapUrls,
  indexNowPayload,
} from '../src/lib/seo.js';
import { HOME_FAQ } from '../src/lib/content.js';
import { contentfulImage, contentfulSrcset } from '../src/lib/image.js';

const project = {
  title: 'Baden - Giratoire de Tourlarec',
  slug: 'baden-giratoiredetourlarec',
  date: '2023-05-01',
  shortdescription: 'Création d’un giratoire.',
  photos: ['//images.ctfassets.net/a.jpg', 'https://example.com/b.jpg'],
};

test('serializeJsonLd escapes "<" so a value cannot close the script tag', () => {
  const output = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
  assert.ok(!output.includes('<'));
  assert.deepEqual(JSON.parse(output), { name: '</script><script>alert(1)</script>' });
});

test('projectSlugs builds readable slugs and suffixes titles that differ only by spaces', () => {
  assert.deepEqual(
    projectSlugs(['Baden - Giratoire de Tourlarec', 'Saint-Gildas-de-Rhuys - Bot Penal ', 'Saint-Gildas-de-Rhuys - Bot Penal', 'Saint-Gildas-de-Rhuys -  Bot Penal']),
    ['baden-giratoire-de-tourlarec', 'saint-gildas-de-rhuys-bot-penal', 'saint-gildas-de-rhuys-bot-penal-2', 'saint-gildas-de-rhuys-bot-penal-3'],
  );
});

test('projectPath prefixes the slug', () => {
  assert.equal(projectPath('baden-giratoiredetourlarec'), '/realisation/baden-giratoiredetourlarec');
});

test('cleanTitle trims and collapses whitespace', () => {
  assert.equal(cleanTitle('Saint-Gildas-de-Rhuys -  Kerdouin  '), 'Saint-Gildas-de-Rhuys - Kerdouin');
});

test('absoluteAssetUrl adds https to protocol-relative URLs only', () => {
  assert.equal(absoluteAssetUrl('//images.ctfassets.net/a.jpg'), 'https://images.ctfassets.net/a.jpg');
  assert.equal(absoluteAssetUrl('https://example.com/b.jpg'), 'https://example.com/b.jpg');
});

test('organizationGraph exposes NAP data and the founding year', () => {
  const [organization, website] = organizationGraph()['@graph'];
  assert.equal(organization.address.addressLocality, 'Theix-Noyalo');
  assert.equal(organization.telephone, '+33297475327');
  assert.equal(organization.email, 'etudes@be-legavre.com');
  assert.equal(organization.foundingDate, '1988-07-04');
  assert.deepEqual(organization.openingHoursSpecification[0].dayOfWeek, ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  assert.equal(organization.legalName, "Bureau d'Études Legavre");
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
  const [, list] = projectListGraph([project, { ...project, title: 'Arzon - Chemin du Prince', slug: 'arzon-cheminduprince' }])['@graph'];
  assert.deepEqual(
    list.itemListElement.map((item) => [item.position, item.url]),
    [
      [1, `${SITE_URL}/realisation/baden-giratoiredetourlarec`],
      [2, `${SITE_URL}/realisation/arzon-cheminduprince`],
    ],
  );
});

test('sitemapXml escapes values and only writes lastmod when known', () => {
  const xml = sitemapXml([{ path: '/' }, { path: '/a&b', lastmod: '2024-01-01T00:00:00Z' }]);
  assert.match(xml, /<url><loc>https:\/\/www\.be-legavre\.com\/<\/loc><\/url>/);
  assert.match(xml, /<loc>https:\/\/www\.be-legavre\.com\/a&amp;b<\/loc><lastmod>2024-01-01T00:00:00Z<\/lastmod>/);
});

test('projectCommunes lists each commune once, alphabetically, with its latest project', () => {
  const communes = projectCommunes([
    { title: 'Sarzeau - Port', slug: 'sarzeau-port' },
    { title: 'Baden - Giratoire', slug: 'baden-giratoire' },
    { title: 'Baden - Voie cyclable', slug: 'baden-voiecyclable' },
    { title: 'Projet sans commune', slug: 'projetsanscommune' },
  ]);
  assert.deepEqual(communes, [
    { name: 'Baden', slug: 'baden-giratoire', count: 2 },
    { name: 'Sarzeau', slug: 'sarzeau-port', count: 1 },
  ]);
});

test('faqGraph maps questions and answers to a FAQPage', () => {
  const graph = faqGraph([{ question: 'Q ?', answer: 'R.' }]);
  assert.equal(graph['@type'], 'FAQPage');
  assert.deepEqual(graph.mainEntity[0], { '@type': 'Question', name: 'Q ?', acceptedAnswer: { '@type': 'Answer', text: 'R.' } });
});

test('HOME_FAQ entries all have a question and an answer', () => {
  assert.ok(HOME_FAQ.length >= 5);
  HOME_FAQ.forEach(({ question, answer }) => assert.ok(question.endsWith('?') && answer.length > 40));
});

test('projectDescription prefers a meaningful summary and caps the length', () => {
  const generic = projectDescription({ title: 'Baden - Tourlarec', tags: 'Programmes de voiries communales', shortdescription: 'Tourlarec' });
  assert.equal(generic, 'Baden - Tourlarec (Programmes de voiries communales) : réalisation de BEL, bureau d\'études VRD dans le Morbihan.');
  const long = projectDescription({ title: 'X', tags: 'Y', shortdescription: 'a '.repeat(200) });
  assert.ok(long.length <= 155 && long.endsWith('…'));
});

test('contentfulImage requests a resized webp rendition', () => {
  assert.equal(contentfulImage('//images.ctfassets.net/a.jpg', { width: 640 }), 'https://images.ctfassets.net/a.jpg?fm=webp&q=70&w=640');
  assert.equal(
    contentfulImage('//images.ctfassets.net/a.jpg', { width: 400, ratio: 4 / 3, format: 'jpg', quality: 80 }),
    'https://images.ctfassets.net/a.jpg?fm=jpg&q=80&w=400&h=300&fit=fill',
  );
});

test('contentfulSrcset lists one candidate per width', () => {
  assert.equal(
    contentfulSrcset('//x/a.jpg', [320, 640], { ratio: 1 }),
    'https://x/a.jpg?fm=webp&q=70&w=320&h=320&fit=fill 320w, https://x/a.jpg?fm=webp&q=70&w=640&h=640&fit=fill 640w',
  );
});

test('sitemapUrls extracts every loc and indexNowPayload targets the site host', () => {
  const urls = sitemapUrls(sitemapXml([{ path: '/' }, { path: '/contact' }]));
  assert.deepEqual(urls, [`${SITE_URL}/`, `${SITE_URL}/contact`]);
  assert.deepEqual(indexNowPayload(urls, 'abc'), {
    host: 'www.be-legavre.com',
    key: 'abc',
    keyLocation: `${SITE_URL}/abc.txt`,
    urlList: urls,
  });
});

test('sitemapEntries leaves the blog index out while it has no article', () => {
  const paths = (posts) => sitemapEntries({ expertises: [], projects: [], posts }).map(({ path }) => path);
  assert.ok(!paths([]).includes('/blog'));
  assert.ok(paths([{ slug: 'guide' }]).includes('/blog'));
});

test('sitemapEntries lists fixed pages, trades, projects and posts with their lastmod', () => {
  const entries = sitemapEntries({
    expertises: [{ slug: 'voirie' }],
    projects: [{ slug: 'baden', updatedAt: '2024-02-01T00:00:00Z' }],
    posts: [{ slug: 'guide', updatedAt: '2024-03-01T00:00:00Z' }],
  });
  assert.deepEqual(entries.slice(0, 2), [{ path: '/' }, { path: '/realisations' }]);
  assert.deepEqual(entries.slice(-3), [
    { path: '/expertises/voirie' },
    { path: '/realisation/baden', lastmod: '2024-02-01T00:00:00Z' },
    { path: '/blog/guide', lastmod: '2024-03-01T00:00:00Z' },
  ]);
  assert.equal(entries.length, 10);
});
