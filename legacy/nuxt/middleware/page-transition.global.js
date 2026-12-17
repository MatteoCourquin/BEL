export default defineNuxtRouteMiddleware((to, from) => {
  // out-in: Nuxt scrolls to top once the old page has left, so the new one never enters mid-scroll.
  // The leaving page reads its own route's meta, so both sides carry this navigation's direction.
  const transition = { name: pageTransitionName(to.name, from.name), mode: 'out-in' };
  to.meta.pageTransition = transition;
  from.meta.pageTransition = transition;

  // After the first client navigation the page slide is the entrance: the load cascade would stack on it.
  if (import.meta.client && from.matched.length) {
    document.documentElement.dataset.navigated = '';
  }
});
