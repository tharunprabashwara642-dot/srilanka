/* Sri Lanka guide — motion layer. No dependencies.
   Nothing here is required for the page to be readable: if this file
   fails, the onerror hook on the <script> tag drops the .js class and
   every hidden-by-default element becomes visible again. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ── 0. safety net: if anything below throws, reveal everything ── */
  function revealAll() {
    $('[data-reveal], [data-reveal-img], .hero__title span, .phero__title')
      .forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Anything still on screen after 2.5s gets shown, whatever went wrong. */
  setTimeout(function () {
    $('[data-reveal], .hero__title span, .phero__title').forEach(function (el) {
      if (el.classList.contains('is-in')) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-in');
    });
  }, 2500);

  /* ── 1. scroll progress bar ────────────────────────────────────── */
  var bar = document.querySelector('.progress');
  var nav = document.querySelector('.nav');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(window.scrollY / h, 1) : 0) + ')';
      if (nav) {
        if (window.scrollY > 40) nav.setAttribute('data-stuck', '');
        else nav.removeAttribute('data-stuck');
      }
      parallax();
      ticking = false;
    });
  }

  /* ── 2. hero parallax (transform only) ─────────────────────────── */
  var layers = $('[data-parallax]');
  function parallax() {
    if (reduce) return;
    layers.forEach(function (el) {
      var rect = el.parentElement.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      var amount = parseFloat(el.getAttribute('data-parallax')) || 0.12;
      el.style.transform = 'translate3d(0,' + (rect.top * amount).toFixed(2) + 'px,0)';
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ── 3. reveal on scroll, with per-group stagger ───────────────── */
  function staggerGroups() {
    var steps = [0, 45, 80, 110, 140, 170];
    $('[data-stagger]').forEach(function (group) {
      var kids = $('[data-reveal]', group);
      kids.forEach(function (el, i) {
        el.style.setProperty('--d', steps[Math.min(i, steps.length - 1)] + 'ms');
      });
    });
  }

  /* ── 4. count-up numbers ───────────────────────────────────────── */
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var sep = el.getAttribute('data-sep') === '1';
    if (reduce || isNaN(target)) {
      el.textContent = fmt(target) + suffix;
      return;
    }
    var dur = 1500, t0 = null;
    function fmt(n) {
      var v = Math.round(n);
      return sep ? v.toLocaleString('en-US') : String(v);
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var eased = 1 - Math.pow(2, -10 * p);       /* easeOutExpo */
      el.textContent = fmt(target * (p === 1 ? 1 : eased)) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (reduce || !('IntersectionObserver' in window)) { revealAll(); initCounters(true); }
  else {
    staggerGroups();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    $('[data-reveal], [data-reveal-img], .hero__title span, .phero__title').forEach(function (el) { io.observe(el); });

    var ioNum = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        countUp(e.target);
        ioNum.unobserve(e.target);
      });
    }, { threshold: 0.4 });
    $('[data-count]').forEach(function (el) {
      el.textContent = '0';
      ioNum.observe(el);
    });
  }

  function initCounters(immediate) {
    $('[data-count]').forEach(function (el) {
      var suffix = el.getAttribute('data-suffix') || '';
      var v = Math.round(parseFloat(el.getAttribute('data-count')));
      el.textContent = (el.getAttribute('data-sep') === '1' ? v.toLocaleString('en-US') : String(v)) + suffix;
    });
  }

  /* ── 5. place filter chips ─────────────────────────────────────── */
  var chips = $('.chip');
  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var want = chip.getAttribute('data-filter');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        $('.card').forEach(function (card) {
          var regions = (card.getAttribute('data-region') || '').split(' ');
          var show = want === 'all' || regions.indexOf(want) !== -1;
          card.hidden = !show;
        });
      });
    });
  }

  /* ── 6. marquee: duplicate the track so the loop is seamless ───── */
  $('.marquee__track').forEach(function (t) {
    t.innerHTML += t.innerHTML;
  });
})();
