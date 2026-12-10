<template>
  <section class="min-h-screen-header">
    <div class="mx-auto max-w-default px-x-default pt-y-default">
      <h1 class="hero-in h3 pb-4">Nos réalisations de maîtrise d'œuvre VRD dans le Morbihan</h1>
      <p class="hero-in w-full md:w-2/3 pb-10" style="--i: 1">Voiries communales, centres-bourgs, abords d'équipements publics, opérations
        d'habitat et zones d'activités : découvrez les projets d'aménagement menés par BEL – Bureau d'Études Legavre
        pour les communes et les collectivités du Morbihan et de Bretagne.</p>
    </div>
    <Tabs class="hero-in" style="--i: 2" v-model="activeTab" @update:activeTab="setActiveTab" />
    <section class="mx-auto max-w-default px-x-default pb-y-default">
      <!-- The first rows are on screen at load, so the hero entrance carries them instead of the scroll reveal. -->
      <div v-for="(project, index) in computedProjects" :key="index"
        :class="['reveal w-full', index < 4 && 'hero-in']" :style="index < 4 ? { '--i': index + 3 } : undefined">
        <div v-if="shouldShowYear(index)" class="flex items-center gap-4 pb-10 pt-16">
          <div class="w-full bg-gray h-[1px]"></div>
          <h2 class="h4 font-michroma text-3xl">{{ getYear(project.date) }}</h2>
          <div class="hidden md:block w-1/6 bg-gray h-[1px]"></div>
        </div>
        <NuxtLink :to="projectPath(project.slug)"
          class="grid gap-4 grid-cols-projects h-44 pb-4 ml-auto">
          <div class="flex">
            <span class="font-inter-black text-5xl">{{ getDay(project.date) }}</span>
            <span class="pl-2">{{ getMonth(project.date) }}</span>
          </div>
          <img class="rounded-small aspect-video object-cover h-full w-full"
            :src="contentfulImage(project.photos[0], { width: 480, ratio: 16 / 9 })"
            :srcset="contentfulSrcset(project.photos[0], [320, 480, 640], { ratio: 16 / 9 })"
            sizes="(min-width: 768px) 320px, 100vw" width="320" height="180"
            :loading="index < 2 ? 'eager' : 'lazy'" :fetchpriority="index === 0 ? 'high' : 'auto'"
            :style="{ backgroundColor: project.color }" :alt="'Illustration du projet ' + project.title">
          <div class="w-full">
            <p class="text-gold-dark !text-sm lowercase font-michroma">#{{ project.tags }}</p>
            <h3 class="!text-2xl py-2 md:whitespace-nowrap text-ellipsis w-full overflow-hidden">{{ project.title }}</h3>
            <p class="overflow-hidden text-ellipsis projects-description w-full">{{ project.shortdescription }}</p>
          </div>
        </NuxtLink>
      </div>
    </section>
    <section class="mx-auto max-w-default px-x-default pb-y-default">
      <h2 class="reveal h4 pb-6">Communes où nous sommes intervenus</h2>
      <ul class="flex flex-wrap gap-x-6 gap-y-2">
        <li v-for="commune in communes" :key="commune.name">
          <NuxtLink :to="projectPath(commune.slug)" class="link inline-block">{{ commune.name }}</NuxtLink>
        </li>
      </ul>
    </section>
  </section>
</template>

<script>
export default {
  setup() {
    usePageSeo({
      path: "/realisations",
      title: "Réalisations VRD dans le Morbihan · BEL Bureau d'études",
      description: "Projets de voirie, réseaux, habitat et espaces publics réalisés par BEL pour les communes du Morbihan : Baden, Arzon, Sarzeau, Erdeven…",
    });
    const projects = useProjects();
    useJsonLd('projects-jsonld', () => projectListGraph(projects.value));
  },
  data() {
    const route = useRoute();
    return {
      activeTab: route.query.tab || 'tous',
    };
  },
  watch: {
    '$route.query.tab'(newTab) {
      if (newTab) {
        this.activeTab = newTab;
      } else {
        this.activeTab = 'tous';
      }
    },
  },
  methods: {
    setActiveTab(activeTab) {
      this.activeTab = activeTab;
    },
    shouldShowYear(index) {
      return index === 0 || this.getYear(useProjects().value[index - 1].date) !== this.getYear(useProjects().value[index].date)
    },
    getDay(dateString) {
      const dateObj = new Date(dateString);
      const options = { day: "2-digit" };
      return dateObj.toLocaleDateString("fr-FR", options);
    },
    getMonth(dateString) {
      const dateObj = new Date(dateString);
      const options = { month: "short" };
      return dateObj.toLocaleDateString("fr-FR", options);
    },
    getYear(dateString) {
      const dateObj = new Date(dateString);
      const options = { year: "numeric" };
      return dateObj.toLocaleDateString("fr-FR", options);
    }
  },
  computed: {
    communes() {
      return projectCommunes(useProjects().value);
    },
    computedProjects() {
      if (this.activeTab === 'tous') {
        return useProjects().value
      }
      return useProjects().value.filter(project => formatSlug(project.tags) === this.activeTab)
    }
  }
};
</script>

<style scoped lang="scss">
.grid-cols-projects {
  grid-template-columns: 110px minmax(200px, 1.4fr) minmax(0, 4fr);

  @media screen and (max-width: 768px) {
    grid-template-columns: 1fr;
    height: auto;
  }
}

.projects-description {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  @media screen and (max-width: 768px) {
    -webkit-line-clamp: 3;
  }
}

.w-cards-projects {
  width: calc(100% - 3vw);

  @media screen and (max-width: 768px) {
    width: 100%;
  }
}
</style>