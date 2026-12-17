<template>
  <section class="min-h-screen-header max-w-default py-y-default px-x-default mx-auto">
    <h1 class="hero-in h3 pb-10">Mentions légales et données personnelles</h1>
    <div class="flex flex-col gap-8 w-full lg:w-2/3">
      <div class="reveal">
        <h2 class="!text-lg !leading-snug font-inter-bold pb-2">Éditeur du site</h2>
        <p>Bureau d'Études Legavre (BEL), SARL au capital de 7 622,45 €, 7 rue Surcouf, ZA d'Atlantheix,
          56450 Theix-Noyalo. Téléphone : 02 97 47 53 27. E-mail : etudes@be-legavre.com.
          SIREN 347 446 437, RCS Vannes. SIRET du siège : 347 446 437 00035.</p>
        <p>Directeur de la publication : Franck Legavre, gérant.</p>
      </div>
      <div class="reveal">
        <h2 class="!text-lg !leading-snug font-inter-bold pb-2">Hébergement</h2>
        <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.</p>
      </div>
      <div class="reveal">
        <h2 class="!text-lg !leading-snug font-inter-bold pb-2">Propriété intellectuelle</h2>
        <p>Les textes, photographies et visuels de ce site sont la propriété de BEL ou de leurs auteurs. Toute
          reproduction sans autorisation est interdite.</p>
      </div>
      <div class="reveal">
        <h2 class="!text-lg !leading-snug font-inter-bold pb-2">Données personnelles</h2>
        <p>Les informations envoyées via le formulaire de contact (prénom, nom, e-mail, téléphone, message) servent
          uniquement à répondre à votre demande. Elles sont transmises par e-mail à BEL au moyen du service EmailJS et
          ne sont ni cédées ni utilisées à des fins commerciales. Elles sont conservées 3 ans à compter de notre dernier échange, puis supprimées.</p>
        <p class="pt-2">Vous disposez d'un droit d'accès, de rectification, d'effacement et d'opposition sur vos données :
          écrivez à etudes@be-legavre.com. Vous pouvez aussi adresser une réclamation à la CNIL (www.cnil.fr).</p>
      </div>
      <div class="reveal">
        <h2 class="!text-lg !leading-snug font-inter-bold pb-2">Cookies</h2>
        <p>Ce site n'utilise pas de cookies de mesure d'audience ni de cookies publicitaires.</p>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  setup() {
    usePageSeo({
      path: "/mentions-legales",
      title: "Mentions légales · BEL Bureau d'Études Legavre",
      description: "Mentions légales, hébergement et traitement des données personnelles du site de BEL – Bureau d'Études Legavre, SARL à Theix-Noyalo.",
    });
  },
};
</script>
