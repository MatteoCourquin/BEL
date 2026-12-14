import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const TOLERANCE_SECONDS = 5 * 60;

// Standard Webhooks v1, as Yony signs it: HMAC-SHA256 of "id.timestamp.body" keyed with the base64-decoded secret.
export const isValidYonySignature = ({ secret, id, timestamp, signature, rawBody, now = Date.now() }) => {
  const seconds = Number(timestamp);
  if (!secret || !id || !signature || !Number.isFinite(seconds)) return false;
  if (Math.abs(now / 1000 - seconds) > TOLERANCE_SECONDS) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${rawBody}`).digest();
  return signature.split(' ').some((candidate) => {
    if (!candidate.startsWith('v1,')) return false;
    const given = Buffer.from(candidate.slice(3), 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
};

// Contentful entry ids allow 64 characters at most; hashing the slug keeps any slug valid and the upsert idempotent.
export const blogEntryId = (slug) => `yony-${createHash('sha256').update(slug).digest('hex').slice(0, 32)}`;

export const blogPostFields = (content, locale) => {
  const fields = {
    slug: content.slug,
    title: content.title,
    metaTitle: content.metaTitle || content.title,
    metaDescription: content.metaDescription || '',
    publishedAt: content.publishedAt,
    body: content.body.html,
    faq: content.faq ?? [],
    jsonLd: content.jsonLd ?? [],
  };
  return Object.fromEntries(Object.entries(fields).map(([name, value]) => [name, { [locale]: value }]));
};

// Applies one verified `yony.publication` v1 payload to Contentful, then asks for a new build when the blog changed.
// Contract: YONY-APP/docs/publication-webhook.md. A retry re-applies the same upsert, so no webhook-id store is needed.
export const applyYonyPublication = async (payload, { contentful, rebuild }) => {
  // A Sanity or Webflow notification announces an article that lives in that CMS: storing it here would duplicate it.
  if (payload.event === 'ping' || payload.destination?.provider !== 'webhook') return { ok: true };

  let result = { ok: true };
  if (payload.event === 'article.published') {
    const { content } = payload;
    await contentful.upsertAndPublish(blogEntryId(content.slug), blogPostFields(content, await contentful.defaultLocale()));
    result = { ok: true, url: content.url };
  } else if (payload.event === 'article.unpublished') {
    await contentful.unpublish(blogEntryId(payload.target.slug));
  } else if (payload.event === 'article.deleted') {
    await contentful.remove(blogEntryId(payload.target.slug));
  } else {
    return result;
  }
  await rebuild();
  return result;
};

// Vercel deploy hooks start a production build on a plain POST; without a URL (local runs) nothing is built.
export const triggerDeployHook = async (url, fetch = globalThis.fetch) => {
  if (!url) return;
  const response = await fetch(url, { method: 'POST' });
  if (!response.ok) throw new Error(`Deploy hook answered ${response.status}`);
};
