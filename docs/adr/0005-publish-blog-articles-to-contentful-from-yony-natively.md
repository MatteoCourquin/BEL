# 5. Publish blog articles to Contentful from Yony natively

Date: 2026-12-17

## Status

Proposed

Supersedes [ADR-0003](0003-receive-yony-articles-in-contentful-through-a-webhook.md)

## Context

[ADR-0003](0003-receive-yony-articles-in-contentful-through-a-webhook.md) received each Yony article through Yony's signed publication webhook: a Vercel function checked the signature, wrote the article to a Contentful `blogPost` entry with a management token, then called the Vercel deploy hook.

Since then the site became fully static ([ADR-0004](0004-build-the-site-as-static-html-with-astro.md)). The webhook was its only server function, and it needed three secrets on Vercel (`YONY_WEBHOOK_SECRET`, `CONTENTFUL_MANAGEMENT_TOKEN`, `VERCEL_DEPLOY_HOOK_URL`).

Yony also connects to Contentful natively. Given a content type, it maps on its own the title, slug, meta title, meta description, the publish date, a Media field for the cover (it uploads the image as a Contentful asset), a Markdown or Rich Text body and a JSON-LD field, and it handles unpublish and delete. It upserts by slug, so a republish updates the entry.

A static site also has to rebuild when anything else changes in Contentful: a project or a press article edited by hand did not trigger a build with the ADR-0003 setup either.

## Decision

We will publish blog articles from Yony straight into Contentful through its native connection, and rebuild the site from a Contentful webhook that calls the Vercel deploy hook on every entry and asset publish, unpublish and delete.

The `blogPost` content type (`scripts/create-blog-content-type.mjs`) uses the field ids Yony maps without manual setup: `title`, `slug`, `metaTitle`, `metaDescription`, `publishedAt`, `cover` (Media), `body` (long text, Markdown) and `jsonLd` (object). The build renders the Markdown with `marked`. The Yony publication webhook route is removed.

## Options considered

### Option A — Yony's native Contentful connection, Contentful webhook to the deploy hook (chosen)
- Pros: no server function and no secret on Vercel; the cover arrives as a Contentful asset, so the page serves it as AVIF and WebP through the image API; one rebuild trigger covers blog posts, projects and press alike; Yony reports Contentful's validation errors in its own interface.
- Cons: the Contentful webhook is set up by hand in the Contentful space; a deploy hook URL lives in Contentful; Contentful's free plan limits the number of webhooks.

### Option B — Keep the Yony publication webhook as a Vercel function (ADR-0003)
- Pros: already written and tested; works with sites that have no CMS.
- Cons: the only server code of a static site, with three secrets to rotate; the cover stays an external URL Yony does not upload, so it cannot use the image API; edits made in Contentful still do not rebuild the site.

### Option C — Yony's native Contentful connection, rebuild from Yony's « Lien de mise en ligne » only
- Pros: no Contentful webhook to set up.
- Cons: edits made in Contentful directly (projects, press, a fix to an article) never rebuild the site; with a Contentful webhook as well, each Yony publish builds twice.

## Consequences

### Positive
- The deployment has no function at all: `astro build` reports `mode: "static"` and `.vercel/output/functions` is not emitted.
- Three Vercel variables are no longer needed; the webhook route, its Contentful write client and its tests (267 lines) are deleted.
- The article cover is the LCP image: it is served as a 16:9 AVIF or WebP rendition and preloaded, never the original file, and the share image is a 1200 × 630 JPEG rendition of it.
- Any published change in Contentful reaches the site after one build (about 1 to 2 minutes).

### Negative
- `marked` is a new build-time dependency; it ships no code to visitors.
- The Contentful webhook and the content type are created by hand once per space; a missing webhook means changes wait for the next deploy.
- Yony's « Lien de mise en ligne » must stay empty, or each Yony publish builds twice.

### Neutral
- The author and the last update still come from the `BlogPosting` node of Yony's JSON-LD, which is now one `@graph` object instead of a list.
- ADR-0003's code remains in the Git history if a site without Contentful ever needs it.

## References
- Yony Contentful connection: `YONY-APP/apps/web/lib/cms/providers/contentful.ts` (field mapping `suggestContentfulMapping`)
- Contentful webhooks: https://www.contentful.com/developers/docs/webhooks/overview/
- Vercel deploy hooks: https://vercel.com/docs/deploy-hooks
