// FS AI — Phase P-A redesign (2026-12-18): security + quick wins.
// 1. No owner/YouTube Gmail address ships in any public frontend file.
// 2. Homepage newsletter section is hidden while NEWSLETTER_ENABLED=false.
// 3. Money tools default to BDT, offer BDT/USD/EUR/GBP, persist choice.
// 4. Muted text meets WCAG AA (4.5:1) on its backgrounds, both themes.
'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function frontendFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...frontendFiles(full));
    else if (/\.(html|js|css|txt|xml|json)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe('P-A 1: dashboard/public HTML email exposure', () => {
  it('no Gmail address remains in any public frontend file', () => {
    const offenders = frontendFiles(path.join(ROOT, 'frontend'))
      .filter((f) => fs.readFileSync(f, 'utf8').includes('@gmail.com'))
      .map((f) => path.relative(ROOT, f));
    assert.deepEqual(offenders, []);
  });

  it('dashboard login uses a generic placeholder and keeps the login flow fields', () => {
    const html = read('frontend/pages/dashboard.html');
    assert.ok(html.includes('placeholder="you@example.com"'));
    assert.ok(html.includes('id="demoEmail"') && html.includes('id="demoPassword"'));
    assert.ok(!/saved password/i.test(html), 'stale saved-password note removed');
  });
});

describe('P-A 2: newsletter hidden while disabled', () => {
  it('homepage section ships hidden; flag still defaults OFF; enabling unhides', () => {
    const index = read('frontend/index.html');
    assert.match(index, /id="newsletterSection" hidden/);
    const js = read('frontend/scripts/newsletter.js');
    assert.ok(js.includes('var NEWSLETTER_ENABLED = false'));
    assert.ok(js.includes("getElementById('newsletterSection')"), 'enable path restores the section');
    assert.ok(js.includes('section.hidden = false'));
  });
});

function loadTools(storage) {
  const sandbox = {
    window: {
      FSAI: { esc: (s) => String(s == null ? '' : s), TOOLS: [] },
      location: { search: '' },
      history: { replaceState: () => {} },
      localStorage: storage,
    },
    document: {
      addEventListener: () => {},
      getElementById: () => null,
      createElement: () => ({ setAttribute: () => {}, appendChild: () => {} }),
      querySelector: () => null,
    },
    console,
    URLSearchParams,
  };
  sandbox.window.window = sandbox.window;
  vm.createContext(sandbox);
  vm.runInContext(read('frontend/scripts/tools.js'), sandbox);
  return sandbox.window.FSAI;
}

describe('P-A 3: currency selector on money tools', () => {
  it('defaults to BDT and all six money tools show the taka symbol', () => {
    const FSAI = loadTools(undefined);
    assert.equal(FSAI.getCurrency(), 'BDT');
    assert.deepEqual(Object.keys(FSAI.CURRENCIES).sort(), ['BDT', 'EUR', 'GBP', 'USD']);
    assert.equal(FSAI.MONEY_TOOLS.length, 6);
    const samples = {
      'fuel-cost': { distance: 100, consumption: 8, price: 120 },
      'monthly-budget': { income: 1000 },
      savings: { monthly: 100, rate: 5, years: 5 },
      'loan-payment': { amount: 10000, rate: 8, years: 5 },
      'travel-budget': { daily: 50, days: 5, transport: 200 },
      'trip-cost': { fuel: 60, tolls: 10, food: 20, days: 3, stay: 40, nights: 2 },
    };
    for (const id of FSAI.MONEY_TOOLS) {
      const def = FSAI.TOOL_DEFS.find((d) => d.id === id);
      const joined = def.calc(samples[id]).lines.join(' ');
      assert.ok(joined.includes('৳'), id + ' must default to BDT: ' + joined);
      const usd = def.calc({ ...samples[id], currency: 'USD' }).lines.join(' ');
      assert.ok(usd.includes('$'), id + ' must respect USD: ' + usd);
      const eur = def.calc({ ...samples[id], currency: 'EUR' }).lines.join(' ');
      assert.ok(eur.includes('€'), id + ' must respect EUR: ' + eur);
      const gbp = def.calc({ ...samples[id], currency: 'GBP' }).lines.join(' ');
      assert.ok(gbp.includes('£'), id + ' must respect GBP: ' + gbp);
    }
  });

  it('persists the choice in localStorage and restores it on load', () => {
    const store = {};
    const storage = {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
    };
    const first = loadTools(storage);
    first.setCurrency('EUR');
    assert.equal(store['fsai-currency'], 'EUR');
    const second = loadTools(storage);
    assert.equal(second.getCurrency(), 'EUR');
    assert.equal(second.setCurrency('XXX'), 'EUR', 'unknown code is ignored');
  });

  it('currency converter defaults BDT -> USD and still states manual rate only', () => {
    const FSAI = loadTools(undefined);
    const def = FSAI.TOOL_DEFS.find((d) => d.id === 'currency-converter');
    assert.equal(def.inputs.find((i) => i.id === 'from').def, 'BDT');
    assert.equal(def.inputs.find((i) => i.id === 'to').def, 'USD');
    const r = def.calc({ amount: 100, rate: 0.01, from: 'BDT', to: 'USD' });
    assert.match(r.note, /never invents or fetches a live rate/);
  });
});

function luminance(hex) {
  const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
function cssVar(css, name) {
  const m = new RegExp(name + ':\\s*(#[0-9a-fA-F]{6})').exec(css);
  assert.ok(m, name + ' must be a hex colour');
  return m[1];
}

describe('P-A 4: muted text contrast (WCAG AA, normal text)', () => {
  it('dark theme muted >= 4.5:1 on bg, surface and surface-2', () => {
    const css = read('frontend/styles/main.css');
    const muted = cssVar(css, '--muted');
    for (const bg of ['--bg', '--surface', '--surface-2']) {
      const ratio = contrast(muted, cssVar(css, bg));
      assert.ok(ratio >= 4.5, `dark muted ${muted} on ${bg} = ${ratio.toFixed(2)}:1`);
    }
  });

  it('light theme muted >= 4.5:1 on bg, surface and surface-2', () => {
    const css = read('frontend/styles/themes.css');
    for (const name of ['--text-muted', '--muted']) {
      const muted = cssVar(css, name);
      for (const bg of ['--bg', '--surface', '--surface-2']) {
        const ratio = contrast(muted, cssVar(css, bg));
        assert.ok(ratio >= 4.5, `light ${name} ${muted} on ${bg} = ${ratio.toFixed(2)}:1`);
      }
    }
  });
});
