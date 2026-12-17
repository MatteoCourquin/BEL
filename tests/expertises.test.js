import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXPERTISES } from '../src/lib/content.js';
import { SITE_URL, expertiseForTag, expertiseGraph, expertisePath, serializeJsonLd } from '../src/lib/seo.js';

test('expertiseForTag matches Contentful tags whatever the apostrophe', () => {
  assert.equal(expertiseForTag(EXPERTISES, "Aménagements autour de l'habitat")?.slug, 'lotissements');
  assert.equal(expertiseForTag(EXPERTISES, 'Aménagements autour de l’habitat')?.slug, 'lotissements');
  assert.equal(expertiseForTag(EXPERTISES, 'Programmes de voiries communales')?.slug, 'voirie-communale');
  assert.equal(expertiseForTag(EXPERTISES, "Aménagements paysagers autour d'Equipements publics")?.slug, 'equipements-publics');
  assert.equal(expertiseForTag(EXPERTISES, "Zones d'activités et centres techniques"), undefined);
  assert.equal(expertiseForTag(EXPERTISES, undefined), undefined);
});

test('every expertise has a unique slug, a meta description that fits a snippet and a FAQ', () => {
  assert.equal(new Set(EXPERTISES.map((expertise) => expertise.slug)).size, EXPERTISES.length);
  EXPERTISES.forEach((expertise) => {
    assert.ok(expertise.description.length <= 170, expertise.slug);
    assert.ok(expertise.seoTitle.length <= 65, expertise.slug);
    assert.ok(expertise.faq.length >= 3, expertise.slug);
  });
});

test('expertiseGraph describes the service, its breadcrumb, its references and its FAQ', () => {
  const [expertise] = EXPERTISES;
  const graph = JSON.parse(serializeJsonLd(expertiseGraph(expertise, [{ slug: 'erdeven-centrebourg' }])))['@graph'];
  const [crumbs, service, faq] = graph;
  assert.equal(crumbs.itemListElement[1].item, `${SITE_URL}${expertisePath(expertise.slug)}`);
  assert.equal(service['@type'], 'Service');
  assert.deepEqual(service.subjectOf, [{ '@id': `${SITE_URL}/realisation/erdeven-centrebourg#project` }]);
  assert.equal(faq['@type'], 'FAQPage');
  assert.equal(faq.mainEntity.length, expertise.faq.length);
});
