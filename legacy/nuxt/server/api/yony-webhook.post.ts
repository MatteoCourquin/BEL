import { isValidYonySignature, blogEntryId, blogPostFields } from '../utils/yonyWebhook.js';
import { createContentfulManagement } from '../utils/contentfulManagement.js';

// Receives Yony's `yony.publication` v1 webhook and stores each article as a Contentful `blogPost`.
// Contract: YONY-APP/docs/publication-webhook.md. A retry re-applies the same upsert, so no webhook-id store is needed.
export default defineEventHandler(async (event) => {
  const { yonyWebhookSecret, contentfulSpaceId, contentfulManagementToken } = useRuntimeConfig();
  const rawBody = (await readRawBody(event, 'utf8')) ?? '';
  const signed = isValidYonySignature({
    secret: yonyWebhookSecret,
    id: getHeader(event, 'webhook-id'),
    timestamp: getHeader(event, 'webhook-timestamp'),
    signature: getHeader(event, 'webhook-signature'),
    rawBody,
  });
  if (!signed) throw createError({ statusCode: 401, statusMessage: 'invalid signature' });

  const payload = JSON.parse(rawBody);
  // A Sanity or Webflow notification announces an article that lives in that CMS: storing it here would duplicate it.
  if (payload.event === 'ping' || payload.destination?.provider !== 'webhook') return { ok: true };

  const contentful = createContentfulManagement({ spaceId: contentfulSpaceId, token: contentfulManagementToken });
  if (payload.event === 'article.published') {
    const { content } = payload;
    await contentful.upsertAndPublish(blogEntryId(content.slug), blogPostFields(content, await contentful.defaultLocale()));
    return { ok: true, url: content.url };
  }
  if (payload.event === 'article.unpublished') await contentful.unpublish(blogEntryId(payload.target.slug));
  if (payload.event === 'article.deleted') await contentful.remove(blogEntryId(payload.target.slug));
  return { ok: true };
});
