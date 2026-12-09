import * as contentful from 'contentful';
import { projectPath, sitemapXml } from '../../utils/seo.js';

const createClient = (contentful as any).createClient || (contentful as any).default?.createClient;

const STATIC_PATHS = ['/', '/realisations', '/equipe', '/presse', '/contact'];

export default defineEventHandler(async (event) => {
  const { contentfulSpaceId, contentfulAccessToken } = useRuntimeConfig().public;
  const client = createClient({ space: contentfulSpaceId, accessToken: contentfulAccessToken });
  const { items } = await client.getEntries({ content_type: 'projets', select: ['fields.name', 'sys.updatedAt'] });

  const projectEntries = items.map((item: any) => ({
    path: projectPath(item.fields.name),
    lastmod: item.sys.updatedAt,
  }));

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8');
  setHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=3600');
  return sitemapXml([...STATIC_PATHS.map((path) => ({ path })), ...projectEntries]);
});
