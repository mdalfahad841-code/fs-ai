/**
 * Old-host redirect middleware (site link migration, 2026-12-11).
 * fs-ai-5w5.pages.dev must 301 to fs-ai-bd.pages.dev preserving path
 * and query, so previously published links keep working. Every other
 * host passes through.
 */
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

describe('old-host redirect middleware', () => {
  it('redirects old-host homepage to new host', async () => {
    const { redirectTargetFor } = await import('../functions/_middleware.js');
    assert.equal(
      redirectTargetFor('https://fs-ai-5w5.pages.dev/'),
      'https://fs-ai-bd.pages.dev/'
    );
  });

  it('preserves path and query (published article links)', async () => {
    const { redirectTargetFor } = await import('../functions/_middleware.js');
    assert.equal(
      redirectTargetFor('https://fs-ai-5w5.pages.dev/pages/article?id=2'),
      'https://fs-ai-bd.pages.dev/pages/article?id=2'
    );
    assert.equal(
      redirectTargetFor('https://fs-ai-5w5.pages.dev/pages/division?division=automotive'),
      'https://fs-ai-bd.pages.dev/pages/division?division=automotive'
    );
  });

  it('does not redirect the new host, previews, or localhost', async () => {
    const { redirectTargetFor } = await import('../functions/_middleware.js');
    assert.equal(redirectTargetFor('https://fs-ai-bd.pages.dev/'), null);
    assert.equal(redirectTargetFor('https://abc123.fs-ai-5w5.pages.dev/'), null);
    assert.equal(redirectTargetFor('http://localhost:8787/'), null);
    assert.equal(redirectTargetFor('not a url'), null);
  });

  it('onRequest returns 301 for old host and passes through otherwise', async () => {
    const { onRequest } = await import('../functions/_middleware.js');
    const res = await onRequest({
      request: { url: 'https://fs-ai-5w5.pages.dev/pages/tools?tool=x' },
      next: async () => new Response('next'),
    });
    assert.equal(res.status, 301);
    assert.equal(res.headers.get('location'), 'https://fs-ai-bd.pages.dev/pages/tools?tool=x');

    const pass = await onRequest({
      request: { url: 'https://fs-ai-bd.pages.dev/' },
      next: async () => new Response('next'),
    });
    assert.equal(pass.status, 200);
    assert.equal(await pass.text(), 'next');
  });
});
