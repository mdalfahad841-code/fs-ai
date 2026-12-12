// FS AI — bodyLinks exact-id regression (2026-12-12).
//
// seo.js internal-links used body.includes(`id=${l.id}`) (and
// includes(l.url), whose url ends ?id=N): a link to id=11 falsely
// counted article #1 as linked (durable bug since 2026-11-28, blocked
// #12's gate). bodyLinksToArticle must match the exact id only, in
// relative and absolute link forms, while a whole-token slug link
// still counts.
// Run: node --test tests/seo-bodylinks.test.js
'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { bodyLinksToArticle } = require('../backend/agents/autonomy/seo.js');

const link = (id, slug = `article-${id}`) => ({
  id, slug, url: `https://fs-ai-bd.pages.dev/pages/article?id=${id}`,
});

describe('bodyLinksToArticle exact id matching', () => {
  it('id=11 does NOT count as a link to id=1', () => {
    const body = 'Related reading: [X](https://fs-ai-bd.pages.dev/pages/article?id=11)';
    assert.equal(bodyLinksToArticle(body, link(1)), false);
    assert.equal(bodyLinksToArticle(body, link(11)), true);
  });

  it('id=10 and id=12 do NOT count as id=1 (or id=2)', () => {
    assert.equal(bodyLinksToArticle('[X](/pages/article?id=10)', link(1)), false);
    assert.equal(bodyLinksToArticle('[X](/pages/article?id=12)', link(1)), false);
    assert.equal(bodyLinksToArticle('[X](/pages/article?id=12)', link(2)), false);
    assert.equal(bodyLinksToArticle('[X](/pages/article?id=12)', link(12)), true);
  });

  it('exact id=1 counts, relative and absolute, with trailing params', () => {
    assert.equal(bodyLinksToArticle('[X](/pages/article?id=1)', link(1)), true);
    assert.equal(bodyLinksToArticle('[X](https://fs-ai-bd.pages.dev/pages/article?id=1)', link(1)), true);
    assert.equal(bodyLinksToArticle('[X](/pages/article?id=1&utm=x)', link(1)), true);
    assert.equal(bodyLinksToArticle('[X](/pages/article?ref=a&id=1)', link(1)), true);
  });

  it('a longer id sharing the prefix never bleeds (id=100 vs id=10)', () => {
    assert.equal(bodyLinksToArticle('[X](/pages/article?id=100)', link(10)), false);
    assert.equal(bodyLinksToArticle('[X](/pages/article?id=100)', link(100)), true);
  });

  it('slug link counts as a whole token only', () => {
    assert.equal(bodyLinksToArticle('[X](/ev-charging-at-home)', link(1, 'ev-charging-at-home')), true);
    assert.equal(bodyLinksToArticle('[X](/ev-charging-at-home-guide)', link(1, 'ev-charging-at-home')), false);
  });

  it('empty slug / missing link never counts', () => {
    assert.equal(bodyLinksToArticle('any body', link(1, '')), false);
    assert.equal(bodyLinksToArticle('any body', null), false);
    assert.equal(bodyLinksToArticle('', link(1)), false);
  });
});
