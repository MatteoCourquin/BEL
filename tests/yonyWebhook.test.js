import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { isValidYonySignature, blogEntryId, blogPostFields, applyYonyPublication, triggerDeployHook } from '../src/lib/yonyWebhook.js';
import { createContentfulManagement } from '../src/lib/contentfulManagement.js';

const KEY = Buffer.from('test-signing-key-for-yony-webhook');
const SECRET = `whsec_${KEY.toString('base64')}`;
const NOW = 1_733_400_000_000;
const sign = (id, timestamp, body, key = KEY) => `v1,${createHmac('sha256', key).update(`${id}.${timestamp}.${body}`).digest('base64')}`;
const request = (overrides = {}) => {
  const base = { secret: SECRET, id: 'msg_1', timestamp: String(NOW / 1000), rawBody: '{"event":"ping"}', now: NOW };
  return { ...base, signature: sign(base.id, base.timestamp, base.rawBody), ...overrides };
};

test('isValidYonySignature accepts a Standard Webhooks v1 signature', () => {
  assert.equal(isValidYonySignature(request()), true);
});

test('isValidYonySignature finds the valid signature among several candidates', () => {
  const valid = request();
  assert.equal(isValidYonySignature({ ...valid, signature: `v1,AAAA ${valid.signature}` }), true);
});

test('isValidYonySignature rejects a tampered body, a wrong key, a stale or non-numeric timestamp and a missing secret', () => {
  const valid = request();
  assert.equal(isValidYonySignature({ ...valid, rawBody: '{"event":"article.deleted"}' }), false);
  assert.equal(isValidYonySignature({ ...valid, signature: sign(valid.id, valid.timestamp, valid.rawBody, Buffer.from('other')) }), false);
  assert.equal(isValidYonySignature({ ...valid, now: NOW + 6 * 60 * 1000 }), false);
  assert.equal(isValidYonySignature({ ...valid, timestamp: 'abc' }), false);
  assert.equal(isValidYonySignature({ ...valid, secret: '' }), false);
  assert.equal(isValidYonySignature({ ...valid, signature: undefined }), false);
});

test('blogEntryId is stable, distinct per slug and a valid Contentful id', () => {
  const long = 'a'.repeat(120);
  assert.equal(blogEntryId('choisir-un-crm'), blogEntryId('choisir-un-crm'));
  assert.notEqual(blogEntryId('choisir-un-crm'), blogEntryId('choisir-un-erp'));
  assert.match(blogEntryId(long), /^[a-z0-9-]{1,64}$/);
});

test('blogPostFields maps the Yony content to locale-keyed Contentful fields', () => {
  const fields = blogPostFields({
    slug: 'vrd-lotissement', title: 'VRD de lotissement', metaTitle: '', metaDescription: 'Desc', publishedAt: '2026-12-05',
    body: { html: '<h2>Coût</h2>' }, faq: [{ question: 'Q', answer: 'A' }], jsonLd: [{ '@type': 'BlogPosting' }],
  }, 'fr');
  assert.deepEqual(fields.metaTitle, { fr: 'VRD de lotissement' });
  assert.deepEqual(fields.body, { fr: '<h2>Coût</h2>' });
  assert.deepEqual(fields.faq, { fr: [{ question: 'Q', answer: 'A' }] });
});

// Records every call and answers from a small in-memory entry store.
const fakeContentful = (entries = {}) => {
  const calls = [];
  const fetch = async (url, { method, headers }) => {
    const path = url.replace(/^.*\/environments\/master/, '');
    calls.push(`${method} ${path} ${headers['X-Contentful-Version'] ?? headers['X-Contentful-Content-Type'] ?? ''}`.trim());
    const id = path.split('/')[2];
    const json = (status, body) => ({ ok: status < 400, status, json: async () => body, text: async () => '' });
    if (method === 'GET' && path === '/locales') return json(200, { items: [{ code: 'en-US', default: false }, { code: 'fr', default: true }] });
    if (method === 'GET') return entries[id] ? json(200, entries[id]) : json(404, {});
    if (method === 'PUT' && !path.endsWith('/published')) return json(200, { sys: { version: (entries[id]?.sys.version ?? 0) + 1 } });
    return json(method === 'DELETE' ? 204 : 200, {});
  };
  return { calls, client: createContentfulManagement({ spaceId: 'space', token: 'token', fetch }) };
};

test('Contentful client creates then publishes a new entry, and updates an existing one with its version', async () => {
  const fresh = fakeContentful();
  assert.equal(await fresh.client.defaultLocale(), 'fr');
  await fresh.client.upsertAndPublish('yony-1', {});
  assert.deepEqual(fresh.calls.slice(1), ['GET /entries/yony-1', 'PUT /entries/yony-1 blogPost', 'PUT /entries/yony-1/published 1']);

  const existing = fakeContentful({ 'yony-1': { sys: { version: 4, publishedVersion: 3 } } });
  await existing.client.upsertAndPublish('yony-1', {});
  assert.deepEqual(existing.calls, ['GET /entries/yony-1', 'PUT /entries/yony-1 4', 'PUT /entries/yony-1/published 5']);
});

test('Contentful client unpublishes before deleting, and ignores an entry that does not exist', async () => {
  const existing = fakeContentful({ 'yony-1': { sys: { version: 4, publishedVersion: 3 } } });
  await existing.client.remove('yony-1');
  assert.deepEqual(existing.calls, ['GET /entries/yony-1', 'DELETE /entries/yony-1/published', 'DELETE /entries/yony-1']);

  const missing = fakeContentful();
  await missing.client.remove('yony-1');
  assert.deepEqual(missing.calls, ['GET /entries/yony-1']);
});

test('Contentful client names the failing call when the space or token is wrong', async () => {
  const fetch = async () => ({ ok: false, status: 404, text: async () => 'NotFound' });
  const client = createContentfulManagement({ spaceId: 'space', token: 'token', fetch });
  await assert.rejects(client.defaultLocale(), /Contentful GET \/locales answered 404/);
});

const fakeWebhookDeps = () => {
  const calls = [];
  const contentful = {
    defaultLocale: async () => 'fr',
    upsertAndPublish: async (id) => calls.push(['upsert', id]),
    unpublish: async (id) => calls.push(['unpublish', id]),
    remove: async (id) => calls.push(['remove', id]),
  };
  const rebuild = async () => calls.push(['rebuild']);
  return { calls, deps: { contentful, rebuild } };
};
const article = { slug: 'mon-article', title: 'Titre', url: 'https://www.be-legavre.com/blog/mon-article', publishedAt: '2026-12-15', body: { html: '<p>x</p>' } };

test('applyYonyPublication stores a published article, then rebuilds', async () => {
  const { calls, deps } = fakeWebhookDeps();
  const result = await applyYonyPublication({ event: 'article.published', destination: { provider: 'webhook' }, content: article }, deps);
  assert.deepEqual(result, { ok: true, url: article.url });
  assert.deepEqual(calls, [['upsert', blogEntryId('mon-article')], ['rebuild']]);
});

test('applyYonyPublication unpublishes and deletes by slug, then rebuilds', async () => {
  const { calls, deps } = fakeWebhookDeps();
  await applyYonyPublication({ event: 'article.unpublished', destination: { provider: 'webhook' }, target: { slug: 'a' } }, deps);
  await applyYonyPublication({ event: 'article.deleted', destination: { provider: 'webhook' }, target: { slug: 'b' } }, deps);
  assert.deepEqual(calls, [['unpublish', blogEntryId('a')], ['rebuild'], ['remove', blogEntryId('b')], ['rebuild']]);
});

test('applyYonyPublication ignores pings, other CMS destinations and unknown events', async () => {
  const { calls, deps } = fakeWebhookDeps();
  await applyYonyPublication({ event: 'ping' }, deps);
  await applyYonyPublication({ event: 'article.published', destination: { provider: 'sanity' }, content: article }, deps);
  await applyYonyPublication({ event: 'article.archived', destination: { provider: 'webhook' } }, deps);
  assert.deepEqual(calls, []);
});

test('triggerDeployHook posts to the hook, skips without a URL and reports a failure', async () => {
  const posts = [];
  await triggerDeployHook('https://hook.example', async (url, init) => (posts.push([url, init.method]), { ok: true }));
  await triggerDeployHook('', async () => assert.fail('no URL, no call'));
  assert.deepEqual(posts, [['https://hook.example', 'POST']]);
  await assert.rejects(triggerDeployHook('https://hook.example', async () => ({ ok: false, status: 404 })), /404/);
});
