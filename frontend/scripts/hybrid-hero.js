/* FS AI showcase loader (2026-12-12; neon-room restyle 2026-12-17). Small + eager; the heavy
   Three.js bundle and scene are lazy-loaded after first paint (idle),
   only when they can actually help: no reduced-motion, no data-saver,
   no 2G, WebGL present. Any failure leaves the static premium
   fallback in place — content is never blocked. Zero external
   requests: everything is same-origin. */
(function () {
  'use strict';
  var root = document.getElementById('showcase');
  if (!root) return;
  var stops = [
    { time: 'Room 01 · Live — The FS AI studio', title: 'Eight divisions, one small studio', items: [['One Platform. Multiple Possibilities.', 'Free, practical guides across eight divisions. Scroll, and the room folds up from its ink plan and tours you from morning to night.']], cta: ['Explore divisions', '#divisions'] },
    { time: 'Zones 01–02 · Live', title: 'Start with the machines', items: [['Automotive', 'Plain-language car care and maintenance checklists you can follow step by step.'], ['AI & Technology', 'What AI tools actually do, explained simply — no hype, just how they help.']], cta: ['Read Automotive', 'pages/division?division=automotive'] },
    { time: 'Zones 03–04 · Live', title: 'Gear and money, made clear', items: [['Gadgets & Electronics', 'Everyday devices explained — what to check, what matters, what to skip.'], ['Finance & Money Education', 'Budgeting and money basics in simple words, for learning — not financial advice.']], cta: ['Read Finance & Money', 'pages/division?division=finance-money'] },
    { time: 'Zones 05–06 · Live', title: 'See the world, use the tools', items: [['Travel & Lifestyle', 'Practical travel and everyday-living guides, written to be used, not skimmed.'], ['Digital Tools & Utilities', 'Free online tools and utilities, explained in short, clear steps.']], cta: ['Use free tools', 'pages/tools'] },
    { time: 'Zones 07–08 · Live', title: 'Look after yourself, keep learning', items: [['Health & Wellness', 'General wellness information in simple language — always check with a doctor for personal care.'], ['Education & Learning', 'Study skills and learning guides that break big topics into small, clear parts.']], cta: ['Read Education & Learning', 'pages/division?division=education-learning'] },
    { time: 'Room 01 · Night — The studio rests', title: 'Eight divisions. One platform.', items: [['', 'Every guide on FS AI is free to read. Pick a division and start with the first article — the lamp stays on for you.']], cta: ['Explore divisions', '#divisions'] }
  ];
  /* One card per division zone (zone click / zone buttons). */
  var zones = [
    { time: 'Zone 01 · Live', title: 'Automotive', items: [['Automotive', 'Plain-language car care and maintenance checklists you can follow step by step.']], cta: ['Read Automotive', 'pages/division?division=automotive'] },
    { time: 'Zone 02 · Live', title: 'AI & Technology', items: [['AI & Technology', 'What AI tools actually do, explained simply — no hype, just how they help.']], cta: ['Read AI & Technology', 'pages/division?division=ai-technology'] },
    { time: 'Zone 03 · Live', title: 'Gadgets & Electronics', items: [['Gadgets & Electronics', 'Everyday devices explained — what to check, what matters, what to skip.']], cta: ['Read Gadgets & Electronics', 'pages/division?division=gadgets-electronics'] },
    { time: 'Zone 04 · Live', title: 'Finance & Money Education', items: [['Finance & Money Education', 'Budgeting and money basics in simple words, for learning — not financial advice.']], cta: ['Read Finance & Money', 'pages/division?division=finance-money'] },
    { time: 'Zone 05 · Live', title: 'Travel & Lifestyle', items: [['Travel & Lifestyle', 'Practical travel and everyday-living guides, written to be used, not skimmed.']], cta: ['Read Travel & Lifestyle', 'pages/division?division=travel-lifestyle'] },
    { time: 'Zone 06 · Live', title: 'Digital Tools & Utilities', items: [['Digital Tools & Utilities', 'Free online tools and utilities, explained in short, clear steps.']], cta: ['Use free tools', 'pages/tools'] },
    { time: 'Zone 07 · Live', title: 'Health & Wellness', items: [['Health & Wellness', 'General wellness information in simple language — always check with a doctor for personal care.']], cta: ['Read Health & Wellness', 'pages/division?division=health-wellness'] },
    { time: 'Zone 08 · Live', title: 'Education & Learning', items: [['Education & Learning', 'Study skills and learning guides that break big topics into small, clear parts.']], cta: ['Read Education & Learning', 'pages/division?division=education-learning'] }
  ];
  var card = document.getElementById('showcaseCard');
  var fill = document.getElementById('showcaseFill');
  var label = document.getElementById('showcaseLabel');
  var current = -1;
  var currentZone = -1;
  /* Camera arbitration shared with hybrid-scene.js.
     Priority: user interaction (drag / zone click) > scroll > auto
     tour. lastInteract = last user/scroll input; the scene resumes
     the auto tour after a few idle seconds. */
  window.__fsaiShowcase = {
    progress: 0, stop: 0, mode: 'auto', zone: -1,
    lastInteract: 0, focusAt: 0
  };
  var zoneBtns = root.querySelectorAll('.showcase-zones button');
  function syncZoneBtns() {
    zoneBtns.forEach(function (b, i) {
      b.classList.toggle('is-active', i === currentZone);
      if (i === currentZone) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
  }
  var paintSeq = 0;
  function paintCard(s) {
    var seq = ++paintSeq;
    card.classList.add('is-swapping');
    setTimeout(function () {
      if (seq !== paintSeq) return; /* a newer card already won */
      card.innerHTML = '<p class="time"></p><h2></h2><ul></ul><div class="cta-row"><a class="cta"></a></div>';
      card.querySelector('.time').textContent = s.time;
      card.querySelector('h2').textContent = s.title;
      var ul = card.querySelector('ul');
      s.items.forEach(function (it) {
        var li = document.createElement('li');
        if (it[0]) { var b = document.createElement('b'); b.textContent = it[0]; li.appendChild(b); }
        var sp = document.createElement('span'); sp.textContent = it[1]; li.appendChild(sp);
        ul.appendChild(li);
      });
      var a = card.querySelector('.cta'); a.textContent = s.cta[0]; a.href = s.cta[1];
      card.classList.remove('is-swapping');
    }, 160);
  }

  function render(i) {
    if (!card) return;
    if (i === current && currentZone < 0) return;
    current = i;
    currentZone = -1;
    window.__fsaiShowcase.stop = i;
    window.__fsaiShowcase.zone = -1;
    syncZoneBtns();
    var s = stops[i];
    root.setAttribute('data-phase', i >= 5 ? 'night' : i >= 3 ? 'dusk' : 'day');
    paintCard(s);
    if (fill) fill.style.width = ((i + 1) / stops.length * 100) + '%';
    if (label) label.textContent = (i + 1) + ' / ' + stops.length + ' · ' + s.time.split(' ·')[0];
  }
  /* Zone focus: card shows the division; scene flies the camera. */
  function renderZone(i) {
    if (!card || i < 0 || i >= zones.length) return;
    currentZone = i;
    window.__fsaiShowcase.zone = i;
    window.__fsaiShowcase.mode = 'focus';
    window.__fsaiShowcase.focusAt = performance.now();
    window.__fsaiShowcase.lastInteract = performance.now();
    syncZoneBtns();
    paintCard(zones[i]);
    if (fill) fill.style.width = ((i + 1) / zones.length * 100) + '%';
    if (label) label.textContent = 'Zone 0' + (i + 1) + ' / 08 · ' + zones[i].title;
  }
  window.__fsaiShowcase.setStop = render;
  window.__fsaiShowcase.setZone = renderZone;
  zoneBtns.forEach(function (b) {
    b.addEventListener('click', function () { renderZone(parseInt(b.getAttribute('data-zone'), 10)); });
  });
  var lastProgress = null;
  function onScroll() {
    var track = root.querySelector('.showcase-track');
    var r = track.getBoundingClientRect();
    var total = Math.max(1, track.offsetHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, -r.top / total));
    window.__fsaiShowcase.progress = p;
    /* Real scroll input wins over auto tour and zone focus. The
       first call only records where the page loaded. */
    if (lastProgress !== null && Math.abs(p - lastProgress) > 0.0005) {
      window.__fsaiShowcase.mode = 'scroll';
      window.__fsaiShowcase.lastInteract = performance.now();
      render(Math.min(stops.length - 1, Math.floor(p * stops.length)));
    }
    lastProgress = p;
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
  }, { passive: true });
  onScroll();
  render(Math.min(stops.length - 1, Math.floor(window.__fsaiShowcase.progress * stops.length)));

  var skip = document.getElementById('showcaseSkip');
  if (skip) skip.addEventListener('click', function () {
    var t = document.getElementById('main');
    if (t) t.scrollIntoView({ behavior: 'smooth' });
  });
  var prog = document.getElementById('showcaseProgress');
  if (prog) prog.addEventListener('click', function () {
    var track = root.querySelector('.showcase-track');
    var total = track.offsetHeight - window.innerHeight;
    var next = Math.min(stops.length - 1, current + 1);
    window.scrollTo({ top: track.offsetTop + total * (next / stops.length) + 4, behavior: 'smooth' });
  });

  /* Lazy 3D: after first paint, on idle, only when worthwhile. */
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection || {};
  if (reduced || conn.saveData || /2g/.test(conn.effectiveType || '')) return;
  function webglOK() {
    try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
    catch (e) { return false; }
  }
  if (!webglOK()) return;
  function load(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  function start() {
    load('assets/three.min.js')
      .then(function () { return load('scripts/hybrid-scene.js'); })
      .catch(function () { /* fallback stays — never block content */ });
  }
  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 2500 });
  else window.addEventListener('load', function () { setTimeout(start, 350); });
})();
