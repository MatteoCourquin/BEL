<template>
  <div>
    <section class="h-screen-header max-w-default pt-y-default mx-auto flex flex-col px-x-default relative">
      <h1 class="hero-in h3 pb-4 grow-0">Une équipe soudée et une entité à taille humaine.</h1>
      <p class="hero-in grow-0" style="--i: 1">
        Le BET LEGAVRE est en mesure d’apporter son expertise technique, ses compétences de conception, de suivi de travaux
        et de coordination pour l’aménagement des opérations liées aux voiries, réseaux mais également au paysage. Depuis
        une dizaine d’années, l’intégration de l’environnement dans les projets d’aménagement du territoire s’est imposée.
        Pour exemple, la gestion de l’eau a pris une place importante dans la vie de nos communes et la question de la
        préservation de la biodiversité devient peu à peu elle aussi l’un des enjeux de l’aménagement.
      </p>
      <Circle orientation="bottom" @click="scroll"
        className="cursor-pointer hidden md:block top-2/3 right-1 -translate-x-1/2 -translate-y-1/2" variant="team">
      </Circle>
      <div class="translate-y-10 h-full grow flex overflow-hidden">
        <img src="/images/equipe.webp" srcset="/images/equipe-800.webp 800w, /images/equipe.webp 1600w"
          sizes="(min-width: 1280px) 1280px, 100vw" width="1600" height="1651" fetchpriority="high"
          alt="Équipe du Bureau d'études Legavre" style="--i: 2" class="hero-in rounded-md object-cover w-full" />
      </div>
    </section>
    <section
      class="flex flex-col justify-center sm:items-start min-h-[800px] max-w-default py-y-default mx-auto items-center px-x-default">
      <h2 class="reveal h3 py-10">Notre équipe d'experts</h2>
      <div class="w-full grid grid-equipe justify-items-center justify-center gap-10">
        <div v-for="(member, index) in  team " :key="index" class="reveal w-full">
          <img :src="member.image" :alt="'Photo de ' + member.name" width="720" height="720" loading="lazy"
            class="rounded-md aspect-square object-cover w-full" />
          <h3 class="h4 py-2 md:py-4">{{ member.name }}</h3>
          <p class="font-inter-bold">{{ member.job }}</p>
          <div :ref="'description' + index" class="equipe-description pt-2 md:pt-4" v-html=member.description></div>
          <button class="link pt-2 md:pt-4" @click="showDescription('description' + index)">En voir plus</button>
        </div>
      </div>
    </section>
    <section class="max-w-default pb-y-default mx-auto px-x-default">
      <!-- Reference facts, not a selling point: small type and muted labels keep the section quiet. -->
      <h2 class="reveal font-inter-bold !text-sm !leading-normal uppercase tracking-wider text-black/70 pb-4">BEL en bref</h2>
      <dl class="reveal grid grid-cols-1 md:grid-cols-[12rem_1fr] gap-x-8 text-sm border-t border-gray">
        <template v-for="(fact, index) in facts" :key="index">
          <dt class="text-black/70 pt-3 md:pb-3 md:border-b border-gray">{{ fact.label }}</dt>
          <dd class="pb-3 md:pt-3 border-b border-gray">{{ fact.value }}</dd>
        </template>
      </dl>
    </section>
  </div>
</template>

<script>
export default {
  setup() {
    usePageSeo({
      path: "/equipe",
      title: "Le bureau d'études VRD BEL et son équipe · Theix-Noyalo",
      description: "Depuis 1988, BEL – Bureau d'Études Legavre réunit à Theix-Noyalo, près de Vannes, une équipe de maîtrise d'œuvre VRD et de projet paysager.",
    });
  },
  name: "Equipe",
  data() {
    return {
      facts: [
        { label: "Raison sociale", value: "Bureau d'Études Legavre (BEL), SARL" },
        { label: "Création", value: "4 juillet 1988" },
        { label: "Activité", value: "Maîtrise d'œuvre VRD (voirie et réseaux divers) et aménagements paysagers" },
        { label: "Adresse", value: "7 rue Surcouf, ZA d'Atlantheix, 56450 Theix-Noyalo" },
        { label: "Zone d'intervention", value: "Morbihan (80 % des projets), Bretagne et départements limitrophes" },
        { label: "Gérance", value: "Franck Legavre et Audes Legavre" },
        { label: "SIREN", value: "347 446 437" },
        { label: "Code NAF", value: "71.12B – Ingénierie, études techniques" },
        { label: "Contact", value: "02 97 47 53 27 · etudes@be-legavre.com" },
      ],
      team: [
        {
          name: "Franck Legavre",
          job: "Maître d’œuvre VRD • Gérant du Bureau d’Etudes VRD depuis 2008",
          description: `
              <p>Responsable du développement des études VRD Franck apporte toute sa réactivité et sa connaissance des techniques routières et des réseaux. Gérant du bureau d'études depuis 2008, il est votre interlocuteur privilégié pour toutes les questions d'aménagements VRD.</p>
              <p class="pt-4 pb-2">Ses missions :</p>
              <ul class="list-disc pl-4">
                <li>diriger la conception du projet VRD en veillant à la pertinence des choix technico-économiques et au respect des objectifs de coûts</li>
                <li>piloter les études, assurer leur planification et le respect des délais</li>
                <li>organiser la production et mobiliser les spécialistes utiles au projet</li>
                <li>assurer le suivi technique, financier et la coordination auprès des entreprises chargées des travaux</li>
                <li>Développer la relation commerciale avec les partenaires et maîtres d’ouvrages</li>
              </ul>`,
          image: "/images/franck.webp",
        },
        {
          name: "Audes Legavre",
          job: "Dessinatrice • Projeteuse aménagements paysagers",
          description: `
            <p>Audes est votre interlocutrice privilégiée pour toutes les questions d'aménagements paysagers</p>
            <p class="pt-4 pb-2">Ses missions :</p>
            <ul class="list-disc pl-4">
              <li>conception informatique des projets</li>
              <li>suivi administratif du projet</li>
              <li>conceptrice des aménagements paysagers</li>
            </ul>
          </p>`,
          image: "/images/audes.webp",
        },
        {
          name: "Alexandre",
          job: "Assistant Maître d’œuvre • Conducteur de travaux depuis 2022",
          description: `
            <p>Alexandre sera votre interlocuteur pour toutes questions ayant trait aux travaux</p>
            <p class="pt-4 pb-2">Ses missions :</p>
            <ul class="list-disc pl-4">
              <li>organisation du suivi et du bon achèvement des projets VRD</li>
              <li>suivi technique, financier et coordination auprès des entreprises chargées des travaux</li>
              <li>Développer la relation commerciale avec les partenaires et maîtres d’ouvrages</li>
            </ul>
            `,
          image: "/images/alex.webp",
        },
      ]
    };
  },
  methods: {
    showDescription(ref) {
      this.$refs[ref][0].classList.toggle("equipe-description")
    },
  },
};
</script>

<style scoped lang="scss">
@import '@/scss/tokens';

.grid-equipe {
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
}

.equipe-description {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  @media screen and (max-width: 768px) {
    -webkit-line-clamp: 3;
  }
}

.equipe-description-format {
  p {
    margin-bottom: 1rem;
    background: red;
  }

  ul {
    margin-left: 1rem;

    li {
      margin-bottom: 0.5rem;
      list-style: disc;
    }
  }
}
</style>
