import { test } from 'node:test';
import assert from 'node:assert/strict';
import { averageColor, pngPaletteColor } from '../src/lib/image.js';

// Real 1x1 PNG returned by Contentful for Erdeven_Centre_Bourg.JPG?fm=png&w=1&h=1.
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABAQMAAAAl21bKAAAAA1BMVEWwmoV0WNb1AAAACklEQVQI12NgAAAAAgAB4iG8MwAAAABJRU5ErkJggg==', 'base64');
const respond = (body, ok = true) => async () => ({ ok, arrayBuffer: async () => body });

test('pngPaletteColor reads the palette colour of a 1x1 PNG', () => {
  assert.equal(pngPaletteColor(new Uint8Array(PIXEL)), '#b09a85');
});

test('pngPaletteColor returns undefined without a palette', () => {
  assert.equal(pngPaletteColor(new Uint8Array(PIXEL.subarray(0, 33))), undefined);
});

test('averageColor requests a 1x1 PNG and fetches each photo once', async () => {
  const requested = [];
  const fetcher = async (url) => { requested.push(url); return respond(PIXEL)(); };
  const photo = '//images.ctfassets.net/space/asset-a/hash/photo.jpg';
  assert.equal(await averageColor(photo, fetcher), '#b09a85');
  assert.equal(await averageColor(photo, fetcher), '#b09a85');
  assert.deepEqual(requested, ['https://images.ctfassets.net/space/asset-a/hash/photo.jpg?fm=png&w=1&h=1']);
});

test('averageColor resolves to undefined when the request fails', async () => {
  assert.equal(await averageColor('//images.ctfassets.net/space/asset-b/h/p.jpg', respond(undefined, false)), undefined);
  assert.equal(await averageColor('//images.ctfassets.net/space/asset-c/h/p.jpg', async () => { throw new Error('offline'); }), undefined);
});

test('imageRatio reads width / height from Contentful asset details', async () => {
  const { imageRatio } = await import('../src/lib/image.js');
  assert.equal(imageRatio({ size: 1, image: { width: 4032, height: 2268 } }), 1.778);
  assert.equal(imageRatio({ size: 1 }), undefined);
  assert.equal(imageRatio(undefined), undefined);
});
