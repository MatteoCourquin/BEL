<template>
  <article class="min-h-screen-header max-w-default py-y-default px-x-default mx-auto">
    <NuxtLink to="/blog" class="hero-in text-sm text-gray hover:text-gold-dark transition-colors">← Tous les articles</NuxtLink>
    <h1 class="hero-in h3 pt-6 pb-4">{{ post.title }}</h1>
    <time :datetime="post.publishedAt" class="hero-in block text-sm text-gray pb-10">{{ formatDate(post.publishedAt) }}</time>
    <!-- The HTML comes from Yony through a signed webhook (server/api/yony-webhook.post.ts), not from visitors. -->
    <div class="blog-body w-full lg:w-2/3" v-html="post.body"></div>
  </article>
</template>

<script setup>
const route = useRoute();
const posts = useBlogPosts();
const post = computed(() => posts.value.find((candidate) => candidate.slug === route.params.slug));
if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Article introuvable', fatal: true });
}

usePageSeo({
  path: computed(() => blogPath(post.value.slug)),
  title: computed(() => post.value.metaTitle || post.value.title),
  description: computed(() => post.value.metaDescription),
});
// Yony builds the BlogPosting, FAQPage and BreadcrumbList graphs: one script per entry, as its contract asks.
useHead({
  script: computed(() =>
    (post.value.jsonLd || []).map((data, index) => ({ key: `blog-jsonld-${index}`, type: 'application/ld+json', innerHTML: serializeJsonLd(data) }))
  ),
});
</script>

<style scoped lang="scss">
.blog-body {
  :deep(h2) { font-size: 1.75rem; line-height: 1.2; padding: 2.5rem 0 1rem; }
  :deep(h3) { font-size: 1.25rem; line-height: 1.3; padding: 1.75rem 0 0.75rem; }
  :deep(p), :deep(ul), :deep(ol), :deep(blockquote) { padding-bottom: 1rem; }
  :deep(ul) { list-style: disc; padding-left: 1.5rem; }
  :deep(ol) { list-style: decimal; padding-left: 1.5rem; }
  :deep(a) { text-decoration: underline; }
  :deep(img) { max-width: 100%; height: auto; }
}
</style>
