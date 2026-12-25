// Yony's Contentful connection stores the article's JSON-LD as one `{ "@context", "@graph": [...] }` object. The
// page reads the author and the last update from its BlogPosting node, so those facts keep a single source.
import { absoluteAssetUrl } from './seo.js';

const ARTICLE_TYPES = new Set(['BlogPosting', 'Article', 'NewsArticle']);

const graphNodes = (jsonLd) => (jsonLd ? jsonLd['@graph'] ?? [jsonLd] : []);

export const articleNode = (jsonLd) => graphNodes(jsonLd).find((node) => ARTICLE_TYPES.has(node['@type']));

export const blogPostMeta = (post) => {
  const article = articleNode(post.jsonLd) ?? {};
  const sourceCover = [article.image].flat()[0];
  return {
    // The Contentful asset first: it is the copy the site serves; Yony's source URL only when there is none.
    image: post.cover ? absoluteAssetUrl(post.cover.url) : typeof sourceCover === 'string' ? sourceCover : sourceCover?.url,
    datePublished: article.datePublished ?? post.publishedAt,
    dateModified: article.dateModified ?? article.datePublished ?? post.publishedAt,
    authorName: article.author?.name,
  };
};

// Yony names the business as a separate publisher; pointing it at the site's Organization node makes Google read one
// entity, the one the rest of the site describes. Returns the page's JSON-LD graphs, none when Yony sent nothing.
export const linkPublisher = (jsonLd, { siteUrl, organizationId }) => {
  if (!jsonLd) return [];
  const siteHost = new URL(siteUrl).host;
  const link = (node) => {
    const publisherHost = node.publisher?.url && new URL(node.publisher.url, siteUrl).host;
    return ARTICLE_TYPES.has(node['@type']) && publisherHost === siteHost ? { ...node, publisher: { '@id': organizationId } } : node;
  };
  return [jsonLd['@graph'] ? { ...jsonLd, '@graph': jsonLd['@graph'].map(link) } : link(jsonLd)];
};

// Body images come as plain <img> tags from the Markdown: below the title they are never the LCP element, so they wait.
export const lazyBodyImages = (html = '') => html.replace(/<img(?![^>]*\sloading=)/g, '<img loading="lazy" decoding="async"');

// The article's opening paragraph as inline text for the list: tags go (a link cannot sit inside the card's link),
// HTML entities stay encoded. Paragraphs holding only an image are skipped.
export const bodyIntro = (html = '') =>
  [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(([, inner]) => inner.replace(/<[^>]*>/g, '').trim()).find(Boolean) ?? '';
