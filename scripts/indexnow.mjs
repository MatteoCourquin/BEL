// Notify IndexNow search engines of every URL in the production sitemap.
// Run after a production deploy: yarn indexnow
import { SITE_URL, indexNowPayload, sitemapUrls } from '../src/lib/seo.js';

const KEY = 'dc80a09df0f831bf821e57795aea7cb3';

const sitemap = await fetch(`${SITE_URL}/sitemap.xml`, { headers: { 'User-Agent': 'agent-local' } });
if (!sitemap.ok) throw new Error(`Sitemap request failed: ${sitemap.status}`);
const urls = sitemapUrls(await sitemap.text());

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'User-Agent': 'agent-local' },
  body: JSON.stringify(indexNowPayload(urls, KEY)),
});
// 200 and 202 both mean the submission was accepted.
if (![200, 202].includes(response.status)) throw new Error(`IndexNow rejected the submission: ${response.status} ${await response.text()}`);
console.log(`IndexNow: ${urls.length} URLs submitted (HTTP ${response.status}).`);
