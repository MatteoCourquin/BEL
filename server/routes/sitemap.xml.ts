import * as contentful from 'contentful';
import { PROJECT_ORDER, expertisePath, projectPath, projectSlugs, sitemapXml } from '~~/utils/seo.js';
import { EXPERTISES } from '~~/utils/content.js';

const createClient = (contentful as any).createClient || (contentful as any).default?.createClient;

const STATIC_PATHS = [
  '/', '/realisations', '/equipe', '/presse', '/contact', '/mentions-legales',
  ...EXPERTISES.map((expertise) => expertisePath(expertise.slug)),
];

export default defineEventHandler(async (event) => {
  const { contentfulSpaceId, contentfulAccessToken } = useRuntimeConfig();
  const client = createClient({ space: contentfulSpaceId, accessToken: contentfulAccessToken });
  const { items } = await client.getEntries({ content_type: 'projets', order: PROJECT_ORDER, limit: 1000, select: ['fields.name', 'sys.updatedAt'] });

  const slugs = projectSlugs(items.map((item: any) => item.fields.name));
  const projectEntries = items.map((item: any, index: number) => ({
    path: projectPath(slugs[index]),
    lastmod: item.sys.updatedAt,
  }));

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8');
  setHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=3600');
  return sitemapXml([...STATIC_PATHS.map((path) => ({ path })), ...projectEntries]);
});
