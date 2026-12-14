import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatSlug } from '../src/lib/slug.js';
import { LEGACY_PROJECT_SLUGS, LEGACY_TAB_SLUGS, currentTabSlug, legacyProjectRedirects } from '../src/lib/legacyProjectSlugs.js';
import { EXPERTISES } from '../src/lib/content.js';

test('formatSlug folds accents, drops apostrophes and hyphenates words', () => {
  assert.equal(formatSlug('Île-Aux-Moines - Extension Cimetière'), 'ile-aux-moines-extension-cimetiere');
  assert.equal(formatSlug("Crac'h - Place de la République"), 'crach-place-de-la-republique');
  assert.equal(formatSlug('Saint-Gildas-de-Rhuys - Bot Penal '), 'saint-gildas-de-rhuys-bot-penal');
  assert.equal(formatSlug('Zones d’activités et centres techniques'), 'zones-dactivites-et-centres-techniques');
});

test('formatSlug is stable on its own output, so a slug in the URL finds its project', () => {
  Object.values(LEGACY_PROJECT_SLUGS).forEach((slug) => {
    assert.equal(formatSlug(slug.replace(/-\d+$/, '')), slug.replace(/-\d+$/, ''));
  });
});

test('legacy redirects are permanent, never chain and never point to themselves', () => {
  const rules = legacyProjectRedirects(LEGACY_PROJECT_SLUGS);
  const sources = new Set(Object.keys(rules));
  Object.entries(rules).forEach(([from, { redirect }]) => {
    assert.equal(redirect.statusCode, 301);
    assert.notEqual(from, redirect.to);
    assert.ok(!sources.has(redirect.to), `${from} chains to another redirect`);
  });
  assert.equal(rules['/realisation/le-aux-moines-extensioncimetire'].redirect.to, '/realisation/ile-aux-moines-extension-cimetiere');
});

test('currentTabSlug maps every old category tab to a current one and keeps other values', () => {
  const categories = [...EXPERTISES.map((expertise) => expertise.tag), 'Zones d’activités et centres techniques'];
  const currentTabs = categories.map(formatSlug);
  for (const oldTab of Object.keys(LEGACY_TAB_SLUGS)) assert.ok(currentTabs.includes(currentTabSlug(oldTab)), oldTab);
  assert.equal(currentTabSlug('amnagementsurbains'), 'amenagements-urbains');
  assert.equal(currentTabSlug('amenagements-urbains'), 'amenagements-urbains');
  assert.equal(currentTabSlug(undefined), undefined);
});
