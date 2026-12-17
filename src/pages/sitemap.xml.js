import { EXPERTISES } from '../lib/content.js';
import { sitemapEntries, sitemapXml } from '../lib/seo.js';
import { getBlogPosts, getProjects } from '../lib/siteContent.js';

// Prerendered with the pages, so it lists exactly the pages this build produced.
export const GET = async () => {
  const [projects, posts] = await Promise.all([getProjects(), getBlogPosts()]);
  return new Response(sitemapXml(sitemapEntries({ expertises: EXPERTISES, projects, posts })), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
