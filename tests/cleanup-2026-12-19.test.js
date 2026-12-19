// Cleanup 2026-12-19 (owner objective Part 1): skeletons, latest CTA,
// 3D IntersectionObserver gate, NetMonitor in Digital Tools division.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
describe('cleanup 2026-12-19', () => {
  it('skeleton loaders on home + division, SEO anchors kept', () => {
    for (const p of ['frontend/index.html', 'frontend/pages/division.html']) {
      const html = read(p);
      assert.ok(html.includes('skeleton-card'), p);
      assert.ok(html.includes('<p class="muted grid-loading">Loading articles…</p>'), p + ' SEO anchor');
    }
    assert.match(read('frontend/styles/main.css'), /\.skeleton-card\{/);
  });
  it('latest limited to 6 with View all CTA derived from count', () => {
    assert.ok(read('frontend/index.html').includes('id="viewAllArticles"'));
    const app = read('frontend/scripts/app.js');
    assert.ok(app.includes('sorted.slice(0, 6)'));
    assert.match(app, /View all ' \+ ARTICLES\.length \+ ' articles/);
  });
  it('3D loads only near viewport (IntersectionObserver gate)', () => {
    const hero = read('frontend/scripts/hybrid-hero.js');
    assert.match(hero, /IntersectionObserver/);
    assert.match(hero, /rootMargin: '400px 0px'/);
    assert.match(hero, /prefers-reduced-motion/);
  });
  it('NetMonitor featured in Digital Tools division + honest description', () => {
    const div = read('frontend/pages/division.html');
    assert.ok(div.includes('netmonitorDivisionCard'));
    assert.ok(div.includes('https://fs-ai-netmonitor.pages.dev'));
    assert.doesNotMatch(div, /global ping|AI diagnostics/);
  });
  it('newsletter disclaimer gone from homepage, section hidden', () => {
    const index = read('frontend/index.html');
    assert.match(index, /id="newsletterSection" hidden/);
    assert.doesNotMatch(index, /pending confirmation/);
  });
});
