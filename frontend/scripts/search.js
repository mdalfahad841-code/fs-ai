/* FS AI — search over articles, divisions (categories) and tools.
   P-B (2026-12-18): the homepage hero search and the header search
   (every page) share this file. Results are grouped Articles /
   Categories / Tools using searchArticles/searchDivisions/searchTools.
   Empty, loading and error states are explicit; the header dropdown
   is keyboard accessible (arrows + Enter + Esc). */
(function () {
  'use strict';
  /* Bangla mode: same search UI, Bangla labels/results (app.js BN). */
  function BN() { return !!(window.FSAI && window.FSAI.BN); }
  function searchArticles(query) {
    var q = String(query || '').trim().toLowerCase();
    if (!q) return window.FSAI.ARTICLES.slice();
    var words = q.split(/\s+/);
    var pool = BN() && window.FSAI.bnArticles ? window.FSAI.bnArticles().concat(window.FSAI.ARTICLES) : window.FSAI.ARTICLES;
    return pool.filter(function (a) {
      var hay = (a.title + ' ' + a.excerpt + ' ' + a.division + ' ' + a.category).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    });
  }
  function searchDivisions(query) {
    var q = String(query || '').trim().toLowerCase();
    if (!q) return window.FSAI.DIVISIONS.slice();
    return window.FSAI.DIVISIONS.filter(function (d) {
      return (d.name + ' ' + d.tagline + ' ' + d.description).toLowerCase().indexOf(q) !== -1;
    });
  }
  function searchTools(query) {
    var q = String(query || '').trim().toLowerCase();
    if (!q) return window.FSAI.TOOLS.slice();
    return window.FSAI.TOOLS.filter(function (t) {
      return (t.name + ' ' + t.description + ' ' + t.category + ' ' + (t.keywords || '')).toLowerCase().indexOf(q) !== -1;
    });
  }
  window.FSAI.searchArticles = searchArticles;
  window.FSAI.searchDivisions = searchDivisions;
  window.FSAI.searchTools = searchTools;

  /* Grouped search: capped per group so the dropdown stays scannable.
     The hero results section shows the same groups, wider caps. */
  function searchAll(query, caps) {
    caps = caps || {};
    return {
      articles: searchArticles(query).slice(0, caps.articles || 5),
      divisions: searchDivisions(query).slice(0, caps.divisions || 4),
      tools: searchTools(query).slice(0, caps.tools || 4),
      totalArticles: searchArticles(query).length
    };
  }
  window.FSAI.searchAll = searchAll;

  function inPages() { return window.location.pathname.indexOf('/pages/') !== -1; }
  function fixLinks(root) {
    if (!inPages() || !root || !root.querySelectorAll) return;
    root.querySelectorAll('a[href^="pages/"]').forEach(function (a) {
      a.setAttribute('href', a.getAttribute('href').replace(/^pages\//, ''));
    });
  }

  /* A1.5/A1.6a: the hint under the hero search box derives from the
     merged list at runtime — never hard-coded copy. */
  function searchHint() {
    return BN() ? 'লিখে খুঁজুন — ' + window.FSAI.bnNum(window.FSAI.bnArticles().length) + 'টি বাংলা আর্টিকেলসহ সব গাইড।' : 'Type to search all ' + window.FSAI.ARTICLES.length + ' articles.';
  }
  function refreshSearchHint() {
    var input = document.getElementById('siteSearch');
    var count = document.getElementById('searchCount');
    if (!count) return;
    if (input && input.value && input.value.trim()) return;
    count.textContent = searchHint();
  }
  window.FSAI.refreshSearchHint = refreshSearchHint;
  window.FSAI.searchHint = searchHint;

  function groupedHtml(groups, q) {
    var F = window.FSAI;
    var html = '';
    if (groups.articles.length) {
      html += '<p class="search-group-title">' + (BN() ? 'আর্টিকেল' : 'Articles') + '</p>' + groups.articles.map(function (a) {
        return BN()
          ? '<a class="search-result" role="option" href="' + (a.bn ? '/bn/article?id=' + a.id : '/pages/article?id=' + a.id) + '"><strong>' + F.esc(a.title) + '</strong><span>' + F.esc(a.division) + (a.category ? ' · ' + F.esc(a.category) : '') + '</span></a>'
          : '<a class="search-result" role="option" href="pages/article?id=' + a.id + '"><strong>' +
          F.esc(a.title) + '</strong><span>' + F.esc(a.division) + (a.category ? ' · ' + F.esc(a.category) : '') + '</span></a>';
      }).join('');
    }
    if (groups.divisions.length) {
      html += '<p class="search-group-title">' + (BN() ? 'বিভাগগুলো' : 'Categories') + '</p>' + groups.divisions.map(function (d) {
        var bd = BN() ? F.bnDivision(d) : d;
        return '<a class="search-result" role="option" href="' + (BN() ? '/pages/division?division=' + d.id : 'pages/division?division=' + d.id) + '"><strong>' +
          F.esc(bd.name) + '</strong><span>' + F.esc(bd.tagline) + '</span></a>';
      }).join('');
    }
    if (groups.tools.length) {
      html += '<p class="search-group-title">' + (BN() ? 'টুলস' : 'Tools') + '</p>' + groups.tools.map(function (t) {
        var bt = BN() ? F.bnTool(t) : t;
        return '<a class="search-result" role="option" href="' + (t.external || (BN() ? '/pages/tools?tool=' + t.id : 'pages/tools?tool=' + t.id)) + '"' + (t.external ? ' target="_blank" rel="noopener"' : '') + '><strong>' +
          F.esc(bt.name) + '</strong><span>' + F.esc(bt.category) + ' · ' + F.esc(bt.description) + '</span></a>';
      }).join('');
    }
    if (!html) {
      html = BN() ? '<p class="search-state">"' + F.esc(q) + '" দিয়ে কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন, যেমন গাড়ি, বাজেট বা ব্যাটারি।</p>'
        : '<p class="search-state">No matches for "' + F.esc(q) + '". Try a category such as Automotive, or a word like budget, EV or workout.</p>';
    }
    return html;
  }

  /* ---------- Header search dropdown (delegated: header renders late) ---------- */
  var activeIndex = -1;
  function headerEls() {
    return {
      wrap: document.getElementById('headerSearch'),
      input: document.getElementById('headerSearchInput'),
      box: document.getElementById('headerSearchResults'),
      toggle: document.getElementById('headerSearchToggle')
    };
  }
  function closeHeaderSearch() {
    var els = headerEls();
    if (els.box) els.box.hidden = true;
    if (els.input) { els.input.setAttribute('aria-expanded', 'false'); els.input.removeAttribute('aria-activedescendant'); }
    if (els.wrap) els.wrap.classList.remove('open');
    if (els.toggle) els.toggle.setAttribute('aria-expanded', 'false');
    activeIndex = -1;
  }
  function renderHeaderSearch() {
    var els = headerEls();
    if (!els.input || !els.box) return;
    var q = els.input.value.trim();
    els.box.hidden = false;
    els.input.setAttribute('aria-expanded', 'true');
    activeIndex = -1;
    if (!q) {
      els.box.innerHTML = '<p class="search-state">' + (BN() ? 'লিখে গাইড, বিভাগ আর টুলস খুঁজুন।' : 'Type to search guides, categories and tools.') + '</p>';
      return;
    }
    els.box.innerHTML = '<p class="search-state" role="status">' + (BN() ? 'খুঁজছি…' : 'Searching…') + '</p>';
    /* Local data is instant; the tick lets the loading state paint and
       keeps typing responsive. A failure shows the error state. */
    setTimeout(function () {
      try {
        if (els.input.value.trim() !== q) return;
        els.box.innerHTML = groupedHtml(searchAll(q), q);
        fixLinks(els.box);
        els.box.querySelectorAll('.search-result').forEach(function (a, i) { a.id = 'headerSearchOption' + i; });
      } catch (e) {
        els.box.innerHTML = '<p class="search-state" role="alert">' + (BN() ? 'এখন খোঁজা যাচ্ছে না। নিচের বিভাগগুলো দেখুন।' : 'Search is unavailable right now. Browse the categories below instead.') + '</p>';
      }
    }, 30);
  }
  function moveActive(delta) {
    var els = headerEls();
    if (!els.box || els.box.hidden) { renderHeaderSearch(); return; }
    var items = els.box.querySelectorAll('.search-result');
    if (!items.length) return;
    activeIndex = (activeIndex + delta + items.length) % items.length;
    items.forEach(function (a, i) { a.classList.toggle('is-active', i === activeIndex); });
    if (els.input && items[activeIndex].id) els.input.setAttribute('aria-activedescendant', items[activeIndex].id);
    if (items[activeIndex].scrollIntoView) items[activeIndex].scrollIntoView({ block: 'nearest' });
  }

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'headerSearchInput') renderHeaderSearch();
    });
    document.addEventListener('focusin', function (e) {
      if (e.target && e.target.id === 'headerSearchInput' && e.target.value.trim()) renderHeaderSearch();
    });
    document.addEventListener('keydown', function (e) {
      if (!e.target || e.target.id !== 'headerSearchInput') return;
      if (e.key === 'ArrowDown') { e.preventDefault(); moveActive(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); moveActive(-1); }
      else if (e.key === 'Escape') { closeHeaderSearch(); e.target.blur(); }
      else if (e.key === 'Enter') {
        var els = headerEls();
        var items = els.box ? els.box.querySelectorAll('.search-result') : [];
        var pick = items[activeIndex] || items[0];
        if (pick) { e.preventDefault(); window.location.href = pick.getAttribute('href'); }
        /* No pick: let the form submit to the homepage ?q= search. */
      }
    });
    document.addEventListener('click', function (e) {
      var target = (e && e.target) || null;
      if (!target || typeof target.closest !== 'function') return;
      var els = headerEls();
      if (target.closest('#headerSearchToggle')) {
        var open = els.wrap && els.wrap.classList.toggle('open');
        if (els.toggle) els.toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open && els.input) { els.input.focus(); renderHeaderSearch(); }
        else closeHeaderSearch();
        return;
      }
      if (els.wrap && !els.wrap.contains(target)) closeHeaderSearch();
    });
  }

  /* ---------- Homepage hero search ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var input = document.getElementById('siteSearch');
    var results = document.getElementById('searchResults');
    var count = document.getElementById('searchCount');
    if (!input || !results) return;
    function run() {
      var q = input.value;
      if (!q.trim()) {
        if (count) count.textContent = searchHint();
        results.innerHTML = '';
        return;
      }
      try {
        var groups = searchAll(q, { articles: 12, divisions: 8, tools: 8 });
        var total = groups.articles.length + groups.divisions.length + groups.tools.length;
        if (count) count.textContent = BN() ? '"' + q.trim() + '" দিয়ে ' + window.FSAI.bnNum(groups.totalArticles) + 'টি আর্টিকেল পাওয়া গেছে' : groups.totalArticles + ' article result' + (groups.totalArticles === 1 ? '' : 's') + ' for "' + q.trim() + '"';
        results.innerHTML = '<div class="card search-results-card"><h2>' + (BN() ? 'খোঁজার ফল' : 'Search results') + '</h2>' +
          (total ? groupedHtml(groups, q.trim())
                 : (BN() ? '<p class="search-state">"' + window.FSAI.esc(q.trim()) + '" দিয়ে কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।</p>' : '<p class="search-state">No matches for "' + window.FSAI.esc(q.trim()) + '". Try a category such as Automotive, or a word like budget, EV or workout.</p>')) +
          '</div>';
        fixLinks(results);
      } catch (e) {
        if (count) count.textContent = BN() ? 'এখন খোঁজা যাচ্ছে না।' : 'Search is unavailable right now.';
        results.innerHTML = '<p class="search-state" role="alert">' + (BN() ? 'এখন খোঁজা যাচ্ছে না। নিচের বিভাগগুলো দেখুন।' : 'Search is unavailable right now. Browse the categories below instead.') + '</p>';
      }
    }
    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); run(); results.scrollIntoView({ behavior: 'smooth' }); }
      if (e.key === 'Escape') { input.value = ''; run(); }
    });
    run();
    var params = new URLSearchParams(window.location.search);
    var preset = params.get('q');
    if (preset) {
      var liveReady = (window.FSAI && window.FSAI.liveReady) || Promise.resolve();
      liveReady.then(function () { input.value = preset; run(); });
    }
  });
})();
