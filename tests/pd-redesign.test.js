// FS AI — Phase P-D redesign (2026-12-18): dashboard UX + performance.
// Mockup-06 sidebar (10 areas) filtering the EXISTING sections, no
// fake KPI values, login gate + API contracts untouched, confirm
// dialogs on important actions (Emergency Stop deliberately exempt —
// documented live breakage), hybrid.css trimmed off article/division,
// defer + lazy/decoding image hints.
'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const size = (rel) => fs.statSync(path.join(ROOT, rel)).size;

describe('P-D dashboard sidebar (mockup 06)', () => {
  const html = read('frontend/pages/dashboard.html');
  const css = read('frontend/styles/dashboard.css');
  const nav = read('frontend/scripts/dashboard-nav.js');

  it('10 navy sidebar areas + show-all, inside the gated content', () => {
    const gated = html.slice(html.indexOf('id="dashboardContent"'));
    for (const label of ['Overview', 'Content Management', 'AI Agents',
      'Research &amp; Fact-check', 'SEO Management', 'Analytics',
      'Social Media', 'Automation', 'System Health', 'Security &amp; Settings']) {
      assert.ok(gated.includes('>' + label + '</button>'), 'nav: ' + label);
    }
    assert.ok(gated.includes('data-dash-nav="all"'), 'show-all escape');
    assert.ok(gated.includes('Owner Command Center'));
    assert.ok(css.includes('#101d35'), 'navy sidebar token');
    assert.ok(html.includes('../styles/dashboard.css'));
    assert.ok(html.includes('../scripts/dashboard-nav.js'));
  });

  it('every existing section is mapped to at least one area', () => {
    const sections = [...html.matchAll(/data-section="([^"]+)" data-dash-group="([^"]+)"/g)];
    assert.equal(sections.length, 15, 'control center + 14 sections mapped');
    for (const [, slug, group] of sections) assert.ok(group.trim(), slug);
    // Autonomy (runtime section) maps to research/automation too.
    const autonomy = read('frontend/scripts/autonomy.js');
    assert.ok(autonomy.includes("sec.setAttribute('data-dash-group', 'research automation agents seo')"));
    // Filtering CSS covers all 10 views.
    for (const v of ['overview', 'content', 'agents', 'research', 'seo',
      'analytics', 'social', 'automation', 'health', 'security']) {
      assert.ok(css.includes('body[data-dash-view="' + v + '"]'), 'view css: ' + v);
    }
  });

  it('mobile collapsible nav + toast, presentation only', () => {
    assert.ok(html.includes('id="dashNavToggle"') && html.includes('aria-expanded="false"'));
    assert.ok(css.includes('@media (max-width:900px)') && css.includes('.dash-sidebar.is-open'));
    assert.ok(html.includes('id="dashToast"'));
    assert.ok(nav.includes('MutationObserver') && nav.includes('aria-live'));
    assert.ok(!/fetch\(|XMLHttpRequest/.test(nav), 'nav script makes no API calls');
  });

  it('login flow + gate unchanged, no fake KPI placeholders, no emails', () => {
    assert.ok(html.includes('<h2>Owner sign in</h2>'));
    assert.ok(html.includes('placeholder="you@example.com"'));
    assert.ok(!html.includes('@gmail.com'));
    const openTag = html.match(/<div id="dashboardContent"[^>]*>/)[0];
    assert.ok(openTag.includes('hidden') && /display\s*:\s*none/.test(openTag));
    assert.ok(html.indexOf('Owner sign in') < html.indexOf('id="dashboardContent"'));
    // Mockup placeholder numbers / approval queue must not ship.
    for (const fake of ['Pending approvals', 'Approval queue', 'RSS sources</', '>693<', '>24<']) {
      assert.ok(!html.includes(fake), 'no fake: ' + fake);
    }
    assert.ok(html.includes('Data unavailable'), 'honest empty states stay');
  });
});

describe('P-D confirmation dialogs', () => {
  const dash = read('frontend/scripts/dashboard.js');
  const autonomy = read('frontend/scripts/autonomy.js');
  it('publish/unpublish/agent/division/subscriber confirm first', () => {
    for (const needle of ['Publish article #', 'Unpublish article #',
      'Disable agent ', 'Deactivate this division?', 'Unsubscribe this subscriber?',
      'Delete article #', 'Delete this division?']) {
      assert.ok(dash.includes(needle), needle);
    }
    assert.ok((dash.match(/window\.confirm/g) || []).length >= 7);
  });
  it('bulk autonomy controls confirm; Emergency Stop stays one-tap', () => {
    for (const needle of ['Start ALL agents?', 'Pause ALL agents?',
      'Run the full daily workflow now?', 'Run the weekly workflow now?',
      'Save these publishing rules?', 'Cancel task ']) {
      assert.ok(autonomy.includes(needle), needle);
    }
    assert.ok(dash.includes('No confirmation dialog here, deliberately'));
    assert.ok(autonomy.includes('No confirmation dialog here, deliberately'));
  });
});

describe('P-D per-page CSS trim + performance', () => {
  it('hybrid.css is homepage-only; article/division use the small slice', () => {
    assert.ok(read('frontend/index.html').includes('styles/hybrid.css'));
    for (const p of ['frontend/pages/article.html', 'frontend/pages/division.html']) {
      const html = read(p);
      assert.ok(html.includes('../styles/hybrid-pages.css'), p);
      assert.ok(!html.includes('../styles/hybrid.css'), p);
    }
    const slice = read('frontend/styles/hybrid-pages.css');
    for (const sel of ['.reading-progress', '.article-full', '.article-hero-img',
      '#divisionBanner', '#divisionArticles .article-card', '#relatedGrid .article-card']) {
      assert.ok(slice.includes(sel), 'slice keeps ' + sel);
    }
    assert.ok(!slice.includes('data:font'), 'no Kaushan font payload on article/division');
    assert.ok(size('frontend/styles/hybrid-pages.css') < size('frontend/styles/hybrid.css') / 8,
      'slice is a fraction of hybrid.css');
  });

  it('non-critical JS deferred, critical order kept', () => {
    const home = read('frontend/index.html');
    for (const s of ['charts', 'animations', 'tools', 'newsletter', 'hybrid-hero']) {
      assert.ok(home.includes('<script defer src="scripts/' + s + '.js">'), 'home defer ' + s);
    }
    assert.ok(home.includes('<script src="scripts/app.js">'), 'app stays blocking');
    const tools = read('frontend/pages/tools.html');
    assert.ok(tools.includes('<script defer src="../scripts/tools.js">'));
    const dash = read('frontend/pages/dashboard.html');
    assert.ok(dash.includes('<script defer src="../scripts/charts.js">'));
    assert.ok(dash.includes('<script src="../scripts/dashboard.js">'), 'dashboard logic blocking');
    assert.ok(dash.includes('<script src="../scripts/authentication.js">'), 'auth blocking');
  });

  it('below-fold images lazy + async decode; article hero prioritised', () => {
    assert.ok(read('frontend/scripts/app.js').includes('loading="lazy" decoding="async"'));
    const article = read('frontend/pages/article.html');
    assert.ok(article.includes('fetchpriority="high" decoding="async"'), 'hero image');
    assert.ok(article.includes('loading="lazy" decoding="async"'), 'related cards');
    const division = read('frontend/pages/division.html');
    assert.equal((division.match(/loading="lazy" decoding="async"/g) || []).length, 2);
  });
});
