// Header links that carry the active dot; Contact is a button and the logo leads home, so neither gets one.
export const DOT_LINKS = [
  { path: '/realisations', label: 'Réalisations' },
  { path: '/equipe', label: 'Équipe' },
  { path: '/presse', label: 'Presse' },
];

// A project page belongs to the "Réalisations" section.
export const activeDotPath = (pathname) => {
  const path = pathname.replace(/\/$/, '') || '/';
  if (path.startsWith('/realisation/')) return '/realisations';
  return DOT_LINKS.some((link) => link.path === path) ? path : undefined;
};
