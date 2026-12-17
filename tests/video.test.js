import { test } from 'node:test';
import assert from 'node:assert/strict';
import { videoUrl } from '../src/lib/image.js';

const CONTENTFUL = '//videos.ctfassets.net/2e7v1br887hi/2VLEchPqXP0x8OPOKu3nJa/f686/Caden_City_Park.mp4';

test('videoUrl falls back to the Contentful original without a base URL', () => {
  assert.equal(videoUrl(CONTENTFUL, ''), `https:${CONTENTFUL}`);
});

test('videoUrl points to the re-encoded copy named by asset id', () => {
  assert.equal(videoUrl(CONTENTFUL, 'https://cdn.example.com/videos/'), 'https://cdn.example.com/videos/2VLEchPqXP0x8OPOKu3nJa.mp4');
});
