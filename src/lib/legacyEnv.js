// The Vercel project still holds the Nuxt variable names, and only its owner can rename them.
export const LEGACY_ENV_NAMES = {
  CONTENTFUL_SPACE_ID: 'VITE_CONTENTFUL_SPACE_ID',
  CONTENTFUL_ACCESS_TOKEN: 'VITE_CONTENTFUL_ACCESS_TOKEN',
  YONY_WEBHOOK_SECRET: 'NUXT_YONY_WEBHOOK_SECRET',
  CONTENTFUL_MANAGEMENT_TOKEN: 'NUXT_CONTENTFUL_MANAGEMENT_TOKEN',
};

// Fills each current name that is unset from its Nuxt name, in place; a value under the current name always wins.
// shortcut: delete this file once the Vercel variables are renamed.
export const applyLegacyEnvNames = (env) => {
  for (const [name, legacy] of Object.entries(LEGACY_ENV_NAMES)) {
    if (!env[name] && env[legacy]) env[name] = env[legacy];
  }
  return env;
};
