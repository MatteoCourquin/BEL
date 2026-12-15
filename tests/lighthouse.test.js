import { test } from 'node:test';
import assert from 'node:assert/strict';
import { belowTarget, median, medianScores } from '../scripts/lighthouse.mjs';

const run = (performance) => ({ performance, accessibility: 1, 'best-practices': 1, seo: 1 });

test('median ignores one noisy run out of three', () => {
  assert.equal(median([1, 0.87, 1]), 1);
  assert.equal(median([0.9, 0.95, 1]), 0.95);
});

test('medianScores rounds each category to 0-100 and belowTarget lists the ones under 100', () => {
  const scores = medianScores([run(0.99), run(0.87), run(1)]);
  assert.deepEqual(scores, { performance: 99, accessibility: 100, 'best-practices': 100, seo: 100 });
  assert.deepEqual(belowTarget(scores), ['performance 99']);
  assert.deepEqual(belowTarget(medianScores([run(1), run(0.98), run(1)])), []);
});
