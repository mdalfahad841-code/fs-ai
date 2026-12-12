/* FS AI hybrid showcase loader (2026-12-12). Small + eager; the heavy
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
    { time: 'Morning · The FS AI studio', title: 'Eight divisions, one small studio', items: [['One Platform. Multiple Possibilities.', 'Free, practical guides across eight divisions. Scroll, and the room folds up from its ink plan and tours you from morning to night.']], cta: ['Explore divisions', '#divisions'] },
    { time: 'Late morning · Divisions 1–2', title: 'Start with the machines', items: [['Automotive', 'Plain-language car care and maintenance checklists you can follow step by step.'], ['AI & Technology', 'What AI tools actually do, explained simply — no hype, just how they help.']], cta: ['Read Automotive', 'pages/division?division=automotive'] },
    { time: 'Afternoon · Divisions 3–4', title: 'Gear and money, made clear', items: [['Gadgets & Electronics', 'Everyday devices explained — what to check, what matters, what to skip.'], ['Finance & Money Education', 'Budgeting and money basics in simple words, for learning — not financial advice.']], cta: ['Read Finance & Money', 'pages/division?division=finance-money'] },
    { time: 'Golden hour · Divisions 5–6', title: 'See the world, use the tools', items: [['Travel & Lifestyle', 'Practical travel and everyday-living guides, written to be used, not skimmed.'], ['Digital Tools & Utilities', 'Free online tools and utilities, explained in short, clear steps.']], cta: ['Use free tools', 'pages/tools'] },
    { time: 'Dusk · Divisions 7–8', title: 'Look after yourself, keep learning', items: [['Health & Wellness', 'General wellness information in simple language — always check with a doctor for personal care.'], ['Education & Learning', 'Study skills and learning guides that break big topics into small, clear parts.']], cta: ['Read Education & Learning', 'pages/division?division=education-learning'] },
    { time: 'Night · The studio rests', title: 'Eight divisions. One platform.', items: [['', 'Every guide on FS AI is free to read. Pick a division and start with the first article — the lamp stays on for you.']], cta: ['Explore divisions', '#divisions'] }
  ];
  var card = document.getElementById('showcaseCard');
  var fill = document.getElementById('showcaseFill');
  var label = document.getElementById('showcaseLabel');
  var current = -1;
  window.__fsaiShowcase = { progress: 0, stop: 0 };

  function render(i) {
    if (i === current || !card) return;
    current = i;
    window.__fsaiShowcase.stop = i;
    var s = stops[i];
    root.setAttribute('data-phase', i >= 5 ? 'night' : i >= 3 ? 'dusk' : 'day');
    card.classList.add('is-swapping');
    setTimeout(function () {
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
    }, current === 0 ? 0 : 160);
    if (fill) fill.style.width = ((i + 1) / stops.length * 100) + '%';
    if (label) label.textContent = (i + 1) + ' / ' + stops.length + ' · ' + s.time.split(' ·')[0];
  }
  function onScroll() {
    var track = root.querySelector('.showcase-track');
    var r = track.getBoundingClientRect();
    var total = Math.max(1, track.offsetHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, -r.top / total));
    window.__fsaiShowcase.progress = p;
    render(Math.min(stops.length - 1, Math.floor(p * stops.length)));
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
  }, { passive: true });
  onScroll();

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
