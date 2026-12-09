<template>
  <section
    class="min-h-screen-header max-w-default py-y-default mx-auto px-x-default relative flex sm:block flex-col gap-20 justify-between">
    <div>
      <p class="font-michroma">Maître d'œuvre VRD à Vannes et dans le Morbihan depuis 1988</p>
      <h1 class="uppercase py-8 sm:whitespace-nowrap">Bureau d'études VRD<br>Legavre</h1>
      <p class="w-full sm:w-2/3 pb-8">BEL – Bureau d'Études Legavre est un bureau d'études VRD (voirie et réseaux
        divers) basé à Theix-Noyalo, près de Vannes. Depuis 1988, nous assurons la maîtrise d'œuvre des infrastructures
        VRD pour l'aménagement des territoires morbihannais, bretons et limitrophes : aménagements urbains, habitat,
        zones d'activités, espaces publics paysagers et voiries communales.</p>
      <ButtonScroll />
    </div>
    <div class="w-full flex justify-end">
      <div
        class="border-image m-4 relative w-full sm:w-[30vw] h-52  min-w-[250px] sm:h-[30vh] min-h-[150px]">
        <img src="/images/architect.webp" alt="illustration d'architecture"
          class="rounded-small object-cover w-full h-full" />
      </div>
    </div>
  </section>
  <Section variant="heading3" title="Domaines d'intervention">
    <div class="px-x-default max-w-default mx-auto grid grid-services gap-8 md:gap-10">
      <NuxtLink
        v-for="(service, index) in services"
        :key="index"
        :to="{ path: '/realisations', query: { tab: formatSlug(service.title) } }"
        class="flex gap-2 md:gap-4 items-center group cursor-pointer"
      >
        <div class="w-10 shrink-0 flex justify-center items-center">
          <ServiceIcon :name="service.icon" />
        </div>
        <p class="shrink group-hover:text-gold transition-colors duration-200">{{ service.title }}</p>
      </NuxtLink>
    </div>
    <div class="px-x-default max-w-default mx-auto pt-10 md:pt-14 flex flex-col gap-4">
      <details v-for="(service, index) in services" :key="index" class="border-b border-gray pb-4 group">
        <summary class="cursor-pointer flex justify-between items-center gap-4 list-none">
          <h3 class="!text-xl font-inter-bold group-open:text-gold transition-colors">{{ service.title }}</h3>
          <span class="text-gold text-2xl group-open:rotate-45 transition-transform" aria-hidden="true">+</span>
        </summary>
        <p class="pt-4 w-full md:w-2/3">{{ service.description }}</p>
        <ul v-if="projectsOf(service).length" class="pt-4 flex flex-col gap-1">
          <li v-for="project in projectsOf(service)" :key="project.slug">
            <NuxtLink :to="projectPath(project.slug)" class="link inline-block">{{ project.title }}</NuxtLink>
          </li>
        </ul>
        <NuxtLink :to="{ path: '/realisations', query: { tab: formatSlug(service.title) } }"
          class="inline-block pt-4 !text-gold !text-sm font-michroma lowercase">Toutes les réalisations #{{ service.title }}</NuxtLink>
      </details>
    </div>
  </Section>
  <Section variant="heading3" title="BEL en chiffres">
    <dl class="px-x-default max-w-default mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
      <div v-for="(figure, index) in figures" :key="index" class="flex flex-col-reverse gap-2">
        <dt class="!text-sm">{{ figure.label }}</dt>
        <dd class="font-michroma text-3xl md:text-5xl text-gold whitespace-nowrap">{{ figure.value }}</dd>
      </div>
    </dl>
  </Section>
  <Section variant="heading3" title="Nos missions de maîtrise d'œuvre">
    <div class="px-x-default max-w-default mx-auto">
      <p class="pb-8 w-full md:w-2/3">Nous accompagnons le maître d'ouvrage du début à la fin de chaque projet,
        selon les étapes de la maîtrise d'œuvre publique :</p>
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="border-b border-gold">
            <th scope="col" class="py-3 pr-4 font-michroma !text-sm text-gold w-1/3">Mission</th>
            <th scope="col" class="py-3 font-michroma !text-sm text-gold">Contenu</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(mission, index) in missions" :key="index" class="border-b border-gray align-top">
            <th scope="row" class="py-3 pr-4 font-inter-bold">{{ mission.name }}</th>
            <td class="py-3">{{ mission.content }}</td>
          </tr>
        </tbody>
      </table>
    </div>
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
            :src="'https:' + project.photos[0]" :alt="'Illustration du projet ' + project.title">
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
        class="border border-gold rounded-medium p-8 md:p-10 lg:last-of-type:col-start-auto lg:last-of-type:col-end-auto last-of-type:col-start-auto last-of-type:col-end-auto sm:last-of-type:col-start-1 sm:last-of-type:col-end-3">
        <img :src="'icons' + advantage.logo" :alt="'icone pour ' + advantage.title">
        <h3 class="py-4 !text-gold !text-xl font-inter-bold">{{ advantage.title }}</h3>
        <p class="!text-gold !text-sm">{{ advantage.description }}</p>
      </div>
    </div>
  </Section>
  <Section variant="heading3" title="Nos clients">
    <div class="max-w-default mx-auto px-x-default">
      <div class="overflow-hidden relative partners-mask">
        <div class="flex flex-nowrap">
          <div ref="partenaireContainerRight1"
            class="right flex flex-nowrap gap-8 md:gap-14 pt-10 min-w-max pr-8 md:pr-14">
            <div class="shrink-0" v-for="(partenaire, index) in partenaires" :key="index">
              <img class="w-20 h-20 md:w-28 md:h-28 object-contain" :src="'/images/partenaires/' + partenaire.img"
                :alt="partenaire.name" />
            </div>
          </div>
          <div ref="partenaireContainerRight2"
            class="right flex flex-nowrap gap-8 md:gap-14 pt-10 min-w-max pr-8 md:pr-14">
            <div class="shrink-0" v-for="(partenaire, index) in partenaires" :key="index">
              <img class="w-20 h-20 md:w-28 md:h-28 object-contain" :src="'/images/partenaires/' + partenaire.img"
                :alt="partenaire.name" />
            </div>
          </div>
        </div>
        <div class="flex flex-nowrap flex-row-reverse">
          <div ref="partenaireContainerLeft1"
            class="left flex flex-nowrap gap-8 md:gap-14 pt-10 min-w-max pr-8 md:pr-14">
            <div class="shrink-0" v-for="(partenaire, index) in partenaires" :key="index">
              <img class="w-20 h-20 md:w-28 md:h-28 object-contain" :src="'/images/partenaires/' + partenaire.img"
                :alt="partenaire.name" />
            </div>
          </div>
          <div ref="partenaireContainerLeft2"
            class="left flex flex-nowrap gap-8 md:gap-14 pt-10 min-w-max pr-8 md:pr-14">
            <div class="shrink-0" v-for="(partenaire, index) in partenaires" :key="index">
              <img class="w-20 h-20 md:w-28 md:h-28 object-contain" :src="'/images/partenaires/' + partenaire.img"
                :alt="partenaire.name" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </Section>
  <Section variant="heading3" title="Questions fréquentes">
    <div class="px-x-default max-w-default mx-auto flex flex-col gap-4">
      <details v-for="(item, index) in HOME_FAQ" :key="index" class="border-b border-gray pb-4 group">
        <summary class="cursor-pointer flex justify-between items-center gap-4 list-none">
          <h3 class="!text-xl font-inter-bold group-open:text-gold transition-colors">{{ item.question }}</h3>
          <span class="text-gold text-2xl group-open:rotate-45 transition-transform" aria-hidden="true">+</span>
        </summary>
        <p class="pt-4 w-full md:w-2/3">{{ item.answer }}</p>
      </details>
    </div>
  </Section>
</template>

<script>
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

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
      services: [
        {
          title: "Aménagements urbains",
          description: "Requalification de centres-bourgs, entrées de bourg, places et rues : nous concevons des espaces publics qui partagent la voirie entre piétons, cyclistes et véhicules, intègrent la gestion des eaux pluviales et sécurisent les déplacements. Nous coordonnons les concessionnaires de réseaux pour limiter la gêne pendant les travaux.",
          logo: "/map.svg",
          icon: "map"
        },
        {
          title: "Aménagements autour de l’habitat",
          description: "Lotissements et opérations de logements : conception des voiries internes, des réseaux (eaux usées, eaux pluviales, eau potable, électricité, télécoms, éclairage) et des espaces communs, en lien avec les règles d'urbanisme de la commune et les gestionnaires de réseaux.",
          logo: "/house.svg",
          icon: "house"
        },
        {
          title: "Zones d’activités et centres techniques",
          description: "Création et extension de zones d'activités, aménagement des abords de centres techniques : voiries adaptées aux poids lourds, stationnements, réseaux et gestion des eaux pluviales à l'échelle de la parcelle ou de la zone.",
          logo: "/building.svg",
          icon: "building"
        },
        {
          title: "Aménagements paysagers autour d’Equipements Publics",
          description: "Abords d'équipements publics, aires de jeux, city parks, cimetières : nous associons VRD et paysage pour des aménagements durables, qui font une place à la gestion de l'eau et à la préservation de la biodiversité.",
          logo: "/landscape.svg",
          icon: "landscape"
        },
        {
          title: "Programmes de voiries communales",
          description: "Programmes de voirie communale, giratoires, aménagements de sécurité et liaisons douces : diagnostic, conception, consultation des entreprises et suivi des chantiers, au plus près des services techniques de la commune.",
          logo: "/road.svg",
          icon: "road"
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
          logo: "/communication.svg"
        },
        {
          title: "Réactivité",
          description: "Communication fluide et directe. Chaque projet est identifié et personnalisé. Un seul intervenant par opération.",
          logo: "/decision.svg"
        },
        {
          title: "Responsabilité",
          description: "Nous accompagnons le maître d’ouvrage du début à la fin de chaque projet dans un soucis constant d’exécuter chaque tâche dans les règles de l’Art.",
          logo: "/flexibility.svg"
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
  methods: {
    projectsOf(service) {
      return useProjects().value.filter((project) => formatSlug(project.tags) === formatSlug(service.title)).slice(0, 3);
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
  mounted() {
    const partenaireContainer = [
      this.$refs.partenaireContainerRight1,
      this.$refs.partenaireContainerRight2,
      this.$refs.partenaireContainerLeft1,
      this.$refs.partenaireContainerLeft2,
    ];

    partenaireContainer.forEach((container) => {
      gsap.to(container, {
        x: container.className.includes("right") ? "-100%" : "100%",
        ease: "linear",
        repeat: -1,
        duration: 40,
      });
    });
  },
  computed: {
    computedProjects() {
      return useProjects().value
    },
    figures() {
      const projects = useProjects().value;
      return [
        { value: "1988", label: "année de création du bureau d'études" },
        { value: new Set(projects.map((project) => project.title)).size, label: "réalisations présentées" },
        { value: projectCommunes(projects).length, label: "communes d'intervention" },
        { value: "80 %", label: "de nos projets dans le Morbihan" },
      ];
    },
  }
};
</script>

<style scoped lang="scss">
@import "@/scss/main.scss";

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

.grid-services {
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
}

.partners-mask {
  -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
  mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
}
</style>