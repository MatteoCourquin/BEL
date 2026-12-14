<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>


<script setup>

useJsonLd('organization-jsonld', organizationGraph);

const formatDescription = (contentfulData) => {
  const formattedParagraphs = contentfulData.map((entry) => {
    const paragraphs = entry.content.map((paragraph) => {
      if (!isHyperlinkNode(paragraph)) {
        return isTextNode(paragraph) ? paragraph.value : '';
      }
      const linkText = extractTextContent(paragraph);
      const linkUrl = paragraph.data.uri;
      return createHyperlink(linkUrl, linkText);
    });
    const nonEmptyParagraphs = paragraphs.filter(Boolean);
    const formattedEntry = wrapInParagraph(nonEmptyParagraphs);
    return formattedEntry;
  });

  return formattedParagraphs.join('');
};

const formatShortDescription = (contentfulData) => {
  const formattedParagraphs = contentfulData.map((entry) => {
    const paragraphs = entry.content.map((paragraph) => {
      if (!isHyperlinkNode(paragraph)) {
        return paragraph.value;
      }
      return paragraph.content[0].value
    });
    const nonEmptyParagraphs = paragraphs.filter(Boolean);
    const formattedEntry = nonEmptyParagraphs.join('');
    return formattedEntry;
  });
  return formattedParagraphs.join(' ');
};


const isTextNode = (node) => node.nodeType === 'text';
const isHyperlinkNode = (node) => node.nodeType === 'hyperlink' && node.data && node.data.uri;
const extractTextContent = (node) => node.content.map((content) => content.value).join('');
const createHyperlink = (url, text) => `<a class="link" target="_blank" href="${url}">${text}</a>`;
const wrapInParagraph = (content) => `<p class="pb-4">${content.join('')}</p>`;

const fetchProjects = async ($client) => {
  try {
    const res = await $client.getEntries({
      content_type: "projets",
      order: PROJECT_ORDER,
      limit: 1000
    });

    if (!res || !res.items) return [];

    const slugs = projectSlugs(res.items.map((item) => item.fields.name));
    const formattedData = res.items.map((item, index) => ({
      title: cleanTitle(item.fields.name),
      slug: slugs[index],
      date: item.fields.date,
      tags: item.fields.tags,
      shortdescription: formatShortDescription(item.fields.description.content),
      description: formatDescription(item.fields.description.content),
      photos: item.fields.photos ? item.fields.photos.map((photo) => photo.fields.file.url).flat() : [],
      // Width / height of each photo, so the gallery reserves its final layout before the files arrive.
      photoRatios: item.fields.photos ? item.fields.photos.map((photo) => imageRatio(photo.fields.file.details)) : [],
      video: item.fields.video ? item.fields.video.fields.file.url : undefined
    }));

    const colors = await Promise.all(formattedData.map((project) => project.photos[0] && averageColor(project.photos[0])));
    return formattedData.map((project, index) => ({ ...project, color: colors[index] }));
  } catch (error) {
    console.error('Error fetching projects:', error);
    return [];
  }
};

const fetchArticles = async ($client) => {
  try {
    const res = await $client.getEntries({
      content_type: "articles",
      order: "-fields.date"
    });

    if (!res || !res.items) return [];

    const formattedData = res.items.map((item) => ({
      title: item.fields.title,
      subtitle: item.fields.subtitle,
      content: formatDescription(item.fields.content.content),
      date: item.fields.date,
      photo: item.fields.photo ? item.fields.photo.fields.file.url : ''
    }));

    return formattedData;
  } catch (error) {
    console.error('Error fetching articles:', error);
    return [];
  }
};

// Articles published from Yony through /api/yony-webhook.
// shortcut: every page payload carries every article body, fine for a few dozen; past that, fetch the body per page.
const fetchBlogPosts = async ($client) => {
  try {
    const res = await $client.getEntries({ content_type: 'blogPost', order: '-fields.publishedAt', limit: 1000 });
    return res.items.map((item) => ({ ...item.fields, updatedAt: item.sys.updatedAt }));
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return [];
  }
};

const projectsState = useProjects();
const articlesState = useArticles();

// Content is fetched while rendering on the server (and at `nuxt generate`): the browser reuses the
// serialized state, so the Contentful SDK never ships to the client.
if (import.meta.server) {
  const { $client } = useNuxtApp();
  const [projects, articles, blogPosts] = await Promise.all([
    fetchProjects($client),
    fetchArticles($client),
    fetchBlogPosts($client)
  ]);

  projectsState.value = projects;
  articlesState.value = articles;
  useBlogPosts().value = blogPosts;
}
</script>