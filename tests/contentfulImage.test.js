import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PROJECT_CARD_IMAGE,
  PROJECT_CARD_IMAGE_2X,
  PROJECT_CARD_IMAGE_3X,
  contentfulImageSrcset,
  contentfulImageUrl,
} from '../utils/contentfulImage.js';

const protocolRelative = '//images.ctfassets.net/space/asset/hash/photo.jpg';
const absolute = 'https://images.ctfassets.net/space/asset/hash/photo.jpg';

test('contentfulImageUrl prefixes protocol-relative Contentful URLs', () => {
  assert.equal(
    contentfulImageUrl(protocolRelative, { width: 448, height: 448, quality: 80 }),
    `${absolute}?w=448&h=448&fit=fill&fm=webp&q=80`,
  );
});

test('contentfulImageUrl keeps an already absolute URL and requested size', () => {
  assert.equal(
    contentfulImageUrl(absolute, { width: 896, height: 896, quality: 80 }),
    `${absolute}?w=896&h=896&fit=fill&fm=webp&q=80`,
  );
});

test('contentfulImageUrl appends params when the source already has a query', () => {
  assert.equal(
    contentfulImageUrl(`${absolute}?foo=1`, { width: 448, height: 448, quality: 80 }),
    `${absolute}?foo=1&w=448&h=448&fit=fill&fm=webp&q=80`,
  );
});

test('contentfulImageUrl returns an empty string when the photo is missing', () => {
  assert.equal(contentfulImageUrl('', PROJECT_CARD_IMAGE), '');
  assert.equal(contentfulImageUrl(undefined, PROJECT_CARD_IMAGE), '');
});

test('contentfulImageSrcset lists 1x, 2x and 3x card sizes', () => {
  assert.equal(
    contentfulImageSrcset(protocolRelative, [PROJECT_CARD_IMAGE, PROJECT_CARD_IMAGE_2X, PROJECT_CARD_IMAGE_3X]),
    `${absolute}?w=448&h=448&fit=fill&fm=webp&q=80 448w, ${absolute}?w=896&h=896&fit=fill&fm=webp&q=80 896w, ${absolute}?w=1344&h=1344&fit=fill&fm=webp&q=80 1344w`,
  );
});
