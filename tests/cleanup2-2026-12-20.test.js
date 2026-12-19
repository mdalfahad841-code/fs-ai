const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const read = p => fs.readFileSync(p, 'utf8');
test('footer copy cleaned', () => {
  const app = read('frontend/scripts/app.js');
  assert.ok(!app.includes('Zero-cost platform: no paid services'));
  assert.ok(app.includes('© 2026 FS AI (Fahad Somrat AI) — Free &amp; Privacy-First Web Tools'));
});
test('currency caption concise + honest', () => {
  const html = read('frontend/index.html');
  assert.ok(html.includes('Enter your custom exchange rate to calculate conversions offline.'));
  assert.ok(!html.includes('never invents live rates'));
});
test('netmonitor badge matches live version + launch button', () => {
  const app = read('frontend/scripts/app.js');
  assert.ok(app.includes("badge: 'LIVE • v1.0.0'"));
  assert.ok(app.includes('Launch NetMonitor ↗'));
  assert.ok(read('frontend/pages/division.html').includes('LIVE'));
});
test('newsletter disclaimer absent from homepage, section hidden', () => {
  const html = read('frontend/index.html');
  assert.ok(!html.includes('pending confirmation'));
  assert.ok(html.includes('coming soon'));
});
