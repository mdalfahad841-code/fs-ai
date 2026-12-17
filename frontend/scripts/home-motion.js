/* FS AI homepage motion (2026-12-17, owner order: "Amar website,
   net monitor, caller sure e apply koro" — website part).
   Uses the two libraries that genuinely fit this page:
   - Anime.js 5.1.0 (assets/anime.umd.min.js, MIT, vendored local):
     showcase entrance, tour-card swap, zone-button pop, scroll
     reveal of division/article/tool cards, hero block entrance.
   - Ola 1.2.2 (assets/ola.min.js, MIT, vendored local): hero stat
     numbers count up with real smoothing.
   Motion (the library) was deliberately NOT vendored here: its
   browser bundle is ~210 KB (~72 KB gzip) for the same job Anime.js
   does in ~131 KB (~46 KB gzip) — duplicate weight on a phone-first
   homepage. Konva was not used: the homepage has no canvas/editor
   surface to put it on (the 3D room is Three.js, the chart is a
   plain canvas chart) — forcing it would add weight for nothing.
   Homepage only: linked from index.html alone; article/division
   pages load none of this and stay exactly as fast as before.
   Safety: html.fs-motion (inline head script) gates the hidden
   initial states and self-removes in 2.5 s unless this file sets
   window.__fsMotionReady. Reduced-motion / data-saver / 2G users
   never get the class and never run any animation below. */
(function () {
  'use strict';
  var rootEl = document.documentElement;
  function bail() { rootEl.classList.remove('fs-motion'); }
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection || {};
  if (reduced || conn.saveData || /2g/.test(conn.effectiveType || '')) { bail(); return; }
  var anime = window.anime;
  if (!anime || typeof anime.animate !== 'function') { bail(); return; }
  window.__fsMotionReady = true;
  var animate = anime.animate;
  var stagger = typeof anime.stagger === 'function' ? anime.stagger : function (n) { return n; };

  /* ---- 1. Showcase entrance: copy lines rise in sequence, the
     brush line draws itself, card slides in, controls pop up. ---- */
  var copyKids = document.querySelectorAll('.showcase-copy > *');
  if (copyKids.length) {
    animate(copyKids, {
      opacity: [0, 1],
      translateY: [46, 0],
      duration: 950,
      delay: stagger(115),
      ease: 'outExpo'
    });
    var brush = document.querySelector('.showcase-copy .brush-line');
    if (brush) animate(brush, { scaleX: [0, 1], duration: 900, delay: 260, ease: 'outExpo' });
    var title = document.querySelector('.showcase-title');
    if (title) animate(title, { scale: [0.9, 1], duration: 1100, delay: 90, ease: 'outBack(1.4)' });
  }
  var card = document.getElementById('showcaseCard');
  if (card) {
    animate(card, {
      opacity: [0, 1],
      translateY: [56, 0],
      duration: 900,
      delay: 480,
      ease: 'outExpo'
    });
  }
  var controls = document.querySelectorAll('.showcase-controls > *');
  if (controls.length) {
    animate(controls, {
      opacity: [0, 1],
      translateY: [26, 0],
      scale: [0.92, 1],
      duration: 700,
      delay: stagger(90, { start: 680 }),
      ease: 'outBack(1.7)'
    });
  }
  /* Scroll hint arrow keeps bobbing so the tour invitation is alive. */
  var arrow = document.querySelector('.scroll-hint .arrow');
  if (arrow) {
    animate(arrow, {
      translateY: [0, 7],
      duration: 620,
      delay: 1400,
      ease: 'inOutSine',
      alternate: true,
      loop: true
    });
  }

  /* ---- 2. Tour card swap: every time hybrid-hero.js paints a new
     stop/zone card, its lines stagger up instead of hard-cutting. ---- */
  if (card && typeof MutationObserver !== 'undefined') {
    var firstPaint = true;
    var cardMo = new MutationObserver(function () {
      if (firstPaint) { firstPaint = false; return; } /* entrance covers it */
      var kids = card.querySelectorAll('.time, h2, li, .cta-row');
      if (kids.length) {
        animate(kids, {
          opacity: [0, 1],
          translateY: [22, 0],
          duration: 560,
          delay: stagger(70),
          ease: 'outExpo'
        });
      }
      animate(card, { scale: [0.975, 1], duration: 560, ease: 'outExpo' });
    });
    cardMo.observe(card, { childList: true });
  }

  /* ---- 3. Zone buttons: the newly active 01-08 button pops. ---- */
  var zoneBtns = document.querySelectorAll('.showcase-zones button');
  if (zoneBtns.length && typeof MutationObserver !== 'undefined') {
    var zoneMo = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.target.classList && m.target.classList.contains('is-active')) {
          animate(m.target, { scale: [1, 1.22, 1], duration: 460, ease: 'outBack(2)' });
        }
      });
    });
    zoneBtns.forEach(function (b) { zoneMo.observe(b, { attributes: true, attributeFilter: ['class'] }); });
  }

  /* ---- 4. Scroll reveal with real travel: division, article and
     tool cards rise 56px with a stagger as each row enters. The
     existing .reveal CSS keeps them hidden until animations.js
     marks them visible; Anime.js owns the movement itself. ---- */
  var cardSeen = [];
  function cardAlready(el) {
    for (var i = 0; i < cardSeen.length; i += 1) if (cardSeen[i] === el) return true;
    return false;
  }
  var cardIO = null;
  if ('IntersectionObserver' in window) {
    cardIO = new IntersectionObserver(function (entries) {
      var batch = [];
      entries.forEach(function (e) {
        if (e.isIntersecting) { batch.push(e.target); cardIO.unobserve(e.target); }
      });
      if (batch.length) {
        animate(batch, {
          opacity: [0, 1],
          translateY: [56, 0],
          scale: [0.965, 1],
          duration: 820,
          delay: stagger(85),
          ease: 'outExpo'
        });
      }
    }, { threshold: 0.12 });
  }
  function watchCards(scope) {
    if (!cardIO) return;
    var els = (scope || document).querySelectorAll('.division-card, .article-card, .tool-card');
    for (var i = 0; i < els.length; i += 1) {
      if (!cardAlready(els[i])) { cardSeen.push(els[i]); cardIO.observe(els[i]); }
    }
  }
  watchCards(document);

  /* ---- 5. Hero block below the showcase: headline, lead, search,
     CTAs and stats stagger up when scrolled into view. ---- */
  var heroKids = document.querySelectorAll('.hero-inner > div:first-child > *');
  if (heroKids.length && 'IntersectionObserver' in window) {
    var heroIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        heroIO.disconnect();
        animate(heroKids, {
          opacity: [0, 1],
          translateY: [42, 0],
          duration: 850,
          delay: stagger(100),
          ease: 'outExpo'
        });
      });
    }, { threshold: 0.18 });
    heroIO.observe(heroKids[0]);
  }

  /* ---- 6. Ola count-up: hero stat numbers (divisions / articles /
     free tools) roll up to the real count when they appear, and
     smooth to the new value if the live merge updates a count. ---- */
  var statsEl = document.getElementById('heroStats');
  var counted = {};
  function countUp() {
    if (!statsEl || typeof window.Ola !== 'function') return;
    var nums = statsEl.querySelectorAll('.hero-stat-num');
    nums.forEach(function (el, idx) {
      var target = parseInt(el.textContent, 10);
      if (isNaN(target)) return;
      var from = counted[idx];
      if (from === target) return;
      counted[idx] = target;
      var start = (typeof from === 'number') ? from : 0;
      if (start === target) return;
      var ola = window.Ola(start, 1300);
      ola.set(target);
      (function tick() {
        var v = ola.value;
        el.textContent = String(Math.round(v));
        if (Math.abs(target - v) > 0.01) requestAnimationFrame(tick);
        else el.textContent = String(target);
      })();
    });
  }
  if (statsEl && 'IntersectionObserver' in window) {
    var statsIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) countUp(); });
    }, { threshold: 0.3 });
    statsIO.observe(statsEl);
    if (typeof MutationObserver !== 'undefined') {
      /* Live merge re-renders the counts: smooth to the new number
         if the stats are on screen, else the IO run will do it. */
      new MutationObserver(function () {
        var r = statsEl.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) countUp();
        else counted = {};
      }).observe(statsEl, { childList: true });
    }
  }

  /* Cards are rendered after the live-articles fetch — keep watching
     for late insertions, same pattern animations.js already uses. */
  if (typeof MutationObserver !== 'undefined' && document.body) {
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        for (var i = 0; i < m.addedNodes.length; i += 1) {
          var n = m.addedNodes[i];
          if (n && n.nodeType === 1 && n.querySelectorAll) watchCards(n);
        }
      });
    }).observe(document.body, { childList: true, subtree: true });
  }
})();
