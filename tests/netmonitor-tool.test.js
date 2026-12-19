// FS AI — NetMonitor in Tools (owner order 2026-12-18): the owner's
// free network tool is listed first in TOOLS as an external entry,
// findable by netmonitor/network/speed, linking out honestly.
'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function loadApp() {
  const doc = {
    addEventListener() {},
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
    localStorage: { getItem() { return null; }, setItem() {} },
    console,
  };
  sandbox.window.document = doc;
  vm.createContext(sandbox);
  vm.runInContext(read('frontend/scripts/app.js'), sandbox);
  return sandbox.window.FSAI;
}

describe('NetMonitor tool entry', () => {
  it('is first in TOOLS, external, Digital category, honest copy', () => {
    const FSAI = loadApp();
    assert.equal(FSAI.TOOLS.length, 21);
    const nm = FSAI.TOOLS[0];
    assert.equal(nm.id, 'netmonitor');
    assert.equal(nm.name, 'FS AI NetMonitor');
    assert.equal(nm.category, 'Digital');
    assert.equal(nm.external, 'https://fs-ai-netmonitor.pages.dev');
    assert.ok(/free/i.test(nm.description));
    assert.ok(!/pro\b|premium|users/i.test(nm.description), 'no fake claims');
  });

  it('tools search finds it by netmonitor, network and speed', () => {
    const FSAI = loadApp();
    for (const q of ['netmonitor', 'network', 'speed']) {
      const hits = FSAI.filterTools(FSAI.TOOLS, { query: q });
      assert.ok(hits.some((t) => t.id === 'netmonitor'), q);
    }
  });

  it('directory, homepage grid and header search link out to NetMonitor', () => {
    const tools = read('frontend/scripts/tools.js');
    const search = read('frontend/scripts/search.js');
    const app = read('frontend/scripts/app.js');
    assert.ok(tools.includes('Launch NetMonitor'), 'tools.js external card');
    assert.ok(tools.includes('!!t.external'), 'directory keeps external tools');
    assert.ok(search.includes('t.external'), 'header search external href');
    assert.ok(app.includes('Launch NetMonitor'), 'renderTools external card');
  });

  it('tool count copy is synced to 21', () => {
    assert.ok(read('frontend/pages/dashboard.html').includes('21 tools'));
    assert.ok(!read('frontend/pages/dashboard.html').includes('20 tools'));
  });
});
