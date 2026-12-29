import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { isCandidate, isWorthIt, optimizeImage, republishAsset, webpName } from '../scripts/optimize-contentful-assets.mjs';

test('only JPEG and PNG originals are candidates, so a second run changes nothing', () => {
  assert.deepEqual(['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'video/mp4'].map((contentType) => isCandidate({ contentType })), [true, true, false, false, false]);
  assert.equal(isCandidate(undefined), false);
});

test('a file is replaced only when it gets at least 20% lighter', () => {
  assert.equal(isWorthIt(100, 80), true);
  assert.equal(isWorthIt(100, 81), false);
});

test('webpName swaps the extension', () => {
  assert.equal(webpName('Erdeven.Centre.JPG'), 'Erdeven.Centre.webp');
});

test('optimizeImage caps the long side, applies the EXIF orientation and never enlarges', async () => {
  const image = (width, height) => sharp({ create: { width, height, channels: 3, background: '#a7904a' } });
  const large = await sharp(await optimizeImage(await image(4000, 2000).withMetadata({ orientation: 6 }).jpeg().toBuffer())).metadata();
  assert.deepEqual([large.format, large.width, large.height, large.orientation], ['webp', 1280, 2560, undefined]);
  const small = await sharp(await optimizeImage(await image(300, 200).png().toBuffer())).metadata();
  assert.deepEqual([small.width, small.height], [300, 200]);
});

// A minimal Contentful: the processed file gets its URL on the second read after `process`.
const fakeContentful = (asset) => {
  const calls = [];
  let reads = 0;
  const fetcher = async (url, { method = 'GET', headers, body } = {}) => {
    calls.push([method, url.replace(/^.*\/(assets|uploads)/, '$1'), headers['X-Contentful-Version']]);
    if (url.endsWith('/uploads')) return Response.json({ sys: { id: 'upload-1' } });
    if (url.endsWith('/process')) return new Response(null, { status: 204 });
    if (method === 'PUT' && body) {
      asset = { sys: { ...asset.sys, version: asset.sys.version + 1 }, fields: JSON.parse(body).fields };
    } else if (method === 'GET' && asset.fields.file.fr?.uploadFrom && ++reads === 2) {
      asset = { sys: { ...asset.sys, version: asset.sys.version + 1 }, fields: { ...asset.fields, file: { fr: { url: '//new' } } } };
    }
    return Response.json(asset);
  };
  return { calls, options: { space: 's', token: 't', fetcher, wait: async () => {} }, fields: () => asset.fields };
};
const file = { fr: { fileName: 'photo.jpg', contentType: 'image/jpeg', url: '//old' } };

test('republishAsset uploads, waits for processing, then publishes the version it read', async () => {
  const contentful = fakeContentful({ sys: { version: 8, publishedVersion: 7 }, fields: { title: { fr: 'Photo' }, file } });
  assert.equal(await republishAsset('a', Buffer.from('x'), contentful.options), undefined);
  assert.deepEqual(contentful.calls, [
    ['GET', 'assets/a', undefined],
    ['POST', 'uploads', undefined],
    ['PUT', 'assets/a', '8'],
    ['PUT', 'assets/a/files/fr/process', '9'],
    ['GET', 'assets/a', undefined],
    ['GET', 'assets/a', undefined],
    ['PUT', 'assets/a/published', '10'],
  ]);
  assert.deepEqual(contentful.fields().title, { fr: 'Photo' });
});

test('republishAsset leaves assets with a pending draft or several locales untouched', async () => {
  const draft = fakeContentful({ sys: { version: 9, publishedVersion: 7 }, fields: { file } });
  assert.equal(await republishAsset('a', Buffer.from('x'), draft.options), 'has unpublished changes');
  const localized = fakeContentful({ sys: { version: 8, publishedVersion: 7 }, fields: { file: { ...file, en: file.fr } } });
  assert.equal(await republishAsset('a', Buffer.from('x'), localized.options), 'has one file per locale');
  assert.equal(draft.calls.length + localized.calls.length, 2);
});

test('republishAsset stops on an API error without publishing', async () => {
  const contentful = fakeContentful({ sys: { version: 8, publishedVersion: 7 }, fields: { file } });
  const fetcher = async (url, init) => (url.endsWith('/process') ? new Response('nope', { status: 422 }) : contentful.options.fetcher(url, init));
  await assert.rejects(republishAsset('a', Buffer.from('x'), { ...contentful.options, fetcher }), /422/);
  assert.equal(contentful.calls.some(([, url]) => url.endsWith('/published')), false);
});
