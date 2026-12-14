const STAGGER_MS = 60;
const MAX_STAGGER_MS = 300;

export default defineNuxtPlugin((nuxtApp) => {
  const observer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry, index) => {
        // Blocks entering together (a grid row) cascade instead of popping at once.
        entry.target.style.transitionDelay = `${Math.min(index * STAGGER_MS, MAX_STAGGER_MS)}ms`;
        entry.target.classList.remove('reveal-hidden');
        observer.unobserve(entry.target);
      });
  }, { rootMargin: '0px 0px -10% 0px' });

  const prepare = () => {
    // `.hero-in` blocks already get the load entrance; a second animation would fight it.
    document.querySelectorAll('.reveal:not([data-reveal]):not(.hero-in)').forEach((element) => {
      element.dataset.reveal = '';
      // Already on screen: leave it alone, hiding it would flash.
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      element.classList.add('reveal-hidden');
      observer.observe(element);
    });
  };

  nuxtApp.hook('page:finish', () => requestAnimationFrame(prepare));
});
