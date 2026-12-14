// Position of each route in the header order: a page further right sits "deeper", like an iOS
// navigation stack. A project page sits just past the list it opens from.
const PAGE_RANK = {
  index: 0,
  realisations: 1,
  'realisation-projet': 1.5,
  equipe: 2,
  presse: 3,
  contact: 4,
  'mentions-legales': 5,
};

// Going to a shallower page pops (content arrives from the left); anything else pushes.
export const pageTransitionName = (toName, fromName) =>
  PAGE_RANK[toName] < PAGE_RANK[fromName] ? 'page-back' : 'page-forward';

// The route name of a URL path, as the ranks above know it.
export const routeNameForPath = (pathname) => {
  const path = pathname.replace(/\/$/, '') || '/';
  if (path === '/') return 'index';
  if (path.startsWith('/realisation/')) return 'realisation-projet';
  return path.slice(1);
};
