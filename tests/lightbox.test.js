import { test } from 'node:test';
import assert from 'node:assert/strict';
import { swipeStep, wrapIndex } from '../src/lib/lightbox.js';

test('indexes wrap at both ends', () => {
  assert.equal(wrapIndex(3, 3), 0);
  assert.equal(wrapIndex(-1, 3), 2);
  assert.equal(wrapIndex(1, 3), 1);
});

test('only a clear horizontal drag pages the gallery', () => {
  assert.equal(swipeStep(-80, 10), 1);
  assert.equal(swipeStep(80, 10), -1);
  assert.equal(swipeStep(30, 0), 0);
  assert.equal(swipeStep(-80, 120), 0, 'a vertical scroll is not a swipe');
});
