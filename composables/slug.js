// Accents are folded ("Île" → "ile"), apostrophes dropped ("Crac'h" → "crach") and every other
// separator becomes one hyphen, so slugs stay readable.
export const formatSlug = (slug) =>
  slug
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
