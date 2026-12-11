/* Reveals + nav state. No dependencies. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav gets a background once you leave the hero */
  var nav = document.getElementById('nav');
  var onScroll = function () {
    if (window.scrollY > 40) { nav.setAttribute('data-stuck', ''); }
    else { nav.removeAttribute('data-stuck'); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var targets = document.querySelectorAll('.reveal, .reveal-img');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
    return;
  }

  /* stagger: within one parent, each revealed child waits a little longer.
     Non-uniform steps (40/70/90/120ms) read as one gesture, not a queue. */
  var steps = [0, 40, 70, 90, 120, 150];
  document.querySelectorAll('.place__body, .hero__content, .plan__grid, .stats, .wrap').forEach(function (group) {
    var i = 0;
    group.querySelectorAll(':scope > .reveal').forEach(function (el) {
      el.style.setProperty('--d', steps[Math.min(i, steps.length - 1)] + 'ms');
      i++;
    });
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '-80px 0px -12% 0px', threshold: 0.12 });

  targets.forEach(function (el) { io.observe(el); });
})();
