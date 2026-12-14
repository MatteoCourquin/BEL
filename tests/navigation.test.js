import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeDotPath } from '../src/lib/navigation.js';

test('a section page marks its own link', () => {
  assert.equal(activeDotPath('/equipe'), '/equipe');
  assert.equal(activeDotPath('/presse/'), '/presse');
});

test('a project page marks Réalisations', () => {
  assert.equal(activeDotPath('/realisation/maison-a-vannes'), '/realisations');
});

test('home, contact and other pages mark nothing', () => {
  for (const path of ['/', '/contact', '/mentions-legales', '/realisationsx']) assert.equal(activeDotPath(path), undefined);
});
