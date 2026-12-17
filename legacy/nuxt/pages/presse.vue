<template>
  <div>
    <section
      class="grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-1 max-w-default px-0 lg:px-x-default py-y-default mx-auto min-h-screen-header lg:min-h-fit lg:h-screen-header">
      <div style="--i: 2"
        class="hero-in flex justify-center items-center pb-10 lg:pb-0 lg:col-start-2 lg:col-end-3 lg:row-end-2 overflow-hidden lg:overflow-visible px-0 lg:px-x-default">
        <Swiper class="w-7/12 md:w-9/12 lg:w-[90%] h-fit flex justify-center items-center select-none"
          :modules="swiperModules" :slides-per-view="1" :loop="false" :effect="'cards'"
          @swiper="onSwiper" @slideChange="onSlideChange">
          <SwiperSlide v-for="(article, index) in computedArticles" :key="index"
            class="w-full h-fit rounded-small shadow-lg cursor-pointer">
            <img class="rounded-small w-full h-[50vh] max-h-96 object-cover"
              :src="contentfulImage(article.photo, { width: 640 })"
              :srcset="contentfulSrcset(article.photo, [480, 640, 960])" sizes="(min-width: 1024px) 40vw, 60vw"
              :loading="index === 0 ? 'eager' : 'lazy'" :fetchpriority="index === 0 ? 'high' : 'auto'"
              @click="openImage(article.photo)" :alt="'Illustration de l\'article ' + article.title">
          </SwiperSlide>
          <div class="relative h-16">
            <SwiperControls :currentArticle="currentArticle" />
          </div>
        </Swiper>
      </div>

      <div
        :class="['fixed w-screen h-screen top-0 left-0 transition-all z-[210]', isImageOpen ? 'visible opacity-100' : 'invisible opacity-0']">
        <div @click="isImageOpen = false"
          :class="['absolute w-full h-full layer-image transition-all', isImageOpen ? 'visible opacity-100' : 'invisible opacity-0']">
        </div>
        <div
          :class="['controls-slider overflow-hidden rounded-small max-h-fit max-w-fit absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 transition-transform', isImageOpen ? 'scale-100' : 'scale-0']">
          <div @click="previousImage()"
            class="z-10 absolute top-0 left-0 h-full w-20 backdrop-filter bg-transparent hover:bg-[#ffffff6c] transition-colors cursor-pointer flex justify-center items-center">
            <svg width="14" height="9" viewBox="0 0 14 9" fill="none" xmlns="http://www.w3.org/2000/svg"
              class="rotate-90">
              <path stroke="black" d="M12.7335 1.70813L7.20209 7.2396L1.67065 1.70813" stroke-width="1.77796"
                stroke-linecap="square" />
            </svg>
          </div>
          <img v-if="urlImage" class="max-w-[90vw] max-h-[90vh] select-none" :src="contentfulImage(urlImage, { width: 1600, quality: 80 })" alt="">
          <div @click="nextImage(currentArticle)"
            class="z-10 absolute top-0 right-0 h-full w-20 backdrop-filter bg-transparent hover:bg-[#ffffff6c] transition-colors cursor-pointer flex justify-center items-center">
            <svg width="14" height="9" viewBox="0 0 14 9" fill="none" xmlns="http://www.w3.org/2000/svg"
              class="-rotate-90">
              <path stroke="black" d="M12.7335 1.70813L7.20209 7.2396L1.67065 1.70813" stroke-width="1.77796"
                stroke-linecap="square" />
            </svg>
          </div>
        </div>
      </div>

      <div v-if="computedArticles.length != 0"
        class="hero-in flex flex-col relative lg:col-start-1 lg:col-end-2 lg:row-end-2 px-x-default lg:px-0">
        <h1 class="h4 pb-6">BEL dans la presse</h1>
        <p class="pb-2 font-michroma">{{ computedArticles[currentArticle].subtitle }}</p>
        <p class="pb-4 lg:pb-6 text-xs">{{ formatDate(computedArticles[currentArticle].date) }}</p>
        <h2 class="h3 pb-10">{{ computedArticles[currentArticle].title }}</h2>
        <div class="overflow-y-scroll article-description" v-html="computedArticles[currentArticle].content"></div>
      </div>
    </section>
    <section v-if="computedArticles.length > 1" class="max-w-default px-x-default pb-y-default mx-auto">
      <h2 class="reveal h4 pb-6">Tous les articles</h2>
      <ul class="flex flex-col border-t border-gray">
        <li v-for="(article, index) in computedArticles" :key="index" class="reveal border-b border-gray">
          <button type="button" class="w-full text-left py-4 flex flex-col items-start gap-1 group"
            @click="showArticle(index)">
            <span class="font-michroma !text-sm">{{ article.subtitle }}</span>
            <h3 class="!text-lg !leading-snug font-inter-bold group-hover:text-gold-dark transition-colors">{{ article.title }}</h3>
            <span class="text-xs">{{ formatDate(article.date) }}</span>
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>

<script>
// Imported here only: Swiper is the presse page's dependency, not the whole site's.
import { Swiper, SwiperSlide } from 'swiper/vue';
import { EffectCards } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-cards';

export default {
  components: { Swiper, SwiperSlide },
  setup() {
    usePageSeo({
      path: "/presse",
      title: "BEL dans la presse · Projets VRD dans le Morbihan",
      description: "Articles de presse consacrés aux projets d'aménagement et de voirie menés par BEL – Bureau d'Études Legavre dans le Morbihan.",
    });
  },
  name: "Presse",
  data() {
    return {
      currentArticle: 0,
      swiperModules: [EffectCards],
      isImageOpen: false,
      urlImage: '',
      galleryImages: [],
    };
  },
  methods: {
    onSwiper(swiper) {
      this.swiper = swiper;
    },
    onSlideChange(swiper) {
      this.currentArticle = swiper.activeIndex;
    },
    showArticle(index) {
      this.swiper?.slideTo(index);
      this.currentArticle = index;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    nextImage() {
      const currentIndex = this.galleryImages.findIndex((url) => url === this.urlImage);
      const nextIndex = (currentIndex + 1) % this.galleryImages.length;
      this.urlImage = this.galleryImages[nextIndex]
    },
    previousImage() {
      const currentIndex = this.galleryImages.findIndex((url) => url === this.urlImage);
      const previousIndex = (currentIndex - 1 + this.galleryImages.length) % this.galleryImages.length;
      this.urlImage = this.galleryImages[previousIndex];
    },
    openImage(urlImage) {
      this.isImageOpen = true;
      this.urlImage = urlImage;
    },
  },
  created() {
    this.currentArticle = 0
  },
  computed: {
    computedArticles() {
      return useArticles().value
    }
  },
  watch: {
    computedArticles: {
      immediate: true,
      handler(newProject) {
        this.galleryImages = newProject ? newProject.map((project) => project.photo)  : [];
      },
    },
  },
};
</script>

<style lang="scss" scoped>
.layer-image::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  backdrop-filter: blur(4px);
  background-color: rgba(0, 0, 0, 0.5);
  z-index: -1;
}
</style>
