<template>
  <section
    class="min-h-screen-header max-w-default py-y-default px-x-default mx-auto grid lg:grid-cols-2 grid-cols-1 gap-10">
    <div v-if="!isFormSend" class="w-full">
      <h1 class="h3 pb-2">Contacter le bureau d'études VRD BEL</h1>
      <p class="pb-10 font-michroma">Demande de renseignements</p>
      <div>
        <div class="w-full flex flex-wrap sm:flex-nowrap gap-4">
          <div class="w-full flex flex-col items-start relative">
            <label for='firstname' class="font-michroma text-sm pb-2">Prénom <span class="!text-red-500">*</span></label>
            <input type='text' placeholder='Jean'
              class="placeholder-input w-full p-2 rounded-md bg-white focus:outline-gold border-gray border-dark-grey border"
              ref="firstname" name="firstname" />
            <span v-if="isError.firstname" class="!text-red-500 text-sm pt-2">Le prénom est requis</span>
          </div>
          <div class="w-full flex flex-col items-start relative">
            <label for='lastname' class="font-michroma text-sm pb-2">Nom</label>
            <input type='text' placeholder='Dupont'
              class="placeholder-input w-full  p-2 rounded-md bg-white focus:outline-gold border-gray border-dark-grey border"
              ref="lastname" name="lastname" />
          </div>
        </div>
        <div class="w-full flex flex-wrap sm:flex-nowrap gap-4 mt-4">
          <div class="w-full flex flex-col items-start relative">
            <label for='email' class="font-michroma text-sm pb-2">Mail <span class="!text-red-500">*</span></label>
            <input type='email' placeholder='jean.dupont@gmail.com'
              class="placeholder-input w-full p-2 rounded-md bg-white focus:outline-gold border-gray border-dark-grey border"
              ref="email" name="email" />
            <span v-if="isError.email" class="!text-red-500 text-sm pt-2">Le mail est requis</span>
            <span v-if="isError.isValidEmail" class="!text-red-500 text-sm pt-2">Votre email n'est pas valide</span>
          </div>
          <div class="w-full flex flex-col items-start relative">
            <label for='tel' class="font-michroma text-sm pb-2">Téléphone</label>
            <input type='tel' placeholder='06 00 00 00 00'
              class="placeholder-input w-full p-2 rounded-md bg-white focus:outline-gold border-gray border-dark-grey border"
              ref="tel" name="tel" />
          </div>
        </div>
        <div class="w-full mt-4 flex flex-col items-start relative">
          <label for='description' class="font-michroma text-sm pb-2">Description</label>
          <textarea placeholder='Je vous contact pour...'
            class="placeholder-input w-full p-2 min-h-[120px] rounded-md bg-white focus:outline-gold border-gray border-dark-grey border focus-border-gold"
            ref="description" name="description"></textarea>
        </div>
        <button @click="sendEmail"
          class="hover:bg-gray transition-colors cursor-pointer mt-10 w-full md:w-auto px-10 !text-white py-1 rounded-small uppercase font-inter-semi-bold bg-gold">Envoyer</button>
        <p class="pt-4 !text-xs">Les informations saisies servent uniquement à répondre à votre demande.
          <NuxtLink to="/contact#mentions-legales" class="underline">En savoir plus sur vos données</NuxtLink>.</p>
      </div>
    </div>
    <div v-else class="flex flex-col w-full">
      <h2 class="h3">Merci, nous vous recontacterons très vite !</h2>
      <p class="py-2 md:py-4">Si vous ne faites rien, vous allez être redirigé sur la page d'accueil dans {{ timeout }} {{
        timeout === 1 ?
        'seconde' : 'secondes' }}
      </p>
      <NuxtLink to="/"
        class="bg-gold hover:bg-gray transition-colors px-10 !text-white py-1 rounded-small uppercase font-inter-semi-bold w-fit">
        accueil</NuxtLink>
    </div>
    <div class="lg:flex justify-end hidden h-2/3 min-h-[200px] max-h-[450px] self-end -translate-x-4 -translate-y-4">
      <div class="border-image w-8/12 h-full translate-x-4">
        <img src="/images/architect.webp" alt="illustration d'architecture"
          class="rounded-small object-cover w-full h-full" />
      </div>
    </div>
  </section>
  <section class="max-w-default pb-y-default px-x-default mx-auto grid lg:grid-cols-2 grid-cols-1 gap-10">
    <div>
      <h2 class="h4 pb-6">Nos coordonnées</h2>
      <address class="not-italic flex flex-col gap-2">
        <p class="font-inter-bold">BEL – Bureau d'Études Legavre</p>
        <p>7 rue Surcouf, ZA d'Atlantheix<br>56450 Theix-Noyalo</p>
        <p><a href="tel:+33297475327" class="link inline-block">02 97 47 53 27</a></p>
        <p><a href="mailto:etudes@be-legavre.com" class="link inline-block">etudes@be-legavre.com</a></p>
        <!-- TODO before merge: opening hours validated by BEL. -->
        <p>Horaires : [À compléter]</p>
      </address>
    </div>
  </section>
  <!-- TODO before merge: replace every [À compléter] with facts validated by BEL. -->
  <section id="mentions-legales" class="max-w-default pb-y-default px-x-default mx-auto">
    <h2 class="h4 pb-6">Mentions légales et données personnelles</h2>
    <div class="flex flex-col gap-6 w-full lg:w-2/3 !text-sm">
      <div>
        <h3 class="!text-lg font-inter-bold pb-2">Éditeur du site</h3>
        <p>Bureau d'Études Legavre (BEL), SARL au capital de [À compléter] €, 7 rue Surcouf, ZA d'Atlantheix,
          56450 Theix-Noyalo. Téléphone : 02 97 47 53 27. E-mail : etudes@be-legavre.com.
          SIREN 347 446 437, RCS Vannes. SIRET du siège : 347 446 437 00035.</p>
        <p>Directeur de la publication : Franck Legavre, gérant.</p>
      </div>
      <div>
        <h3 class="!text-lg font-inter-bold pb-2">Hébergement</h3>
        <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.</p>
      </div>
      <div>
        <h3 class="!text-lg font-inter-bold pb-2">Propriété intellectuelle</h3>
        <p>Les textes, photographies et visuels de ce site sont la propriété de BEL ou de leurs auteurs. Toute
          reproduction sans autorisation est interdite.</p>
      </div>
      <div>
        <h3 class="!text-lg font-inter-bold pb-2">Données personnelles</h3>
        <p>Les informations envoyées via le formulaire de contact (prénom, nom, e-mail, téléphone, message) servent
          uniquement à répondre à votre demande. Elles sont transmises par e-mail à BEL au moyen du service EmailJS et
          ne sont ni cédées ni utilisées à des fins commerciales. Durée de conservation : [À compléter].</p>
        <p class="pt-2">Vous disposez d'un droit d'accès, de rectification, d'effacement et d'opposition sur vos données :
          écrivez à etudes@be-legavre.com. Vous pouvez aussi adresser une réclamation à la CNIL (www.cnil.fr).</p>
      </div>
      <div>
        <h3 class="!text-lg font-inter-bold pb-2">Cookies</h3>
        <p>Ce site n'utilise pas de cookies de mesure d'audience ni de cookies publicitaires.</p>
      </div>
    </div>
  </section>
</template>

<script>
import emailjs from '@emailjs/browser';

export default {
  setup() {
    usePageSeo({
      path: "/contact",
      title: "Contact · Bureau d'études VRD BEL à Theix-Noyalo (Vannes)",
      description: "Contactez BEL, bureau d'études VRD à Theix-Noyalo près de Vannes : 02 97 47 53 27, etudes@be-legavre.com. Demande de renseignements et de devis.",
    });
  },
  name: 'Contact',
  data() {
    return {
      isFormSend: false,
      isError: { firstname: false, email: false, isValidEmail: false },
      timeout: 10,
      intervalId: null,
    };
  },
  methods: {
    isValidEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },
    startCountdown() {
      this.intervalId = setInterval(() => {
        this.timeout--;
        if (this.timeout <= 0) {
          clearInterval(this.intervalId);
          this.$router.push('/');
        }
      }, 1000);
    },
    sendEmail() {
      const templateParams = {
        firstname: this.$refs.firstname.value,
        lastname: this.$refs.lastname.value,
        email: this.$refs.email.value,
        tel: this.$refs.tel.value,
        description: this.$refs.description.value,
        currentYear: new Date().getFullYear(),
      };

      templateParams.firstname ? this.isError.firstname = false : this.isError.firstname = true
      templateParams.email ? this.isError.email = false : this.isError.email = true
      !this.isValidEmail(templateParams.email) && templateParams.email ? this.isError.isValidEmail = true : this.isError.isValidEmail = false

      if (templateParams.firstname && this.isValidEmail(templateParams.email) && templateParams.email) {
        emailjs.send(import.meta.env.VITE_EMAILJS_SERVICE_ID, import.meta.env.VITE_EMAILJS_TEMPLATE_ID, templateParams, import.meta.env.VITE_EMAILJS_PUBLIC_KEY)
          .then(() => {
            this.isFormSend = true;
            this.startCountdown();
          })
          .catch((error) => {
            console.error('FAILED : ', error);
            alert('Une erreur est survenue, veuillez réessayer');
          });
      }
    },
  },
};
</script>


<!-- <script>
import emailjs from '@emailjs/browser';

export default {
  name: 'Contact',
  data() {
    return {
      isFormSend: false,
      isError: { firstname: false, email: false, isValidEmail: false },
      timeout: 10000
    };
  },
  methods: {
    isValidEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },
    sendEmail() {
      const templateParams = {
        firstname: this.$refs.firstname.value,
        lastname: this.$refs.lastname.value,
        email: this.$refs.email.value,
        tel: this.$refs.tel.value,
        description: this.$refs.description.value,
      };

      templateParams.firstname ? this.isError.firstname = false : this.isError.firstname = true
      templateParams.email ? this.isError.email = false : this.isError.email = true
      !this.isValidEmail(templateParams.email) && templateParams.email ? this.isError.isValidEmail = true : this.isError.isValidEmail = false

      if (templateParams.firstname && this.isValidEmail(templateParams.email) && templateParams.email)
        emailjs.send(import.meta.env.VITE_EMAILJS_SERVICE_ID, import.meta.env.VITE_EMAILJS_TEMPLATE_ID, templateParams, import.meta.env.VITE_EMAILJS_PUBLIC_KEY)
          .then(() => {
            this.isFormSend = true;
            setTimeout(() => {
              this.$router.push('/');
            }, this.timeout);
          }, (error) => {
            console.error('FAILED : ', error);
            alert('Une erreur est survenue, veuillez réessayer');
          });
    }
  }
}
</script> -->

<style scoped lang='scss'>
@import "@/scss/main.scss";

.placeholder-input::placeholder {
  color: $color-gray;
  font-family: $font-inter;
  font-weight: $font-light;
  font-size: 14px;
}

.border-image {
  &::before {
    content: "";
    position: absolute;
    border: 1px solid $color-gold;
    border-radius: $radius-small;
    z-index: -1;
  }

  &::before {
    bottom: -16px;
    left: -16px;
    width: 100%;
    height: 35%;
    border-bottom-left-radius: $radius-medium;
  }
}
</style>