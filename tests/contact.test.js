import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTACT_SOURCES, withContactSource } from '../src/lib/content.js';

test('withContactSource appends the answer and leaves the message alone without one', () => {
  assert.equal(withContactSource('Projet de lotissement', ''), 'Projet de lotissement');
  assert.equal(withContactSource('Projet', 'Recherche Google'), 'Projet\n\nComment nous avez-vous connus : Recherche Google');
  assert.equal(withContactSource('', 'Autre'), 'Comment nous avez-vous connus : Autre');
  assert.ok(CONTACT_SOURCES.includes('Recherche Google'));
});
