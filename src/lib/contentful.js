// Contentful reads for the static build: pure entry → view-model mappers, plus a store that runs each query once
// per build, so 46 pages cost 3 requests in total. Ported from legacy/nuxt/app.vue.
import { PROJECT_ORDER, cleanTitle, projectSlugs } from './seo.js';
import { averageColor as defaultAverageColor, imageRatio } from './image.js';
import { marked } from 'marked';

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const isText = (node) => node.nodeType === 'text';
const isHyperlink = (node) => node.nodeType === 'hyperlink' && Boolean(node.data?.uri);
const linkText = (node) => node.content.map((child) => child.value).join('');

// Rich text paragraphs to HTML: plain text and links only, one <p> per paragraph (marks are not rendered).
export const richTextToHtml = (paragraphs) =>
  paragraphs
    .map((paragraph) => {
      const inline = paragraph.content
        .map((node) => {
          if (isHyperlink(node)) return `<a class="link" target="_blank" href="${escapeHtml(node.data.uri)}">${escapeHtml(linkText(node))}</a>`;
          return isText(node) ? escapeHtml(node.value) : '';
        })
        .filter(Boolean);
      return `<p class="pb-4">${inline.join('')}</p>`;
    })
    .join('');

// Rich text paragraphs to one plain-text line, for meta descriptions and cards.
export const richTextToText = (paragraphs) =>
  paragraphs
    .map((paragraph) => paragraph.content.map((node) => (isHyperlink(node) ? node.content[0].value : node.value)).filter(Boolean).join(''))
    .join(' ');

export const projectFromEntry = ({ fields, sys }, slug) => ({
  title: cleanTitle(fields.name),
  slug,
  updatedAt: sys?.updatedAt,
  date: fields.date,
  tags: fields.tags,
  shortdescription: richTextToText(fields.description.content),
  description: richTextToHtml(fields.description.content),
  photos: fields.photos ? fields.photos.map((photo) => photo.fields.file.url) : [],
  // Width / height of each photo, so the gallery reserves its final layout before the files arrive.
  photoRatios: fields.photos ? fields.photos.map((photo) => imageRatio(photo.fields.file.details)) : [],
  video: fields.video ? fields.video.fields.file.url : undefined,
});

export const articleFromEntry = ({ fields }) => ({
  title: fields.title,
  subtitle: fields.subtitle,
  content: richTextToHtml(fields.content.content),
  date: fields.date,
  photo: fields.photo ? fields.photo.fields.file.url : '',
});

// Yony writes the body as Markdown and the JSON-LD as one `@graph` object (its native Contentful connection).
// `marked` runs at build time only: the page ships plain HTML.
export const blogPostFromEntry = ({ fields, sys }) => {
  const cover = fields.cover?.fields;
  return {
    title: fields.title,
    slug: fields.slug,
    metaTitle: fields.metaTitle,
    metaDescription: fields.metaDescription,
    publishedAt: fields.publishedAt,
    cover: cover?.file && {
      url: cover.file.url,
      ratio: imageRatio(cover.file.details),
      alt: cover.description || cover.title || '',
    },
    body: marked.parse(fields.body ?? ''),
    jsonLd: fields.jsonLd,
    updatedAt: sys.updatedAt,
  };
};

// The SDK puts the API's JSON error body in `message`.
const isUnknownContentType = (error) => {
  try {
    return JSON.parse(error.message).details.errors.some((detail) => detail.name === 'unknownContentType');
  } catch {
    return false;
  }
};

// `getClient` is called on the first query only, so importing this module needs no credentials.
// Unlike the Nuxt app, a failed query throws: a build must stop rather than deploy a site without content.
export const createContentStore = (getClient, { averageColor = defaultAverageColor } = {}) => {
  const once = (load) => {
    let promise;
    return () => (promise ??= load(getClient()));
  };

  const getProjects = once(async (client) => {
    const { items } = await client.getEntries({ content_type: 'projets', order: PROJECT_ORDER, limit: 1000 });
    const slugs = projectSlugs(items.map((item) => item.fields.name));
    const projects = items.map((item, index) => projectFromEntry(item, slugs[index]));
    const colors = await Promise.all(projects.map((project) => project.photos[0] && averageColor(project.photos[0])));
    return projects.map((project, index) => ({ ...project, color: colors[index] }));
  });

  const getArticles = once(async (client) => {
    const { items } = await client.getEntries({ content_type: 'articles', order: '-fields.date' });
    return items.map(articleFromEntry);
  });

  const getBlogPosts = once(async (client) => {
    try {
      const { items } = await client.getEntries({ content_type: 'blogPost', order: '-fields.publishedAt', limit: 1000 });
      const posts = items.map(blogPostFromEntry);
      const colors = await Promise.all(posts.map((post) => post.cover && averageColor(post.cover.url)));
      return posts.map((post, index) => ({ ...post, color: colors[index] }));
    } catch (error) {
      // The blogPost type is created once by scripts/create-blog-content-type.mjs (ADR 0005); until then, no posts.
      if (isUnknownContentType(error)) return [];
      throw error;
    }
  });

  return { getProjects, getArticles, getBlogPosts };
};
