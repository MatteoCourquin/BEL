import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blogPostMeta, bodyIntro, lazyBodyImages, linkPublisher } from '../src/lib/blogPost.js';

const blogPosting = {
  '@type': 'BlogPosting',
  headline: 'Choisir un bureau VRD',
  datePublished: '2026-12-05',
  dateModified: '2026-12-08T10:00:00.000Z',
  author: { '@type': 'Person', name: 'Léa' },
  publisher: { '@type': 'Organization', name: 'BEL', url: 'https://www.be-legavre.com' },
  image: ['https://cdn.example.com/cover.jpg'],
};
// The shape Yony's Contentful connection writes into the JSON-LD field.
const jsonLd = { '@context': 'https://schema.org', '@graph': [blogPosting, { '@type': 'FAQPage' }] };
const site = { siteUrl: 'https://www.be-legavre.com', organizationId: 'https://www.be-legavre.com/#organization' };

test('blogPostMeta prefers the Contentful cover and reads dates and author from the BlogPosting node', () => {
  const post = { publishedAt: '2026-12-05', cover: { url: '//images.ctfassets.net/s/a/cover.jpg' }, jsonLd };
  assert.deepEqual(blogPostMeta(post), {
    image: 'https://images.ctfassets.net/s/a/cover.jpg',
    datePublished: '2026-12-05',
    dateModified: '2026-12-08T10:00:00.000Z',
    authorName: 'Léa',
  });
});

test('blogPostMeta falls back to Yony cover URL, then to the publish date, and leaves out what is missing', () => {
  assert.equal(blogPostMeta({ publishedAt: '2026-12-05', jsonLd }).image, 'https://cdn.example.com/cover.jpg');
  assert.deepEqual(blogPostMeta({ publishedAt: '2026-12-05' }), {
    image: undefined,
    datePublished: '2026-12-05',
    dateModified: '2026-12-05',
    authorName: undefined,
  });
});

test('linkPublisher points a publisher on the site domain at the site Organization, and leaves others alone', () => {
  const [graph] = linkPublisher(jsonLd, site);
  assert.deepEqual(graph['@graph'][0].publisher, { '@id': site.organizationId });
  assert.equal(graph['@graph'][0].headline, 'Choisir un bureau VRD');
  assert.deepEqual(graph['@graph'][1], { '@type': 'FAQPage' });
  const foreign = { ...blogPosting, publisher: { '@type': 'Organization', name: 'X', url: 'https://other.example' } };
  assert.deepEqual(linkPublisher({ '@graph': [foreign] }, site)[0]['@graph'][0].publisher, foreign.publisher);
  assert.deepEqual(linkPublisher(undefined, site), []);
});

test('lazyBodyImages defers body images and keeps an explicit loading attribute', () => {
  assert.equal(lazyBodyImages('<p><img src="a.jpg" alt="A"></p>'), '<p><img loading="lazy" decoding="async" src="a.jpg" alt="A"></p>');
  assert.equal(lazyBodyImages('<img loading="eager" src="a.jpg">'), '<img loading="eager" src="a.jpg">');
});

test('bodyIntro returns the first paragraph with text, without its tags', () => {
  const html = '<h2>Titre</h2><p><img src="a.jpg" alt="A"></p>\n<p>Un <a href="/x"><strong>projet</strong></a> R&amp;D.</p><p>Suite</p>';
  assert.equal(bodyIntro(html), 'Un projet R&amp;D.');
  assert.equal(bodyIntro('<h2>Titre</h2>'), '');
  assert.equal(bodyIntro(undefined), '');
});
