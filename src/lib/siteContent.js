// The build's single content store. Pages import only the getter they render, so no page carries another
// page's data. The credentials are `astro:env` secrets: read at build time, never written into any output.
import contentful from 'contentful';
import { CONTENTFUL_ACCESS_TOKEN, CONTENTFUL_SPACE_ID } from 'astro:env/server';
import { createContentStore } from './contentful.js';

// contentful 10 is CommonJS: its functions sit on the default export.
export const { getProjects, getArticles, getBlogPosts } = createContentStore(() =>
  contentful.createClient({ space: CONTENTFUL_SPACE_ID, accessToken: CONTENTFUL_ACCESS_TOKEN }),
);
