import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countUpValue } from '../src/lib/countUp.js';

test('a count-up starts at 0, ends on the target and never overshoots', () => {
  assert.equal(countUpValue(1988, 0), 0);
  assert.equal(countUpValue(1988, 1), 1988);
  assert.equal(countUpValue(1988, 2), 1988);
  assert.ok(countUpValue(80, 0.5) > 40, 'ease-out runs ahead of linear');
});
