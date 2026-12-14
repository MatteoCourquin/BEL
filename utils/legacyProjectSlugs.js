// Project URLs indexed before slugs kept accents and word breaks (December 2026), mapped to their
// current slug. Only projects that existed then need an entry: new projects are born with the new slug.
export const LEGACY_PROJECT_SLUGS = {
  'erdeven-centrebourg': 'erdeven-centre-bourg',
  'laroche-bernard-capitainerie': 'la-roche-bernard-capitainerie',
  'saint-gildas-de-rhuys-entreestdubourg': 'saint-gildas-de-rhuys-entree-est-du-bourg',
  'baden-voiecyclableportblanc': 'baden-voie-cyclable-port-blanc',
  'malansac-centreestdubourg': 'malansac-centre-est-du-bourg',
  'le-aux-moines-citypark': 'ile-aux-moines-city-park',
  'locoalmendon-abordssallepolyvalente': 'locoal-mendon-abords-salle-polyvalente',
  'baden-giratoiredetourlarec': 'baden-giratoire-de-tourlarec',
  'arzon-cheminduprince': 'arzon-chemin-du-prince',
  'caden-ruedelamairie': 'caden-rue-de-la-mairie',
  'saint-gildas-de-rhuys-giratoireentredubourgest': 'saint-gildas-de-rhuys-giratoire-entree-du-bourg-est',
  'belz-rsidencepenerlann': 'belz-residence-pen-er-lann',
  'saint-gildas-de-rhuys-botpenal': 'saint-gildas-de-rhuys-bot-penal',
  'saint-gildas-de-rhuys-botpenal-2': 'saint-gildas-de-rhuys-bot-penal-2',
  'le-aux-moines-ruedetorsauzen': 'ile-aux-moines-rue-de-tor-sauzen',
  'laroche-bernard-plateformenautique': 'la-roche-bernard-plateforme-nautique',
  'peaule-ruedeclamartsurrd': 'peaule-rue-de-clamart-sur-rd',
  'arradon-extensioncimetire': 'arradon-extension-cimetiere',
  'le-aux-moines-ruelledelaforge': 'ile-aux-moines-ruelle-de-la-forge',
  'crach-placedelarpublique': 'crach-place-de-la-republique',
  'le-aux-moines-ombrire': 'ile-aux-moines-ombriere',
  'caden-citypark': 'caden-city-park',
  'le-aux-moines-extensioncimetire': 'ile-aux-moines-extension-cimetiere',
  'saint-gildas-de-rhuys-carrefourenbaonnetterohvras': 'saint-gildas-de-rhuys-carrefour-en-baionnette-roh-vras',
  'saint-gildas-de-rhuys-rohvras': 'saint-gildas-de-rhuys-roh-vras',
  'le-aux-moines-boulevarddelarade': 'ile-aux-moines-boulevard-de-la-rade',
  'le-aux-moines-placettedubindo': 'ile-aux-moines-placette-du-bindo',
  'le-aux-moines-placettedurohvraz': 'ile-aux-moines-placette-du-roh-vraz',
  'saint-gildas-de-rhuys-giratoiregohvelin': 'saint-gildas-de-rhuys-giratoire-goh-velin',
  'saint-gildas-de-rhuys-gohvelin': 'saint-gildas-de-rhuys-goh-velin',
};

// Category tabs of /realisations?tab= before the same change. A query string cannot be redirected by
// routeRules, so the page maps old values when it reads them.
export const LEGACY_TAB_SLUGS = {
  amnagementsurbains: 'amenagements-urbains',
  programmesdevoiriescommunales: 'programmes-de-voiries-communales',
  amnagementsautourdelhabitat: 'amenagements-autour-de-lhabitat',
  amnagementspaysagersautourdequipementspublics: 'amenagements-paysagers-autour-dequipements-publics',
  zonesdactivitsetcentrestechniques: 'zones-dactivites-et-centres-techniques',
};

export const currentTabSlug = (tab) => LEGACY_TAB_SLUGS[tab] || tab;

export const legacyProjectRedirects = (legacySlugs) =>
  Object.fromEntries(
    Object.entries(legacySlugs).map(([from, to]) => [
      `/realisation/${from}`,
      { redirect: { to: `/realisation/${to}`, statusCode: 301 } },
    ]),
  );
