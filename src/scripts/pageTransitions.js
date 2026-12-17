// Cross-document View Transitions (src/styles/page-transitions.css). The leaving page works out the
// direction and hands it to the next one, whose inline <head> script (BaseLayout) adds it on `pagereveal`:
// that event fires before first paint, earlier than any module script runs.
import { pageTransitionName, routeNameForPath } from '../lib/pageTransition.js';

addEventListener('pageswap', (event) => {
  const to = event.activation?.entry?.url;
  if (!event.viewTransition || !to) return;
  const type = pageTransitionName(routeNameForPath(new URL(to).pathname), routeNameForPath(location.pathname));
  event.viewTransition.types.add(type);
  sessionStorage.setItem('page-transition', type);
});
