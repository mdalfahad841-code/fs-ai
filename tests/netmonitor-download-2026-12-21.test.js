const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const crypto = require('node:crypto');
const read = p => fs.readFileSync(p, 'utf8');

test('netmonitor permanent download page honest + versioned', () => {
  const html = read('frontend/download/netmonitor.html');
  assert.ok(html.includes('Version 4.0.0'));
  assert.ok(html.includes('href="netmonitor.apk"'));
  assert.ok(html.includes('permanent download link'));
  assert.ok(html.includes('real-phone testing is still pending'));
  assert.ok(html.includes('https://fs-ai-netmonitor.pages.dev'));
});

test('netmonitor apk file matches release metadata hash', () => {
  const meta = JSON.parse(read('frontend/download/release-netmonitor.json'));
  const apk = fs.readFileSync('frontend/download/netmonitor.apk');
  assert.strictEqual(meta.packageName, 'com.fsai.netmonitor');
  assert.strictEqual(meta.versionName, '4.0.0');
  assert.strictEqual(apk.length, meta.sizeBytes);
  assert.strictEqual(crypto.createHash('sha256').update(apk).digest('hex'), meta.sha256);
  assert.ok(read('frontend/download/netmonitor.html').includes(meta.sha256));
});

test('netmonitor badge v1.2.0 + APK button on all cards', () => {
  const app = read('frontend/scripts/app.js');
  assert.ok(app.includes("badge: 'LIVE • v1.2.0'"));
  assert.ok(app.includes("download: '/download/netmonitor'"));
  assert.ok(app.includes('Download Android APK'));
  const tools = read('frontend/scripts/tools.js');
  assert.strictEqual(tools.split('Download Android APK').length - 1, 2);
  const div = read('frontend/pages/division.html');
  assert.ok(div.includes('v1.2.0'));
  assert.ok(div.includes('/download/netmonitor'));
  assert.ok(!app.includes('LIVE • v1.0.0'));
  assert.ok(!div.includes('v1.0.0'));
});
