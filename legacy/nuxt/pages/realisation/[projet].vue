<template>
  <div v-if="computedProject">
    <!-- Cas 1 : Le projet a une vidéo -> Grand cadre vidéo centré sous le titre -->
    <div v-if="computedProject.video" class="max-w-default mx-auto px-x-default py-y-default">
      <div class="hero-in">
        <p class="!text-gold-dark pb-2 md:pb-4 !text-sm lowercase font-michroma"><NuxtLink v-if="expertise" :to="expertisePath(expertise.slug)" class="hover:underline">#{{ computedProject.tags }}</NuxtLink><template v-else>#{{ computedProject.tags }}</template></p>
        <p class="pb-4 lg:pb-6 text-xs">{{ formatDate(computedProject.date) }}</p>
        <h1 class="h3 pb-8 md:pb-12 uppercase">{{ computedProject.title }}</h1>
      </div>
      <div style="--i: 1" class="hero-in w-full rounded-small overflow-hidden mb-12 shadow-md aspect-video bg-black flex items-center justify-center">
        <!-- A browser that cannot decode the file gets the poster instead of a black box. -->
        <img v-if="videoFailed" :src="posterUrl" :alt="'Vue du projet ' + computedProject.title"
          class="w-full h-full object-cover rounded-small" />
        <video
          v-else
          ref="videoEl"
          class="w-full h-full object-cover rounded-small"
          controls
          loop
          playsinline
          preload="none"
          :muted="!isDesktop"
          :src="videoSrc"
          @error="videoFailed = true"
          :poster="posterUrl"
        ></video>
      </div>
      <div v-if="computedProject.description" style="--i: 2" class="hero-in w-full md:w-2/3" v-html="computedProject.description"></div>
    </div>

    <!-- Cas 2 : Le projet n'a PAS de vidéo -> Conserver le design original (texte descriptif + 2 visuels) -->
    <div
      v-else
      class="md:h-screen-header py-y-default flex flex-col md:flex-row gap-10 overflow-hidden pr-x-default md:px-0 ml-hero-project">
      <div class="hero-in md:w-1/2 overflow-y-scroll no-scrollbar">
        <p class="!text-gold-dark pb-2 md:pb-4 !text-sm lowercase font-michroma"><NuxtLink v-if="expertise" :to="expertisePath(expertise.slug)" class="hover:underline">#{{ computedProject.tags }}</NuxtLink><template v-else>#{{ computedProject.tags }}</template></p>
        <p class="pb-4 lg:pb-6 text-xs">{{ formatDate(computedProject.date) }}</p>
        <h1 class="h3 pb-10">{{ computedProject.title }}</h1>
        <p v-html="computedProject.description"></p>
      </div>
      <div style="--i: 1" class="hero-in flex-col h-full w-1/2 justify-center md:flex hidden">
        <div class="border-image translate-x-4 h-2/5 pb-5">
          <img :src="contentfulImage(computedProject.photos[1], { width: 960 })"
            :srcset="contentfulSrcset(computedProject.photos[1], [640, 960, 1280])" sizes="50vw" fetchpriority="high"
            :alt="'photos du projet ' + computedProject.title"
            class="rounded-small w-full h-full object-cover" />
        </div>
        <div class="h-2/5 pt-5 relative">
          <img class="object-cover w-full h-full translate-x-4 rounded-small"
            :src="contentfulImage(computedProject.photos[0], { width: 960 })"
            :srcset="contentfulSrcset(computedProject.photos[0], [640, 960, 1280])" sizes="50vw"
            :alt="'photos du projet ' + computedProject.title">
          <Circle orientation="bottom" @click="scroll"
            className="cursor-pointer bottom-1 left-1 -translate-x-9 translate-y-1/2" variant="photos"></Circle>
        </div>
      </div>
    </div>
    <ProjectLightbox
      v-model="isImageOpen"
      v-model:index="activeImageIndex"
      :images="galleryImages"
    />
    <Section variant="heading3" title="Le projet en images">
      <div class="max-w-default mx-auto px-x-default">
        <div class="flex flex-wrap gap-4 gallery">
          <div v-for="(photo, index) in computedProject.photos" :key="index" class="reveal list-none grow h-64">
            <img
              @click="openImage(index)"
              :src="pageLoaded ? contentfulImage(photo, { width: 640 }) : undefined"
              :srcset="pageLoaded ? contentfulSrcset(photo, [320, 480, 640, 960]) : undefined"
              sizes="(min-width: 768px) 33vw, 100vw" loading="lazy" fetchpriority="low"
              :style="{ backgroundColor: computedProject.color }"
              :width="Math.round(256 * (computedProject.photoRatios?.[index] || 16 / 9))" height="256"
              :alt="'photos du projet ' + computedProject.title"
              class="rounded-small w-full h-full object-cover hover:scale-[1.02] cursor-pointer transition-all"
            >
          </div>
        </div>
      </div>
    </Section>
    <Section v-if="similarProjects.length" variant="heading3" title="Réalisations similaires">
      <ul class="max-w-default mx-auto px-x-default grid grid-cols-1 md:grid-cols-3 gap-8">
        <li v-for="project in similarProjects" :key="project.slug" class="reveal">
          <NuxtLink :to="projectPath(project.slug)" class="group block">
            <img :src="pageLoaded ? contentfulImage(project.photos[0], { width: 480, ratio: 16 / 9 }) : undefined"
              :srcset="pageLoaded ? contentfulSrcset(project.photos[0], [320, 480, 640], { ratio: 16 / 9 }) : undefined"
              sizes="(min-width: 768px) 33vw, 100vw" width="480" height="270" loading="lazy" :style="{ backgroundColor: project.color }"
              :alt="'Illustration du projet ' + project.title"
              class="rounded-small w-full aspect-video object-cover grayscale group-hover:grayscale-0 transition-all duration-500">
            <h3 class="!text-xl pt-4 group-hover:text-gold-dark transition-colors">{{ project.title }}</h3>
          </NuxtLink>
        </li>
      </ul>
    </Section>
  </div>
</template>

<script>
export default {
  name: 'Project',
  setup() {
    const route = useRoute();
    const projects = useProjects();
    const computedProject = computed(() =>
      projects.value.find((project) => project.slug === formatSlug(route.params.projet))
    );
    if (!computedProject.value) {
      throw createError({ statusCode: 404, statusMessage: 'Réalisation introuvable', fatal: true });
    }
    const similarProjects = computed(() =>
      projects.value
        .filter((project) => project.tags === computedProject.value?.tags && project.slug !== computedProject.value?.slug)
        .slice(0, 3)
    );

    usePageSeo({
      path: computed(() => route.path),
      title: computed(() => computedProject.value && `${computedProject.value.title} · Réalisation VRD BEL`),
      description: computed(() => computedProject.value && projectDescription(computedProject.value)),
      image: computed(() => computedProject.value?.photos[0] ? contentfulImage(computedProject.value.photos[0], { width: 1200, ratio: 1200 / 630, format: 'jpg', quality: 80 }) : DEFAULT_OG_IMAGE),
    });
    // The video poster is the LCP element: preload it so the browser does not wait for the <video> to be parsed.
    const posterUrl = computed(() =>
      computedProject.value?.video && computedProject.value.photos.length
        ? contentfulImage(computedProject.value.photos[0], { width: 720, ratio: 16 / 9, quality: 60 })
        : undefined
    );
    useHead({
      link: computed(() => (posterUrl.value ? [{ rel: 'preload', as: 'image', href: posterUrl.value, fetchpriority: 'high' }] : [])),
    });
    useJsonLd('project-jsonld', () => (computedProject.value ? projectGraph(computedProject.value) : {}));

    const { public: { videoBaseUrl } } = useRuntimeConfig();
    const videoSrc = computed(() => computedProject.value?.video && videoUrl(computedProject.value.video, videoBaseUrl));

    const expertise = computed(() => expertiseForTag(EXPERTISES, computedProject.value?.tags));

    return { computedProject, similarProjects, posterUrl, videoSrc, expertise };
  },
  data() {
    return {
      isImageOpen: false,
      activeImageIndex: 0,
      galleryImages: [],
      videoObserver: null,
      videoFailed: false,
      isDesktop: false,
      // Below-the-fold photos wait for the load event: on slow mobile links Chrome starts "lazy" images
      // far ahead, and they took the bandwidth the video poster (the LCP element) needed.
      pageLoaded: false,
    };
  },
  methods: {
    openImage(index) {
      this.activeImageIndex = index;
      this.isImageOpen = true;
    },
    updateDesktopFlag() {
      this.isDesktop = window.matchMedia('(min-width: 768px)').matches;
    },
    async playVideo(video) {
      video.muted = !this.isDesktop;
      try {
        await video.play();
      } catch {
        // Browsers often block unmuted autoplay: fall back to muted so playback still starts.
        if (!video.muted) {
          video.muted = true;
          try {
            await video.play();
          } catch {
            // Ignore: user can still use native controls.
          }
        }
      }
    },
    whenPageLoaded(callback) {
      if (document.readyState === 'complete') callback();
      else window.addEventListener('load', callback, { once: true });
    },
    setupVideoObserver() {
      const video = this.$refs.videoEl;
      if (!video || !this.computedProject?.video) return;

      this.videoObserver?.disconnect();
      this.videoObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.playVideo(video);
            this.videoObserver.disconnect();
          }
        });
      }, { rootMargin: '200px' });

      // Start the (heavy) video only once the page has loaded, so it never competes with the poster and fonts.
      this.whenPageLoaded(() => this.videoObserver?.observe(video));
    },
  },
  watch: {
    computedProject: {
      immediate: true,
      handler(newProject) {
        this.galleryImages = newProject ? newProject.photos : [];
        if (newProject?.video) {
          this.$nextTick(() => {
            this.setupVideoObserver();
          });
        }
      },
    },
  },
  mounted() {
    this.whenPageLoaded(() => { this.pageLoaded = true; });
    this.updateDesktopFlag();
    window.addEventListener('resize', this.updateDesktopFlag);
    this.setupVideoObserver();
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.updateDesktopFlag);
    if (this.videoObserver) {
      this.videoObserver.disconnect();
    }
  },
};
</script>

<style scoped lang='scss'>
@import '@/scss/tokens';

.gallery::after {
  content: '';
  display: block;
  flex-grow: 10;
}

.ml-hero-project {
  &:first-of-type {
    margin-left: calc(((100vw - $max-width) / 2) + $padding-x-default);
  }

  @media screen and (max-width: $max-width) {
    &:first-of-type {
      margin-left: $padding-x-default;
    }
  }
}

.border-image {

  &::after {
    content: "";
    position: absolute;
    border: 1px solid $color-gold;
    border-radius: $radius-small;
    z-index: -1;
  }

  &::after {
    top: -16px;
    left: -16px;
    width: 70%;
    height: 30%;
    border-top-left-radius: $radius-medium;
  }
}
</style>