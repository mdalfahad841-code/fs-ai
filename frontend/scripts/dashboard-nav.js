/* FS AI P-D (2026-12-18): dashboard sidebar navigation + status
   toast. Presentation only — it never calls the API, never touches
   the login gate, and never changes a section's data. The 10 nav
   areas are the design-pack mockup 06 sections; each one filters
   the EXISTING dashboard sections (data-dash-group in
   dashboard.html / autonomy.js). "Show all sections" restores the
   old single-scroll view. The toast mirrors the existing
   aria-live status lines so success/error results are visible
   wherever the owner is scrolled; the status text itself, written
   by dashboard.js / autonomy.js from real API answers, is the
   source of truth and is not modified. */
(function () {
  'use strict';

  var VIEWS = ['overview', 'content', 'agents', 'research', 'seo',
    'analytics', 'social', 'automation', 'health', 'security', 'all'];

  function setView(view) {
    if (VIEWS.indexOf(view) === -1) view = 'overview';
    document.body.setAttribute('data-dash-view', view);
    var buttons = document.querySelectorAll('[data-dash-nav]');
    for (var i = 0; i < buttons.length; i++) {
      var active = buttons[i].getAttribute('data-dash-nav') === view;
      buttons[i].classList.toggle('is-active', active);
      if (active) buttons[i].setAttribute('aria-current', 'page');
      else buttons[i].removeAttribute('aria-current');
    }
    var sidebar = document.getElementById('dashSidebar');
    var toggle = document.getElementById('dashNavToggle');
    if (sidebar) sidebar.classList.remove('is-open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  function initNav() {
    var nav = document.getElementById('dashNav');
    if (nav) {
      nav.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('[data-dash-nav]') : null;
        if (btn) setView(btn.getAttribute('data-dash-nav'));
      });
    }
    var toggle = document.getElementById('dashNavToggle');
    var sidebar = document.getElementById('dashSidebar');
    if (toggle && sidebar) {
      toggle.addEventListener('click', function () {
        var open = sidebar.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    setView(document.body.getAttribute('data-dash-view') || 'overview');
  }

  /* Toast: observe the dashboard's aria-live status lines. Only
     terminal-looking messages are mirrored (loading/checking noise
     is skipped); colour follows the wording the API handlers
     already produce. */
  var SKIP = /^(loading|checking|waiting|sign in required)/i;
  var ERROR = /(could not|failed|error|blocked|refused|unavailable|not connected|409|401|403|422|423)/i;
  var SUCCESS = /(done|deleted|published|unpublished|updated|created|saved|completed|generated|unsubscribed|enabled|disabled|added|converted|is now|verified|success)/i;
  var toastTimer = null;
  var lastToast = '';

  function showToast(text) {
    var toast = document.getElementById('dashToast');
    if (!toast || !text || text === lastToast) return;
    lastToast = text;
    toast.textContent = text;
    toast.className = 'dash-toast is-shown' +
      (ERROR.test(text) ? ' is-error' : (SUCCESS.test(text) ? ' is-success' : ''));
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-shown');
      lastToast = '';
    }, 6000);
  }

  function initToast() {
    var content = document.getElementById('dashboardContent');
    if (!content || !window.MutationObserver) return;
    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var node = mutations[i].target;
        var el = node.nodeType === 1 ? node : node.parentElement;
        if (!el || !el.getAttribute || el.getAttribute('aria-live') !== 'polite') continue;
        var text = (el.textContent || '').trim();
        if (text.length < 4 || text.length > 220 || SKIP.test(text)) continue;
        if (!ERROR.test(text) && !SUCCESS.test(text)) continue;
        showToast(text);
      }
    });
    observer.observe(content, { childList: true, characterData: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initNav(); initToast(); });
  } else {
    initNav();
    initToast();
  }
})();
