# 3. Receive Yony articles in Contentful through a webhook

Date: 2026-12-14

## Status

Superseded by [ADR-0005](0005-publish-blog-articles-to-contentful-from-yony-natively.md)

## Context

Blog articles are written and published from Yony. A site without a CMS connector receives them through Yony's signed publication webhook (`yony.publication` v1): one `POST` per publish, unpublish or delete, which must answer `2xx` within 6 seconds for the publish to succeed in Yony.

The site was deployed as fully static files (`nuxt generate`): no code runs on a request, and there is no store to write an article to. Its content already comes from Contentful.

## Decision

We will receive the webhook in a Nitro route, `POST /api/yony-webhook`, and store each article as a Contentful `blogPost` entry through the Content Management API. The entry id is derived from the slug, so a republish or a retried send updates the same entry.

To deploy that route, Vercel builds with `nuxt build` instead of `nuxt generate`, and every page stays prerendered (`nitro.prerender.crawlLinks`). Only the webhook, and an article published after the last build, run as a function.

## Options considered

### Option A — Contentful entries (chosen)
- Pros: the site already reads Contentful; the client can correct an article in the editor they know; no write access to the code repository.
- Cons: needs a management token with write access stored in Vercel; a new content type to create once.

### Option B — JSON files committed to the GitHub repository
- Pros: no Contentful model change; Vercel rebuilds on the push.
- Cons: every article becomes a bot commit on the client's repository; needs a GitHub token able to push to `main`; editing an article means editing code.

## Consequences

- Two secrets in Vercel: `NUXT_YONY_WEBHOOK_SECRET` and `NUXT_CONTENTFUL_MANAGEMENT_TOKEN`. A missing secret makes every call fail with `401`, never accept an unsigned call.
- The blog list and the sitemap are prerendered: they show a new article after the next build. Yony's « Lien de mise en ligne » set to a Vercel deploy hook triggers that build on each publish.
- The article body is HTML rendered with `v-html`. It is trusted because only a request signed with the shared secret can write it.
- Contentful `Text` fields hold at most 50,000 characters, which bounds the HTML body of one article.
