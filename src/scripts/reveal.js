// Fades `.reveal` blocks in as they scroll into view (styles in src/styles/motion.css).
// Without this script, or for blocks already on screen, the content simply stays visible.
const STAGGER_MS = 60;
const MAX_STAGGER_MS = 300;

const observer = new IntersectionObserver(
  (entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry, index) => {
        // Blocks entering together (a grid row) cascade instead of popping at once.
        entry.target.style.transitionDelay = `${Math.min(index * STAGGER_MS, MAX_STAGGER_MS)}ms`;
        entry.target.classList.remove('reveal-hidden');
        observer.unobserve(entry.target);
      });
  },
  { rootMargin: '0px 0px -10% 0px' },
);

// `.hero-in` blocks already get the load entrance; a second animation would fight it.
// All positions are read before any class changes, so the page lays out once instead of once per block.
const belowFold = [...document.querySelectorAll('.reveal:not(.hero-in)')].filter(
  (element) => element.getBoundingClientRect().top >= innerHeight,
);
for (const element of belowFold) {
  element.classList.add('reveal-hidden');
  observer.observe(element);
}
