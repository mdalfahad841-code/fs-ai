// Hybrid upgrade 2026-12-12: 3D showcase hero + fast premium article.
// Guards: hero wording byte-identical (A1.6), lazy local-only 3D,
// fallback + skip, no 3D on article/division, footer line.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const F = path.join(__dirname, '..', 'frontend');
const read = (p) => fs.readFileSync(path.join(F, p), 'utf8');

describe('hybrid showcase', () => {
  const index = read('index.html');
  it('hero wording unchanged', () => {
    assert.ok(index.includes('<h1>Explore more.<br>Know more.<br>Do more.</h1>'));
    assert.ok(index.includes('One Platform. Multiple Possibilities. Eight divisions, free articles and free tools — cars, AI, gadgets, money, travel, health and learning, all in one place.'));
  });
  it('showcase compact below the hero with fallback, skip and tagline (P-B)', () => {
    assert.ok(index.indexOf('<h1>Explore more.') < index.indexOf('id="showcase"'), 'search hero first');
    assert.ok(index.indexOf('id="showcase"') < index.indexOf('id="featured"'), 'showcase before featured');
    assert.ok(index.includes('showcase-plan') && index.includes('Skip intro'));
    assert.ok(index.includes('One Platform. Multiple Possibilities.'));
    const homeCss = read('styles/home.css');
    assert.ok(homeCss.includes('.showcase-track { height: auto; }'), 'no 340vh track');
  });
  it('three.js is lazy + local, never in initial HTML scripts', () => {
    assert.ok(!index.includes('three.min.js'));
    const loader = read('scripts/hybrid-hero.js');
    assert.ok(loader.includes("load('assets/three.min.js')"));
    assert.ok(loader.includes('requestIdleCallback'));
    assert.ok(loader.includes('prefers-reduced-motion'));
    assert.ok(!/https?:\/\//.test(loader.replace(/\/\/[^\n]*/g, '')));
    assert.ok(fs.existsSync(path.join(F, 'assets/three.min.js')));
    assert.ok(read('styles/hybrid.css').includes('data:font/woff2;base64,'));
  });
  it('article/division: hybrid layer, progress, no 3D', () => {
    for (const p of ['pages/article.html', 'pages/division.html']) {
      const html = read(p);
      // P-D: article/division load the small hybrid-pages.css slice;
      // full hybrid.css (font + showcase) is homepage-only.
      assert.ok(html.includes('../styles/hybrid-pages.css'), p);
      assert.ok(!html.includes('../styles/hybrid.css'), p);
      assert.ok(!html.includes('three.min.js') && !html.includes('showcaseScene'), p);
    }
    assert.ok(read('pages/article.html').includes('id="readingProgress"'));
  });
  it('footer carries the product line', () => {
    assert.ok(read('scripts/app.js').includes('© 2026 FS AI (Fahad Somrat AI) — Free &amp; Privacy-First Web Tools'));
  });
});
