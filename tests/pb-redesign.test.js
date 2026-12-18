// FS AI — Phase P-B redesign (2026-12-18): design system + homepage.
// Tokens/light-first, header category nav + search, compact 3D below
// the hero, featured/latest/more sections, saved articles, bottom nav.
'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function loadSite(storage) {
  const els = {};
  const el = () => ({
    innerHTML: '', textContent: '', value: '', _attrs: {},
    getAttribute(k) { return this._attrs[k] || null; },
    setAttribute(k, v) { this._attrs[k] = String(v); },
    removeAttribute(k) { delete this._attrs[k]; },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    addEventListener() {},
    scrollIntoView() {},
  });
  const listeners = {};
  const doc = {
    addEventListener(t, fn) { (listeners[t] = listeners[t] || []).push(fn); },
    getElementById(id) { if (!els[id]) els[id] = el(); return els[id]; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement() { return el(); },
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
  vm.runInContext(read('frontend/scripts/search.js'), sandbox);
  return { FSAI: sandbox.window.FSAI, els, fire: () => (listeners.DOMContentLoaded || []).forEach((fn) => fn()) };
}

describe('P-B design tokens + light-first', () => {
  it('pack tokens present; no external font fetch', () => {
    const main = read('frontend/styles/main.css');
    const themes = read('frontend/styles/themes.css');
    for (const token of ['#101d35', '#17243a', '#2678df', '#1264c5', '#f8fafc', 'Inter']) {
      assert.ok(main.includes(token), 'main.css token ' + token);
    }
    for (const token of ['#f4f7fb', '#ffffff', '#e5eaf1']) {
      assert.ok(themes.includes(token), 'themes.css token ' + token);
    }
    assert.ok(!/fonts\.googleapis|@import/.test(main + themes), 'no external font dependency');
    assert.ok(main.includes('--radius: 16px'));
  });

  it('homepage order: hero, showcase, featured, divisions, latest, more, saved, tools, why', () => {
    const index = read('frontend/index.html');
    const order = ['<h1>Explore more.', 'id="showcase"', 'id="featured"', 'id="divisions"',
      'id="articleGrid"', 'id="moreGrid"', 'id="saved"', 'id="toolGridHome"', 'Why FS AI'];
    const idx = order.map((s) => index.indexOf(s));
    idx.forEach((v, i) => assert.ok(v !== -1, order[i] + ' present'));
    assert.deepEqual(idx, idx.slice().sort((a, b) => a - b), 'sections in P-B order');
    assert.equal((index.match(/One Platform\. Multiple Possibilities\./g) || []).length >= 1, true);
    assert.ok(!index.includes('Knowledge that moves'), 'mockup headline must not replace owner wording');
  });
});

describe('P-B header, search, bottom nav, saved', () => {
  it('header has 8 category links, search, theme toggle, hamburger', () => {
    const { FSAI } = loadSite(null);
    const header = FSAI.renderHeader('Home');
    for (const d of FSAI.DIVISIONS) {
      assert.ok(header.includes('division?division=' + d.id), d.id + ' category link');
    }
    assert.ok(header.includes('id="headerSearchInput"'));
    assert.ok(header.includes('id="themeToggle"') && header.includes('id="navToggle"'));
  });

  it('grouped search covers articles, categories and tools', () => {
    const { FSAI } = loadSite(null);
    const groups = FSAI.searchAll('budget');
    assert.ok(groups.articles.length >= 1, 'article hits');
    assert.ok(groups.tools.some((t) => t.id === 'monthly-budget'), 'tool hits');
    const cats = FSAI.searchAll('automotive');
    assert.ok(cats.divisions.some((d) => d.id === 'automotive'), 'category hits');
    const none = FSAI.searchAll('zzzznope');
    assert.equal(none.articles.length + none.divisions.length + none.tools.length, 0);
  });

  it('saved articles persist in localStorage and render with remove (toggle)', () => {
    const store = {};
    const storage = {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
    };
    const { FSAI } = loadSite(storage);
    assert.equal(FSAI.toggleSaved(2), true);
    assert.deepEqual(JSON.parse(store['fsai-saved']), [2]);
    assert.equal(FSAI.isSaved(2), true);
    const card = FSAI.articleCard(FSAI.ARTICLES.find((a) => a.id === 2));
    assert.ok(card.includes('data-save-id="2"') && card.includes('aria-pressed="true"'));
    assert.ok(card.includes('min read'), 'reading time on card');
    const root = { innerHTML: '', querySelectorAll() { return []; } };
    FSAI.renderSaved(root);
    assert.ok(root.innerHTML.includes('Car Maintenance Checklist'));
    assert.equal(FSAI.toggleSaved(2), false, 'toggle removes');
    FSAI.renderSaved(root);
    assert.ok(root.innerHTML.includes('No saved guides yet'));
  });

  it('footer carries the mobile bottom nav with Saved', () => {
    const { FSAI } = loadSite(null);
    const footer = FSAI.renderFooter();
    assert.ok(footer.includes('class="bottom-nav"'));
    for (const label of ['Home', 'Categories', 'Tools', 'Saved']) {
      assert.ok(footer.includes('<span>' + label + '</span>'), label);
    }
    assert.ok(footer.includes('#saved'));
  });

  it('homepage sections render featured 3 / latest 6 / more 6 without overlap', async () => {
    const { FSAI, els, fire } = loadSite(null);
    fire();
    await FSAI.liveReady;
    await new Promise((r) => setImmediate(r));
    const count = (html) => (html.match(/article-card/g) || []).length;
    assert.equal(count(els.featuredGrid.innerHTML), 3);
    assert.equal(count(els.articleGrid.innerHTML), 6);
    assert.equal(count(els.moreGrid.innerHTML), 6);
    const ids = (html) => [...html.matchAll(/article\?id=(\d+)/g)].map((m) => m[1]);
    const latest = new Set(ids(els.articleGrid.innerHTML));
    for (const id of ids(els.moreGrid.innerHTML)) assert.ok(!latest.has(id), 'more excludes latest');
  });
});
