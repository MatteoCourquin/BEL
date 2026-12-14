<template>
  <section class="min-h-screen-header max-w-default py-y-default px-x-default mx-auto">
    <h1 class="hero-in h3 pb-10">Le blog de BEL</h1>
    <p v-if="!posts.length" class="hero-in">Les premiers articles arrivent bientôt.</p>
    <ul class="flex flex-col gap-10 w-full lg:w-2/3">
      <li v-for="post in posts" :key="post.slug" class="reveal">
        <NuxtLink :to="blogPath(post.slug)" class="group block">
          <time :datetime="post.publishedAt" class="text-sm text-gray">{{ formatDate(post.publishedAt) }}</time>
          <h2 class="!text-2xl py-2 group-hover:text-gold-dark transition-colors">{{ post.title }}</h2>
          <p>{{ post.metaDescription }}</p>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<script setup>
const posts = useBlogPosts();

usePageSeo({
  path: '/blog',
  title: "Blog · Conseils VRD et aménagement dans le Morbihan · BEL",
  description: "Articles de BEL – Bureau d'Études Legavre sur la maîtrise d'œuvre VRD, la voirie et l'aménagement des communes du Morbihan.",
});
</script>
