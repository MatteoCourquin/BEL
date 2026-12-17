import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageTransitionName, routeNameForPath } from '../src/lib/pageTransition.js';

test('moving right in the header order pushes', () => {
  assert.equal(pageTransitionName('equipe', 'realisations'), 'page-forward');
  assert.equal(pageTransitionName('contact', 'presse'), 'page-forward');
});

test('moving left in the header order pops', () => {
  assert.equal(pageTransitionName('realisations', 'presse'), 'page-back');
});

test('home always pops', () => {
  for (const from of ['realisations', 'realisation-projet', 'equipe', 'presse', 'contact', 'mentions-legales']) {
    assert.equal(pageTransitionName('index', from), 'page-back');
  }
});

test('a project page is deeper than the list and shallower than the next section', () => {
  assert.equal(pageTransitionName('realisation-projet', 'realisations'), 'page-forward');
  assert.equal(pageTransitionName('realisations', 'realisation-projet'), 'page-back');
  assert.equal(pageTransitionName('equipe', 'realisation-projet'), 'page-forward');
});

test('one project to another, or an unknown route, pushes', () => {
  assert.equal(pageTransitionName('realisation-projet', 'realisation-projet'), 'page-forward');
  assert.equal(pageTransitionName(undefined, 'contact'), 'page-forward');
});

test('URL paths map to the route names the ranks use', () => {
  assert.equal(routeNameForPath('/'), 'index');
  assert.equal(routeNameForPath('/equipe/'), 'equipe');
  assert.equal(routeNameForPath('/realisation/vannes-diro'), 'realisation-projet');
  assert.equal(pageTransitionName(routeNameForPath('/'), routeNameForPath('/presse')), 'page-back');
});
