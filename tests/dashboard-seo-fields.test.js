// FS AI — dashboard article Edit form SEO fields (2026-12-12).
// Root-cause fix: staged SEO title/description could not be applied
// because the Edit form had no SEO fields, although the admin PUT
// handler already accepts and persists seo_title/seo_description.
'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const HTML = fs.readFileSync(path.join(ROOT, 'frontend', 'pages', 'dashboard.html'), 'utf8');
const JS = fs.readFileSync(path.join(ROOT, 'frontend', 'scripts', 'dashboard.js'), 'utf8');
const ADMIN = fs.readFileSync(path.join(ROOT, 'backend', 'routes', 'admin-articles.js'), 'utf8');

describe('dashboard Edit form has SEO fields', () => {
  it('has labelled SEO title input and SEO description textarea inside articleForm', () => {
    const form = HTML.slice(HTML.indexOf('id="articleForm"'), HTML.indexOf('id="articleFormStatus"'));
    assert.ok(form.includes('<label for="articleSeoTitle">SEO title</label>'));
    assert.ok(form.includes('id="articleSeoTitle" type="text" maxlength="200"'));
    assert.ok(form.includes('<label for="articleSeoDescription">SEO description</label>'));
    assert.ok(form.includes('id="articleSeoDescription" rows="2" maxlength="300"'));
  });

  it('shows character counts with SEO-gate guidance, not hard blocks', () => {
    assert.ok(HTML.includes('id="articleSeoTitleCount"'));
    assert.ok(HTML.includes('aim for 30–60'));
    assert.ok(HTML.includes('id="articleSeoDescriptionCount"'));
    assert.ok(HTML.includes('aim for 120–160'));
    assert.ok(!/id="articleSeoTitle"[^>]*minlength/.test(HTML));
    assert.ok(!/id="articleSeoDescription"[^>]*minlength/.test(HTML));
  });

  it('prefills from article data and updates counts on edit/input', () => {
    assert.ok(JS.includes("set('articleSeoTitle', a.seo_title)"));
    assert.ok(JS.includes("set('articleSeoDescription', a.seo_description)"));
    assert.ok(JS.includes('function updateSeoCounts()'));
    assert.ok(JS.includes("addEventListener('input', updateSeoCounts)"));
  });

  it('saves through the existing save path payload', () => {
    assert.ok(JS.includes("seo_title: el('articleSeoTitle')"));
    assert.ok(JS.includes("seo_description: el('articleSeoDescription')"));
    assert.ok(JS.includes("method: 'PUT'"));
  });
});

describe('admin PUT handler persists SEO fields', () => {
  it('validates and sanitises seo_title/seo_description', () => {
    assert.ok(ADMIN.includes('seo_title must be under 200 characters'));
    assert.ok(ADMIN.includes('seo_description must be under 300 characters'));
    assert.ok(ADMIN.includes('sanitiseText(body.seo_title, 200)'));
    assert.ok(ADMIN.includes('sanitiseText(body.seo_description, 300)'));
  });

  it('writes both columns in the article UPDATE', () => {
    assert.ok(ADMIN.includes('seo_title = ?, seo_description = ?'));
    assert.ok(ADMIN.includes('next.seo_title, next.seo_description'));
  });
});
