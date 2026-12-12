/* FS AI hybrid pages helper (2026-12-12): per-division accent on
   division + article pages, and the article reading-progress bar.
   Fast and dependency-free; no 3D on these pages. Accents mirror the
   DIVISIONS colours in app.js. */
(function () {
  'use strict';
  var ACCENTS = {
    'automotive': '#2878FF', 'ai-technology': '#19C37D',
    'gadgets-electronics': '#F5A623', 'finance-money': '#12A594',
    'travel-lifestyle': '#E85D3D', 'digital-tools': '#9D6BC4',
    'health-wellness': '#D64570', 'education-learning': '#A9805B'
  };
  var NAMES = {
    'Automotive': 'automotive', 'AI & Technology': 'ai-technology',
    'Gadgets & Electronics': 'gadgets-electronics',
    'Finance & Money': 'finance-money', 'Travel & Lifestyle': 'travel-lifestyle',
    'Digital Tools': 'digital-tools', 'Health & Wellness': 'health-wellness',
    'Education & Learning': 'education-learning'
  };
  function setAccent(id) {
    if (id && ACCENTS[id]) document.documentElement.style.setProperty('--div-accent', ACCENTS[id]);
  }
  var slug = new URLSearchParams(window.location.search).get('division');
  setAccent(slug);
  /* Article page: accent from the rendered division tag once loaded. */
  var body = document.getElementById('articleBody');
  if (body && 'MutationObserver' in window) {
    var mo = new MutationObserver(function () {
      var tag = body.querySelector('.card-tag');
      if (tag) {
        var name = tag.textContent.split('·')[0].trim();
        setAccent(NAMES[name]);
        mo.disconnect();
      }
    });
    mo.observe(body, { childList: true });
  }
  /* Reading progress (article pages only — element exists there). */
  var bar = document.getElementById('readingProgress');
  if (bar) {
    var ticking = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.min(100, window.scrollY / max * 100) : 0) + '%';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }
})();
