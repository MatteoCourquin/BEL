<template>
  <div>
    <section class="min-h-screen-header max-w-default py-y-default px-x-default mx-auto">
      <div v-if="!isFormSend">
        <h1 class="hero-in h3 pb-2">Contacter le bureau d'études VRD BEL</h1>
        <p class="hero-in pb-10 font-michroma" style="--i: 1">Demande de renseignements</p>
        <div class="hero-in grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16" style="--i: 2">
        <div>
          <div class="w-full flex flex-wrap sm:flex-nowrap gap-4">
            <div class="w-full flex flex-col items-start relative">
              <label for='firstname' class="font-michroma text-sm pb-2">Prénom <span class="!text-red-500">*</span></label>
              <input type='text' placeholder='Jean'
                class="placeholder-input w-full p-2 rounded-md bg-white focus:outline-gold border-gray border-dark-grey border"
                id="firstname" ref="firstname" name="firstname" />
              <span v-if="isError.firstname" class="!text-red-500 text-sm pt-2">Le prénom est requis</span>
            </div>
            <div class="w-full flex flex-col items-start relative">
              <label for='lastname' class="font-michroma text-sm pb-2">Nom</label>
              <input type='text' placeholder='Dupont'
                class="placeholder-input w-full  p-2 rounded-md bg-white focus:outline-gold border-gray border-dark-grey border"
                id="lastname" ref="lastname" name="lastname" />
            </div>
          </div>
          <div class="w-full flex flex-wrap sm:flex-nowrap gap-4 mt-4">
            <div class="w-full flex flex-col items-start relative">
              <label for='email' class="font-michroma text-sm pb-2">Mail <span class="!text-red-500">*</span></label>
              <input type='email' placeholder='jean.dupont@gmail.com'
                class="placeholder-input w-full p-2 rounded-md bg-white focus:outline-gold border-gray border-dark-grey border"
                id="email" ref="email" name="email" />
              <span v-if="isError.email" class="!text-red-500 text-sm pt-2">Le mail est requis</span>
              <span v-if="isError.isValidEmail" class="!text-red-500 text-sm pt-2">Votre email n'est pas valide</span>
            </div>
            <div class="w-full flex flex-col items-start relative">
              <label for='tel' class="font-michroma text-sm pb-2">Téléphone</label>
              <input type='tel' placeholder='06 00 00 00 00'
                class="placeholder-input w-full p-2 rounded-md bg-white focus:outline-gold border-gray border-dark-grey border"
                id="tel" ref="tel" name="tel" />
            </div>
          </div>
          <div class="w-full mt-4 flex flex-col items-start relative">
            <label for='description' class="font-michroma text-sm pb-2">Description</label>
            <textarea placeholder='Je vous contact pour...'
              class="placeholder-input w-full p-2 min-h-[120px] rounded-md bg-white focus:outline-gold border-gray border-dark-grey border focus-border-gold"
              id="description" ref="description" name="description"></textarea>
          </div>
          <div class="w-full mt-4 flex flex-col items-start relative">
            <label for='source' class="font-michroma text-sm pb-2">Comment nous avez-vous connus ?</label>
            <select
              class="w-full p-2 rounded-md bg-white focus:outline-gold border-gray border-dark-grey border"
              id="source" ref="source" name="source">
              <option value="">Choisir une réponse (facultatif)</option>
              <option v-for="source in CONTACT_SOURCES" :key="source" :value="source">{{ source }}</option>
            </select>
          </div>
          <button @click="sendEmail"
            class="hover:bg-black active:scale-[0.96] transition-[background-color,transform] duration-150 ease-out cursor-pointer mt-10 w-full md:w-auto px-10 !text-white py-1 rounded-small uppercase font-inter-semi-bold bg-gold-dark">Envoyer</button>
          <p class="pt-4 !text-xs">Les informations saisies servent uniquement à répondre à votre demande.
            <NuxtLink to="/mentions-legales" class="underline">En savoir plus sur vos données</NuxtLink>.</p>
        </div>
        <!-- Stretches to the form's height: the image spans from the first field to the last line. -->
        <div class="hidden lg:block relative border-image">
          <img src="/images/architect.webp" alt="illustration d'architecture"
            class="absolute inset-0 w-full h-full object-cover rounded-small outline outline-1 -outline-offset-1 outline-black/10" />
        </div>
        </div>
      </div>
      <div v-else class="flex flex-col w-full">
        <h2 class="h3">Merci, nous vous recontacterons très vite !</h2>
        <p class="py-2 md:py-4">Si vous ne faites rien, vous allez être redirigé sur la page d'accueil dans {{ timeout }} {{
          timeout === 1 ?
          'seconde' : 'secondes' }}
        </p>
        <NuxtLink to="/"
          class="bg-gold-dark hover:bg-black active:scale-[0.96] transition-[background-color,transform] duration-150 ease-out px-10 !text-white py-1 rounded-small uppercase font-inter-semi-bold w-fit">
          accueil</NuxtLink>
      </div>
    </section>
    <section class="max-w-default pb-y-default px-x-default mx-auto grid lg:grid-cols-2 grid-cols-1 gap-10">
      <div class="reveal">
        <h2 class="h4 pb-6">Nos coordonnées</h2>
        <address class="not-italic flex flex-col gap-2">
          <p class="font-inter-bold">BEL – Bureau d'Études Legavre</p>
          <p>7 rue Surcouf, ZA d'Atlantheix<br>56450 Theix-Noyalo</p>
          <p><a href="tel:+33297475327" class="link inline-block">02 97 47 53 27</a></p>
          <p><a href="mailto:etudes@be-legavre.com" class="link inline-block">etudes@be-legavre.com</a></p>
          <p>Du lundi au vendredi, de 8 h à 18 h (fermé le week-end)</p>
        </address>
      </div>
    </section>
  </div>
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
        description: withContactSource(this.$refs.description.value, this.$refs.source.value),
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
@import '@/scss/tokens';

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
