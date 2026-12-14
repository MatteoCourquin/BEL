<template>
  <div>
    <section class="min-h-screen-header max-w-default py-y-default px-x-default mx-auto">
      <p class="hero-in font-michroma !text-sm text-gold-dark pb-4">Maîtrise d'œuvre VRD · {{ expertise.name }}</p>
      <h1 class="hero-in h3 pb-8" style="--i: 1">{{ expertise.title }}</h1>
      <p v-for="(paragraph, index) in expertise.intro" :key="index" class="hero-in w-full md:w-2/3 pb-6"
        :style="{ '--i': index + 2 }">{{ paragraph }}</p>
      <NuxtLink to="/contact" class="hero-in link inline-block font-michroma" style="--i: 4">Parler de votre projet →</NuxtLink>
    </section>
    <Section variant="heading3" title="Ce que nous prenons en charge">
      <ul class="px-x-default max-w-default mx-auto border-t border-gray">
        <li v-for="item in expertise.scope" :key="item" class="reveal border-b border-gray py-4">{{ item }}</li>
      </ul>
    </Section>
    <Section v-if="projects.length" variant="heading3" :title="`Nos réalisations · ${expertise.name}`">
      <ul class="max-w-default mx-auto px-x-default grid grid-cols-1 md:grid-cols-3 gap-8">
        <li v-for="project in projects" :key="project.slug" class="reveal">
          <NuxtLink :to="projectPath(project.slug)" class="group block">
            <img :src="contentfulImage(project.photos[0], { width: 480, ratio: 16 / 9 })"
              :srcset="contentfulSrcset(project.photos[0], [320, 480, 640], { ratio: 16 / 9 })"
              sizes="(min-width: 768px) 33vw, 100vw" width="480" height="270" loading="lazy" :style="{ backgroundColor: project.color }"
              :alt="'Illustration du projet ' + project.title"
              class="rounded-small w-full aspect-video object-cover grayscale group-hover:grayscale-0 transition-all duration-500">
            <h3 class="!text-xl pt-4 group-hover:text-gold-dark transition-colors">{{ project.title }}</h3>
          </NuxtLink>
        </li>
      </ul>
    </Section>
    <Section variant="heading3" title="Questions fréquentes">
      <dl class="px-x-default max-w-default mx-auto border-t border-gray">
        <div v-for="item in expertise.faq" :key="item.question" class="reveal border-b border-gray py-5">
          <dt class="!text-xl !leading-snug font-inter-bold pb-3">{{ item.question }}</dt>
          <dd class="w-full md:w-2/3">{{ item.answer }}</dd>
        </div>
      </dl>
    </Section>
    <section class="max-w-default mx-auto px-x-default pb-y-default">
      <h2 class="reveal h4 pb-6">Nos autres domaines</h2>
      <ul class="flex flex-wrap gap-x-6 gap-y-2">
        <li v-for="other in otherExpertises" :key="other.slug">
          <NuxtLink :to="expertisePath(other.slug)" class="link inline-block">{{ other.title }}</NuxtLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>
const route = useRoute();
const expertise = EXPERTISES.find((item) => item.slug === route.params.metier);
if (!expertise) {
  throw createError({ statusCode: 404, statusMessage: 'Page introuvable', fatal: true });
}
const allProjects = useProjects();
const projects = computed(() => allProjects.value.filter((project) => expertiseForTag([expertise], project.tags)));
const otherExpertises = EXPERTISES.filter((item) => item.slug !== expertise.slug);

usePageSeo({ path: expertisePath(expertise.slug), title: expertise.seoTitle, description: expertise.description });
useJsonLd('expertise-jsonld', () => expertiseGraph(expertise, projects.value));
</script>
