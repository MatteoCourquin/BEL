// One-time setup: creates the Contentful `blogPost` content type the Yony webhook writes to.
// Usage: VITE_CONTENTFUL_SPACE_ID=… CONTENTFUL_MANAGEMENT_TOKEN=… node scripts/create-blog-content-type.mjs
import { BLOG_CONTENT_TYPE } from '../server/utils/contentfulManagement.js';

const { VITE_CONTENTFUL_SPACE_ID: space, CONTENTFUL_MANAGEMENT_TOKEN: token } = process.env;
if (!space || !token) throw new Error('Set VITE_CONTENTFUL_SPACE_ID and CONTENTFUL_MANAGEMENT_TOKEN');

const url = `https://api.contentful.com/spaces/${space}/environments/master/content_types/${BLOG_CONTENT_TYPE}`;
const put = async (target, headers, body) => {
  const response = await fetch(target, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/vnd.contentful.management.v1+json', ...headers },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);
  return response.json();
};

const field = (id, name, type, extra = {}) => ({ id, name, type, localized: false, required: false, ...extra });
const contentType = await put(url, {}, {
  name: 'Article de blog (Yony)',
  displayField: 'title',
  fields: [
    field('title', 'Titre', 'Symbol', { required: true }),
    field('slug', 'Slug', 'Symbol', { required: true, validations: [{ unique: true }] }),
    field('metaTitle', 'Meta title', 'Symbol'),
    field('metaDescription', 'Meta description', 'Text'),
    field('publishedAt', 'Date de publication', 'Date', { required: true }),
    field('body', 'Contenu (HTML)', 'Text', { required: true }),
    field('faq', 'FAQ', 'Object'),
    field('jsonLd', 'JSON-LD', 'Object'),
  ],
});
await put(`${url}/published`, { 'X-Contentful-Version': contentType.sys.version });
console.log(`Content type "${BLOG_CONTENT_TYPE}" created and published.`);
