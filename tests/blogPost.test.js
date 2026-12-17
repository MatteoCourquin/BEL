import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blogPostMeta, lazyBodyImages, linkPublisher } from '../src/lib/blogPost.js';

const blogPosting = {
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: 'Choisir un bureau VRD',
  datePublished: '2026-12-05',
  dateModified: '2026-12-08T10:00:00.000Z',
  author: { '@type': 'Person', name: 'Léa' },
  publisher: { '@type': 'Organization', name: 'BEL', url: 'https://www.be-legavre.com' },
  image: ['https://cdn.example.com/cover.jpg'],
};

test('blogPostMeta reads the cover, dates and author from the Yony BlogPosting', () => {
  const post = { publishedAt: '2026-12-05', jsonLd: [{ '@type': 'FAQPage' }, blogPosting] };
  assert.deepEqual(blogPostMeta(post), {
    image: 'https://cdn.example.com/cover.jpg',
    datePublished: '2026-12-05',
    dateModified: '2026-12-08T10:00:00.000Z',
    authorName: 'Léa',
  });
});

test('blogPostMeta falls back to the publish date and leaves out what Yony did not send', () => {
  assert.deepEqual(blogPostMeta({ publishedAt: '2026-12-05', jsonLd: [] }), {
    image: undefined,
    datePublished: '2026-12-05',
    dateModified: '2026-12-05',
    authorName: undefined,
  });
});

test('linkPublisher points a publisher on the site domain at the site Organization, and leaves others alone', () => {
  const site = { siteUrl: 'https://www.be-legavre.com', organizationId: 'https://www.be-legavre.com/#organization' };
  const [linked, faq] = linkPublisher([blogPosting, { '@type': 'FAQPage' }], site);
  assert.deepEqual(linked.publisher, { '@id': 'https://www.be-legavre.com/#organization' });
  assert.equal(linked.headline, 'Choisir un bureau VRD');
  assert.deepEqual(faq, { '@type': 'FAQPage' });
  const foreign = { ...blogPosting, publisher: { '@type': 'Organization', name: 'X', url: 'https://other.example' } };
  assert.deepEqual(linkPublisher([foreign], site)[0].publisher, foreign.publisher);
});

test('lazyBodyImages defers body images and keeps an explicit loading attribute', () => {
  assert.equal(lazyBodyImages('<p><img src="a.jpg" alt="A"></p>'), '<p><img loading="lazy" decoding="async" src="a.jpg" alt="A"></p>');
  assert.equal(lazyBodyImages('<img loading="eager" src="a.jpg">'), '<img loading="eager" src="a.jpg">');
});
