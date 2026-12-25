import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const theme = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8');
const hex = (name) => theme.match(new RegExp(`--color-${name}: (#[0-9a-f]{6});`))[1];
const rgb = (color) => [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
const luminance = (channels) => {
  const [r, g, b] = channels.map((value) => value / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (text, background, opacity = 1) => {
  const behind = rgb(background);
  const seen = rgb(text).map((value, i) => value * opacity + behind[i] * (1 - opacity));
  const [light, dark] = [luminance(seen), luminance(behind)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};
const mutedOpacity = Number(theme.match(/--color-muted: color-mix\(in srgb, var\(--color-black\) (\d+)%/)[1]) / 100;

test('text tokens reach 4.5:1 on every background they are used on (WCAG 1.4.3)', () => {
  for (const [text, background, opacity] of [
    ['black', 'white'], ['gold-dark', 'white'], ['gold-dark', 'gold-soft'], ['white', 'gold-dark'], ['error', 'white'],
    ['gold-light', 'black'], ['black', 'white', mutedOpacity], ['black', 'surface', mutedOpacity],
  ]) {
    const ratio = contrast(hex(text), hex(background), opacity);
    assert.ok(ratio >= 4.5, `${text} on ${background}: ${ratio.toFixed(2)}`);
  }
});

test('field borders reach 3:1 on white (WCAG 1.4.11)', () => {
  assert.ok(contrast(hex('field'), hex('white')) >= 3);
});
