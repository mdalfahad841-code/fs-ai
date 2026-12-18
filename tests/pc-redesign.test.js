// FS AI — Phase P-C redesign (2026-12-18): article + division + tools.
// Article: breadcrumb, reading time, text-size control (persisted),
// copy-link/share, save, prev/next, print CSS. Division: featured
// (newest, no invented popularity), search, category filters, sort,
// related divisions. Tools: search + category filter over all 20
// real tools, privacy strip. SEO anchors/URLs/schema untouched.
'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function loadApp(storage) {
  const listeners = {};
  const doc = {
    addEventListener(t, fn) { (listeners[t] = listeners[t] || []).push(fn); },
    getElementById() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement() { return { setAttribute() {}, appendChild() {} }; },
    documentElement: { getAttribute() { return null; } },
    head: { appendChild() {} },
  };
  const sandbox = {
    window: { location: { pathname: '/', search: '' } },
    document: doc,
    console,
    URLSearchParams,
    setTimeout(fn) { return { fn }; },
    clearTimeout() {},
    AbortController: class { constructor() { this.signal = {}; } abort() {} },
    fetch: async () => { throw new Error('offline'); },
  };
  if (storage) sandbox.localStorage = storage;
  sandbox.window.window = sandbox.window;
  vm.createContext(sandbox);
  vm.runInContext(read('frontend/scripts/app.js'), sandbox);
  return sandbox.window.FSAI;
}

describe('P-C article helpers', () => {
  it('prev/next follows division topic order, ends are null', () => {
    const FSAI = loadApp(null);
    const auto = FSAI.articlesByDivision('Automotive')
      .slice().sort((a, b) => (a.date !== b.date ? (a.date < b.date ? -1 : 1) : a.id - b.id));
    assert.ok(auto.length > 2);
    const first = FSAI.prevNextArticle(auto[0]);
    assert.equal(first.prev, null);
    assert.equal(first.next.id, auto[1].id);
    const mid = FSAI.prevNextArticle(auto[1]);
    assert.equal(mid.prev.id, auto[0].id);
    assert.equal(mid.next.id, auto[2].id);
    const last = FSAI.prevNextArticle(auto[auto.length - 1]);
    assert.equal(last.next, null);
    assert.equal(last.prev.id, auto[auto.length - 2].id);
    assert.deepEqual({ ...FSAI.prevNextArticle(null) }, { prev: null, next: null });
  });

  it('reading time and save button are real (P-B mechanism)', () => {
    const store = {};
    const storage = {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
    };
    const FSAI = loadApp(storage);
    const a = FSAI.ARTICLES.find((x) => x.id === 2);
    assert.match(FSAI.readingTime(a), /^\d+ min read$/);
    const btn = FSAI.saveButton(a);
    assert.ok(btn.includes('data-save-id="2"') && btn.includes('aria-pressed="false"'));
    FSAI.toggleSaved(2);
    assert.ok(FSAI.saveButton(a).includes('aria-pressed="true"'));
  });

  it('article page carries breadcrumb, toolbar, prev/next, print CSS', () => {
    const html = read('frontend/pages/article.html');
    const css = read('frontend/styles/main.css');
    for (const needle of ['class="breadcrumb"', 'aria-label="Breadcrumb"', 'By FS AI Editorial',
      'data-font-size-btn="small"', 'data-font-size-btn="xlarge"', 'fsai-font-size',
      'id="copyLinkBtn"', 'id="shareBtn"', 'navigator.share', 'navigator.clipboard',
      'id="prevNextNav"', 'prevNextArticle', 'rel="prev"', 'rel="next"',
      'id="readingProgress"', 'id="articleRail"', 'On this page',
      '<h2>Related guides</h2>', 'renderSeriesNav']) {
      assert.ok(html.includes(needle), 'article.html: ' + needle);
    }
    assert.ok(css.includes('@media print'), 'print stylesheet');
    assert.ok(css.includes('[data-font-size="xlarge"]'), 'text-size steps');
    // SEO anchors preserved: loading paragraph + generic head.
    assert.ok(html.includes('<p class="muted">Loading article…</p>'));
    assert.ok(!html.includes('rel="canonical"'), 'no shared static canonical');
  });
});

describe('P-C division helpers + page', () => {
  it('filter/search/sort over a division list, input unmutated', () => {
    const FSAI = loadApp(null);
    const list = FSAI.articlesByDivision('Automotive');
    const before = list.map((a) => a.id).join(',');
    const newest = FSAI.filterDivisionArticles(list, {});
    assert.equal(newest.length, list.length);
    for (let i = 1; i < newest.length; i++) {
      assert.ok(newest[i - 1].date >= newest[i].date, 'newest first');
    }
    const oldest = FSAI.filterDivisionArticles(list, { sort: 'oldest' });
    assert.equal(oldest[0].id, newest[newest.length - 1].id);
    const byTitle = FSAI.filterDivisionArticles(list, { sort: 'title' });
    const titles = byTitle.map((a) => a.title);
    assert.deepEqual(titles, titles.slice().sort((x, y) => x.localeCompare(y)));
    const cats = FSAI.divisionCategories(list);
    assert.ok(cats.length > 1);
    const oneCat = FSAI.filterDivisionArticles(list, { category: cats[0] });
    assert.ok(oneCat.length >= 1 && oneCat.every((a) => a.category === cats[0]));
    const searched = FSAI.filterDivisionArticles(list, { query: 'charging' });
    assert.ok(searched.some((a) => a.id === 1));
    assert.equal(FSAI.filterDivisionArticles(list, { query: 'zzzznope' }).length, 0);
    assert.equal(list.map((a) => a.id).join(','), before, 'input order unmutated');
  });

  it('division page: featured/latest/controls/related, no fake popular', () => {
    const html = read('frontend/pages/division.html');
    for (const needle of ['id="divisionBreadcrumb"', 'id="divisionKicker"',
      'id="divisionSearch"', 'id="divisionSort"', 'Sort: Latest', 'Sort: Oldest',
      'id="divisionCategories"', 'id="divisionFeatured"', 'Featured in ',
      "'Latest guides'", 'id="divisionRelated"', 'More divisions',
      'id="divisionResultsCount"', '<p class="muted grid-loading">Loading articles…</p>']) {
      assert.ok(html.includes(needle), 'division.html: ' + needle);
    }
    assert.ok(!/popular/i.test(html), 'no invented popularity');
  });
});

describe('P-C tools directory', () => {
  it('search + category filter scale to all 21 real tools', () => {
    const FSAI = loadApp(null);
    assert.equal(FSAI.TOOLS.length, 21);
    assert.equal(FSAI.filterTools(FSAI.TOOLS, {}).length, 21);
    const cats = FSAI.toolCategories(FSAI.TOOLS);
    assert.ok(cats.includes('Finance') && cats.includes('Automotive'));
    const finance = FSAI.filterTools(FSAI.TOOLS, { category: 'Finance' });
    assert.ok(finance.length >= 1 && finance.every((t) => t.category === 'Finance'));
    const fuel = FSAI.filterTools(FSAI.TOOLS, { query: 'fuel' });
    assert.ok(fuel.some((t) => t.id === 'fuel-cost'));
    assert.equal(FSAI.filterTools(FSAI.TOOLS, { query: 'zzzznope' }).length, 0);
    // Every listed tool has a description for its card.
    assert.ok(FSAI.TOOLS.every((t) => t.description && t.category && t.name));
  });

  it('tools page: directory, privacy strip, workspace, SEO anchors', () => {
    const html = read('frontend/pages/tools.html');
    const js = read('frontend/scripts/tools.js');
    for (const needle of ['Free tools. Clear answers.', 'id="toolSearch"', 'Find a tool…',
      'id="toolCategory"', 'All tools', 'id="toolDirectory"', 'privacy-strip',
      'Privacy-first by design', 'No account required', 'id="toolWorkspace"',
      'id="toolList"', 'id="toolForm"', '<p id="toolDescription"></p>',
      'rel="canonical" href="https://fs-ai-bd.pages.dev/pages/tools"']) {
      assert.ok(html.includes(needle), 'tools.html: ' + needle);
    }
    for (const needle of ['toolDirectory', 'data-open-tool', 'Open tool →', 'filterTools']) {
      assert.ok(js.includes(needle), 'tools.js: ' + needle);
    }
    // P-A currency selector untouched.
    assert.ok(js.includes("fsai-currency") && js.includes('currentCurrency = \'BDT\''));
  });
});
