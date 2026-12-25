import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(new URL('../src/styles/motion.css', import.meta.url), 'utf8');

for (const name of ['move-right', 'move-bottom']) {
  test(`${name} replaces the arrow's Tailwind translate instead of adding a transform to it`, () => {
    const keyframes = css.match(new RegExp(`@keyframes ${name} \\{[\\s\\S]*?\\n\\}`))[0];
    assert.doesNotMatch(keyframes, /transform:/);
    assert.match(keyframes, /100% \{\s*translate: -50% -50%;/);
  });
}
