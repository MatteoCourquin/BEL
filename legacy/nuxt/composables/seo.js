import { DEFAULT_OG_IMAGE, SITE_URL, serializeJsonLd } from '../utils/seo.js';

// Values may be plain or reactive (ref/computed): unhead unwraps them.
export const usePageSeo = ({ path, title, description, image = DEFAULT_OG_IMAGE }) => {
  const url = computed(() => `${SITE_URL}${unref(path)}`);
  useSeoMeta({
    title,
    description,
    robots: 'index',
    ogTitle: title,
    ogDescription: description,
    ogUrl: url,
    ogImage: image,
    ogType: 'website',
    ogLocale: 'fr_FR',
    twitterCard: 'summary_large_image',
  });
  useHead({ link: [{ rel: 'canonical', href: url }] });
};

export const useJsonLd = (key, getData) => {
  useHead({
    script: [{ key, type: 'application/ld+json', innerHTML: computed(() => serializeJsonLd(getData())) }],
  });
};
