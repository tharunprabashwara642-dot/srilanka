/* Sri Lanka guide — motion layer on the Apple design system.
   Restrained: opacity/transform reveals, subtle parallax, count-ups.
   Nothing here is required to read the page: if this file fails to load the
   onerror hook on the <script> tag drops .js and everything becomes visible. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function revealAll() {
    $('[data-reveal], .hero__title span').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* safety net: anything on screen after 2.5s is shown, whatever went wrong */
  setTimeout(function () {
    $('[data-reveal], .hero__title span').forEach(function (el) {
      if (el.classList.contains('is-in')) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-in');
    });
  }, 2500);

  /* ── parallax (transform only, rAF-throttled) ───────────────────── */
  var layers = $('[data-parallax]');
  var ticking = false;
  function parallax() {
    if (reduce) return;
    layers.forEach(function (el) {
      var rect = el.parentElement.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      var amount = parseFloat(el.getAttribute('data-parallax')) || 0.08;
      el.style.transform = 'translate3d(0,' + (rect.top * amount).toFixed(2) + 'px,0)';
    });
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { parallax(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ── count-up stats ─────────────────────────────────────────────── */
  function fmt(el, n) {
    var v = Math.round(n);
    var s = el.getAttribute('data-sep') === '1' ? v.toLocaleString('en-US') : String(v);
    el.textContent = s + (el.getAttribute('data-suffix') || '');
  }
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    if (reduce || isNaN(target)) { fmt(el, target || 0); return; }
    var dur = 1400, t0 = null;
    function frame(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      fmt(el, p === 1 ? target : target * (1 - Math.pow(2, -10 * p)));  /* easeOutExpo */
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  try {
    if (reduce || !('IntersectionObserver' in window)) { revealAll(); }
    else {
      /* stagger inside marked groups: 0/45/80/110/140ms */
      var steps = [0, 45, 80, 110, 140];
      $('[data-stagger]').forEach(function (group) {
        $('[data-reveal]', group).forEach(function (el, i) {
          el.style.setProperty('--d', steps[Math.min(i, steps.length - 1)] + 'ms');
        });
      });

      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
      $('[data-reveal], .hero__title span').forEach(function (el) { io.observe(el); });

      var ioNum = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          countUp(e.target);
          ioNum.unobserve(e.target);
        });
      }, { threshold: 0.4 });
      $('[data-count]').forEach(function (el) { el.textContent = '0'; ioNum.observe(el); });
    }
  } catch (err) { revealAll(); }

  /* ── filter chips ───────────────────────────────────────────────── */
  var chips = $('.chip');
  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var want = chip.getAttribute('data-filter');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        $('.card').forEach(function (card) {
          var regions = (card.getAttribute('data-region') || '').split(' ');
          card.hidden = !(want === 'all' || regions.indexOf(want) !== -1);
        });
      });
    });
  }
})();
