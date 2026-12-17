// Yony sends an article's cover, author and last update only inside its JSON-LD (contract `yony.publication` v1),
// and the webhook stores that JSON-LD as is: the page reads these facts there, so they have one source.
const ARTICLE_TYPES = new Set(['BlogPosting', 'Article', 'NewsArticle']);

export const articleGraph = (jsonLd = []) => jsonLd.find((graph) => ARTICLE_TYPES.has(graph['@type']));

export const blogPostMeta = (post) => {
  const article = articleGraph(post.jsonLd) ?? {};
  const cover = [article.image].flat()[0];
  return {
    image: typeof cover === 'string' ? cover : cover?.url,
    datePublished: article.datePublished ?? post.publishedAt,
    dateModified: article.dateModified ?? article.datePublished ?? post.publishedAt,
    authorName: article.author?.name,
  };
};

// Yony names the business as a separate publisher; pointing it at the site's Organization node makes Google read one
// entity, the one the rest of the site describes.
export const linkPublisher = (jsonLd = [], { siteUrl, organizationId }) =>
  jsonLd.map((graph) => {
    const publisherHost = graph.publisher?.url && new URL(graph.publisher.url, siteUrl).host;
    if (!ARTICLE_TYPES.has(graph['@type']) || publisherHost !== new URL(siteUrl).host) return graph;
    return { ...graph, publisher: { '@id': organizationId } };
  });

// Body images come as plain <img> tags from Yony: below the title they are never the LCP element, so they wait.
export const lazyBodyImages = (html = '') => html.replace(/<img(?![^>]*\sloading=)/g, '<img loading="lazy" decoding="async"');
