import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyLegacyEnvNames } from '../src/lib/legacyEnv.js';

test('applyLegacyEnvNames copies a Nuxt name only when the current one is unset', () => {
  const env = applyLegacyEnvNames({ VITE_CONTENTFUL_SPACE_ID: 'old', CONTENTFUL_ACCESS_TOKEN: 'new', VITE_CONTENTFUL_ACCESS_TOKEN: 'old' });
  assert.equal(env.CONTENTFUL_SPACE_ID, 'old');
  assert.equal(env.CONTENTFUL_ACCESS_TOKEN, 'new');
  assert.equal('YONY_WEBHOOK_SECRET' in env, false);
});
