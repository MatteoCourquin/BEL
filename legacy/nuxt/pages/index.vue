<template>
  <div>
    <section
      class="min-h-screen-header max-w-default py-y-default mx-auto px-x-default relative flex sm:block flex-col gap-20 justify-between">
      <div>
        <p class="hero-in font-michroma">Maître d'œuvre VRD à Vannes et dans le Morbihan depuis 1988</p>
        <h1 class="hero-in uppercase py-8 sm:whitespace-nowrap" style="--i: 1">Bureau d'études VRD<br>Legavre</h1>
        <p class="hero-in w-full sm:w-2/3 pb-8" style="--i: 2">BEL – Bureau d'Études Legavre est un bureau d'études VRD (voirie et réseaux
          divers) basé à Theix-Noyalo, près de Vannes. Depuis 1988, nous assurons la maîtrise d'œuvre des infrastructures
          VRD pour l'aménagement des territoires morbihannais, bretons et limitrophes : aménagements urbains, habitat,
          zones d'activités, espaces publics paysagers et voiries communales.</p>
        <ButtonScroll class="hero-in" style="--i: 3" />
      </div>
      <div class="w-full flex justify-end">
        <div
          style="--i: 4" class="hero-in border-image m-4 relative w-full sm:w-[30vw] h-52  min-w-[250px] sm:h-[30vh] min-h-[150px]">
          <img src="/images/architect.webp" alt="illustration d'architecture"
            class="rounded-small object-cover w-full h-full" />
        </div>
      </div>
    </section>
    <Section variant="heading3" title="Domaines d'intervention">
      <ol class="px-x-default max-w-default mx-auto border-t border-gray">
        <li v-for="(service, index) in services" :key="index" class="reveal border-b border-gray">
          <NuxtLink :to="serviceLink(service)"
            class="group grid grid-cols-[2.5rem_minmax(0,1fr)_1.5rem] md:grid-cols-[3rem_minmax(0,18rem)_minmax(0,1fr)_1.5rem] gap-x-4 md:gap-x-8 gap-y-2 items-baseline py-6">
            <span class="font-michroma !text-sm text-gold-dark tabular-nums">{{ String(index + 1).padStart(2, '0') }}</span>
            <!-- The title's first line is the row's baseline; the icon sits centred on that line, not on the whole block. -->
            <h3 class="flex items-baseline gap-3 !text-lg md:!text-xl !leading-snug font-inter-bold transition-colors duration-200 group-hover:text-gold-dark">
              <span class="self-start shrink-0 h-[1lh] flex items-center"><ServiceIcon :name="service.icon" aria-hidden="true" /></span>
              <span>{{ service.title }}</span>
            </h3>
            <span class="col-start-3 row-start-1 md:col-start-4 justify-self-end text-gold-dark transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden="true">→</span>
            <p class="col-start-2 col-span-2 md:col-start-3 md:col-span-1 md:row-start-1 !text-sm">{{ service.description }}</p>
          </NuxtLink>
        </li>
      </ol>
    </Section>
    <Section variant="heading3" title="BEL en chiffres">
      <dl ref="figures" class="px-x-default max-w-default mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
        <div v-for="(figure, index) in figures" :key="index" class="reveal flex flex-col gap-2">
          <dt class="!text-sm">{{ figure.label }}</dt>
          <dd class="order-first font-michroma text-3xl md:text-5xl text-gold-dark whitespace-nowrap">
            <component :is="numberFlow" v-if="numberFlow" :value="figuresCounted ? figure.value : 0"
              :suffix="figure.suffix" :format="{ useGrouping: false }" />
            <template v-else>{{ figure.value }}{{ figure.suffix }}</template>
          </dd>
        </div>
      </dl>
    </Section>
    <Section variant="heading3" title="réalisations">
      <div ref="slider" class="flex gap-8 md:gap-14 overflow-x-scroll md:pt-10 no-scrollbar">
        <div ref="sliderItem" v-for="(project, index) in computedProjects" :key="index"
          class="margin-x-slider w-3/4 sm:w-2/4 lg:w-1/3 min-w-[200px] aspect-square shrink-0 rounded-bl-small rounded-tr-small relative group max-w-md">
          <NuxtLink :to="projectPath(project.slug)">
            <Circle orientation="right" className="hidden md:block top-0 right-0 translate-x-10 -translate-y-10"
              variant="project"></Circle>
            <img
              class="absolute top-0 left-0 w-full h-full object-cover z-0 rounded-bl-small rounded-tr-small overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-500"
              :src="contentfulImage(project.photos[0], { width: 640, ratio: 1, quality: 60 })"
              :srcset="contentfulSrcset(project.photos[0], [320, 480, 640, 960], { ratio: 1, quality: 60 })"
              sizes="(min-width: 1024px) 448px, (min-width: 640px) 50vw, 75vw" width="448" height="448" loading="lazy" :style="{ backgroundColor: project.color }"
              :alt="'Illustration du projet ' + project.title">
            <div
              class="absolute bottom-0 h-1/2 w-full bg-gradient-to-t from-black to-transparent flex flex-col justify-end p-4 rounded-bl-small">
              <h3 class="h4 !text-white pb-2 md:pb-4 whitespace-nowrap overflow-hidden text-ellipsis">{{ project.title }}</h3>
              <p class="!text-gray md:pb-2 whitespace-nowrap overflow-hidden text-ellipsis">#{{ project.tags }}</p>
            </div>
          </NuxtLink>
        </div>
      </div>
      <div class="flex gap-10 justify-center pt-10 items-center">
        <Arrow color="black" direction="left" @click="scrollLeft" />
        <Arrow color="black" direction="right" @click="scrollRight" />
      </div>
    </Section>
    <Section variant="heading3" title="valeurs">
      <div class="px-x-default max-w-default mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 ">
        <div v-for="(advantage, index) in advantages" :key="index"
          class="reveal border border-gold rounded-medium p-8 md:p-10 lg:last-of-type:col-start-auto lg:last-of-type:col-end-auto last-of-type:col-start-auto last-of-type:col-end-auto sm:last-of-type:col-start-1 sm:last-of-type:col-end-3">
          <img :src="'icons' + advantage.logo" :alt="'icone pour ' + advantage.title" loading="lazy"
            :width="advantage.size[0]" :height="advantage.size[1]">
          <h3 class="py-4 !text-gold-dark !text-xl font-inter-bold">{{ advantage.title }}</h3>
          <p class="!text-gold-dark !text-sm">{{ advantage.description }}</p>
        </div>
      </div>
    </Section>
    <Section variant="heading3" title="Nos clients">
      <div class="max-w-[1920px] mx-auto">
        <div class="overflow-hidden partners-mask flex flex-col gap-10 pt-10">
          <div v-for="row in 2" :key="row" :class="['marquee-track flex w-max', row === 2 && 'marquee-reverse']">
            <ul v-for="copy in 2" :key="copy" :aria-hidden="copy === 2"
              class="flex shrink-0 gap-8 md:gap-14 pr-8 md:pr-14">
              <li v-for="(partenaire, index) in partenaires" :key="index" class="shrink-0">
                <img class="w-20 h-20 md:w-28 md:h-28 object-contain" loading="lazy" :src="'/images/partenaires/' + partenaire.img"
                  :alt="copy === 1 ? partenaire.name : ''" />
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Section>
    <Section variant="heading3" title="Questions fréquentes">
      <div class="px-x-default max-w-default mx-auto flex flex-col border-t border-gray">
        <div v-for="(item, index) in HOME_FAQ" :key="index" class="reveal border-b border-gray">
          <h3 class="!text-xl !leading-snug font-inter-bold">
            <button type="button" class="w-full flex justify-between items-center gap-4 py-5 text-left group"
              :aria-expanded="openFaq === index" :aria-controls="'faq-answer-' + index" @click="toggleFaq(index)">
              <span :class="['transition-colors duration-300 group-hover:text-gold-dark', openFaq === index && 'text-gold-dark']">{{ item.question }}</span>
              <span :class="['text-gold-dark text-2xl leading-none transition-transform duration-300', openFaq === index && 'rotate-45']"
                aria-hidden="true">+</span>
            </button>
          </h3>
          <div :id="'faq-answer-' + index" role="region" :aria-hidden="openFaq !== index"
            :class="['grid transition-[grid-template-rows] duration-300 ease-out', openFaq === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]']">
            <div class="overflow-hidden">
              <p :class="['pb-5 w-full md:w-2/3 transition-opacity duration-300', openFaq === index ? 'opacity-100' : 'opacity-0']">{{ item.answer }}</p>
            </div>
          </div>
        </div>
      </div>
    </Section>
    <Section variant="heading3" title="Nos missions de maîtrise d'œuvre">
      <div class="px-x-default max-w-default mx-auto">
        <p class="pb-8 w-full md:w-2/3">Nous accompagnons le maître d'ouvrage du début à la fin de chaque projet,
          selon les étapes de la maîtrise d'œuvre publique :</p>
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-gold">
              <th scope="col" class="py-3 pr-4 font-michroma !text-sm text-gold-dark w-1/3">Mission</th>
              <th scope="col" class="py-3 font-michroma !text-sm text-gold-dark">Contenu</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(mission, index) in missions" :key="index" class="reveal border-b border-gray align-top">
              <th scope="row" class="py-3 pr-4 font-inter-bold">{{ mission.name }}</th>
              <td class="py-3">{{ mission.content }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Section>
  </div>
</template>

<script>
export default {
  setup() {
    usePageSeo({
      path: "/",
      title: "Bureau d'études VRD à Vannes (56) · BEL Legavre depuis 1988",
      description: "Maître d'œuvre VRD près de Vannes depuis 1988 : voirie, réseaux, habitat, zones d'activités et espaces publics paysagers dans le Morbihan.",
    });
    useJsonLd('faq-jsonld', () => faqGraph(HOME_FAQ));
  },
  name: "Index",
  data() {
    return {
      paddingProjects: 0,
      // Plain figures in the HTML for crawlers; the counter only loads when they sit below the fold.
      numberFlow: null,
      figuresCounted: false,
      openFaq: null,
      services: [
        {
          title: "Aménagements urbains",
          icon: "map",
          description: "Requalification de centres-bourgs, entrées de bourg, places et rues : nous concevons des espaces publics qui partagent la voirie entre piétons, cyclistes et véhicules, intègrent la gestion des eaux pluviales et sécurisent les déplacements. Nous coordonnons les concessionnaires de réseaux pour limiter la gêne pendant les travaux.",
        },
        {
          title: "Aménagements autour de l’habitat",
          icon: "house",
          description: "Lotissements et opérations de logements : conception des voiries internes, des réseaux (eaux usées, eaux pluviales, eau potable, électricité, télécoms, éclairage) et des espaces communs, en lien avec les règles d'urbanisme de la commune et les gestionnaires de réseaux.",
        },
        {
          title: "Zones d’activités et centres techniques",
          icon: "building",
          description: "Création et extension de zones d'activités, aménagement des abords de centres techniques : voiries adaptées aux poids lourds, stationnements, réseaux et gestion des eaux pluviales à l'échelle de la parcelle ou de la zone.",
        },
        {
          title: "Aménagements paysagers autour d’Equipements Publics",
          icon: "landscape",
          description: "Abords d'équipements publics, aires de jeux, city parks, cimetières : nous associons VRD et paysage pour des aménagements durables, qui font une place à la gestion de l'eau et à la préservation de la biodiversité.",
        },
        {
          title: "Programmes de voiries communales",
          icon: "road",
          description: "Programmes de voirie communale, giratoires, aménagements de sécurité et liaisons douces : diagnostic, conception, consultation des entreprises et suivi des chantiers, au plus près des services techniques de la commune.",
        },
      ],
      missions: [
        { name: "Études préliminaires", content: "État des lieux, diagnostic du site et des réseaux, faisabilité du programme." },
        { name: "Avant-projet (AVP)", content: "Solution d'ensemble, choix techniques et estimation du coût des travaux." },
        { name: "Projet (PRO)", content: "Plans détaillés et définition technique et économique de l'aménagement." },
        { name: "Consultation (DCE, ACT)", content: "Dossier de consultation des entreprises, analyse des offres et mise au point des marchés." },
        { name: "Visa (VISA)", content: "Examen des plans et documents d'exécution produits par les entreprises." },
        { name: "Direction des travaux (DET)", content: "Réunions de chantier, suivi technique, financier et du planning." },
        { name: "Réception (AOR)", content: "Assistance aux opérations de réception et suivi de la levée des réserves." },
      ],
      advantages: [
        {
          title: "Proximité",
          description: "Connaissance du territoire, des concessionnaires, des syndicats, des entreprises. 80 % de nos projets se font dans le Morbihan.",
          logo: "/communication.svg",
          size: [45, 42]
        },
        {
          title: "Réactivité",
          description: "Communication fluide et directe. Chaque projet est identifié et personnalisé. Un seul intervenant par opération.",
          logo: "/decision.svg",
          size: [34, 42]
        },
        {
          title: "Responsabilité",
          description: "Nous accompagnons le maître d’ouvrage du début à la fin de chaque projet dans un soucis constant d’exécuter chaque tâche dans les règles de l’Art.",
          logo: "/flexibility.svg",
          size: [33, 33]
        }
      ],
      partenaires: [
        {
          img: "/arzon.svg",
          name: "Commune d'Arzon",
        },
        {
          img: "/nivillac.svg",
          name: "Commune de Nivillac",
        },
        {
          img: "/erdeven.svg",
          name: "Commune d'Erdeven",
        },
        {
          img: "/locoal-mendon.svg",
          name: "Commune de Locoal-Mendon",
        },
        {
          img: "/malansac.svg",
          name: "Commune de Malansac",
        },
        {
          img: "/arradon.svg",
          name: "Commune d'Arradon",
        },
        {
          img: "/artz.svg",
          name: "Commune de l'Île-d'Arz",
        },
        {
          img: "/peaule.svg",
          name: "Commune de Péaule",
        },
        {
          img: "/sarzeau.svg",
          name: "Commune de Sarzeau",
        },
        {
          img: "/baden.svg",
          name: "Commune de Baden",
        },
        {
          img: "/questembert.svg",
          name: "Commune de Questembert",
        },
        {
          img: "/iut.svg",
          name: "IUT de Vannes – Université Bretagne Sud",
        },
        {
          img: "/ministere.svg",
          name: "Ministère de la Transition écologique et de la Cohésion des territoires",
        },
        {
          img: "/port.svg",
          name: "Compagnie des Ports du Morbihan",
        },
        {
          img: "/morbihan.svg",
          name: "Département du Morbihan",
        },
      ],
    };
  },
  async mounted() {
    if (this.$refs.figures.getBoundingClientRect().top < window.innerHeight) return;
    const { default: NumberFlow } = await import('@number-flow/vue');
    const figures = this.$refs.figures;
    if (!figures) return; // left the page while the counter loaded
    this.numberFlow = markRaw(NumberFlow);
    this.figuresObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      this.figuresCounted = true;
      this.figuresObserver.disconnect();
    }, { rootMargin: '0px 0px -15% 0px' });
    this.figuresObserver.observe(figures);
  },
  beforeUnmount() {
    this.figuresObserver?.disconnect();
  },
  methods: {
    // Trades with their own page link there; the others open their tab of the projects list.
    serviceLink(service) {
      const expertise = expertiseForTag(EXPERTISES, service.title);
      return expertise ? expertisePath(expertise.slug) : { path: '/realisations', query: { tab: formatSlug(service.title) } };
    },
    toggleFaq(index) {
      this.openFaq = this.openFaq === index ? null : index;
    },
    scrollRight() {
      const container = this.$refs.slider;
      this.paddingProjects = window.innerWidth >= 768 ? 56 : 32;
      container.scrollLeft + container.clientWidth >= container.scrollWidth - 1
        ? container.scrollTo({
          behavior: "smooth",
          left: 0,
        })
        : container.scrollTo({
          behavior: "smooth",
          left:
            container.scrollLeft +
            (this.$refs.sliderItem[0].clientWidth + this.paddingProjects) * 1,
        });
    },
    scrollLeft() {
      const container = this.$refs.slider;
      this.paddingProjects = window.innerWidth >= 768 ? 56 : 32;
      container.scrollLeft <= 1
        ? container.scrollTo({
          behavior: "smooth",
          left: container.scrollWidth - container.clientWidth,
        })
        : container.scrollTo({
          behavior: "smooth",
          left:
            container.scrollLeft -
            (this.$refs.sliderItem[0].clientWidth + this.paddingProjects) * 1,
        });
    },
  },
  computed: {
    computedProjects() {
      return useProjects().value
    },
    figures() {
      const projects = useProjects().value;
      return [
        { value: 1988, label: "année de création du bureau d'études" },
        { value: new Set(projects.map((project) => project.title)).size, label: "réalisations présentées" },
        { value: projectCommunes(projects).length, label: "communes d'intervention" },
        { value: 80, suffix: " %", label: "de nos projets dans le Morbihan" },
      ];
    },
  }
};
</script>

<style scoped lang="scss">
@import '@/scss/tokens';

.border-image {

  &::after,
  &::before {
    content: "";
    position: absolute;
    border: 1px solid $color-gold;
    border-radius: $radius-small;
    z-index: -1;
  }

  &::after {
    top: -16px;
    right: -16px;
    width: 100%;
    height: 30%;
    border-top-right-radius: $radius-medium;
  }

  &::before {
    bottom: -16px;
    left: -16px;
    width: 100%;
    height: 35%;
    border-bottom-left-radius: $radius-medium;
  }
}


.marquee-track {
  animation: marquee 60s linear infinite;
}

.marquee-reverse {
  animation-direction: reverse;
}

// Each track holds two identical copies: sliding by half its width loops seamlessly at any screen size.
@keyframes marquee {
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .marquee-track {
    animation: none;
  }
}

.partners-mask {
  -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
  mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
}
</style>
