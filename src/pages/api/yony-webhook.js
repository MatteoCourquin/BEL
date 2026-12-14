import { CONTENTFUL_SPACE_ID, CONTENTFUL_MANAGEMENT_TOKEN, VERCEL_DEPLOY_HOOK_URL, YONY_WEBHOOK_SECRET } from 'astro:env/server';
import { createContentfulManagement } from '../../lib/contentfulManagement.js';
import { applyYonyPublication, isValidYonySignature, triggerDeployHook } from '../../lib/yonyWebhook.js';

// The only route that runs on request: Yony posts each publication here, then a new static build shows it.
export const prerender = false;

export const POST = async ({ request }) => {
  const rawBody = await request.text();
  const signed = isValidYonySignature({
    secret: YONY_WEBHOOK_SECRET,
    id: request.headers.get('webhook-id'),
    timestamp: request.headers.get('webhook-timestamp'),
    signature: request.headers.get('webhook-signature'),
    rawBody,
  });
  if (!signed) return new Response('invalid signature', { status: 401 });

  const result = await applyYonyPublication(JSON.parse(rawBody), {
    contentful: createContentfulManagement({ spaceId: CONTENTFUL_SPACE_ID, token: CONTENTFUL_MANAGEMENT_TOKEN }),
    rebuild: () => triggerDeployHook(VERCEL_DEPLOY_HOOK_URL),
  });
  return Response.json(result);
};
