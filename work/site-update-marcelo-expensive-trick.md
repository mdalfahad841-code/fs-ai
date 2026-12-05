# Site update — Marcelo Design X "Make your Website look Expensive with this Trick"

**Reel:** https://www.facebook.com/reel/29351925614417376/ (Marcelo Design X, 1.4K reactions)
**Order:** owner, 2026-12-05 13:29 — "notun kore amar site update koro" (fresh site update)
**Scope:** public site + dashboard, local source only. **NO DEPLOY** — awaiting the owner's separate deploy authorization.
**Source:** `~/workspace/fs-ai-source/fs-ai/` (local source only; nothing written to D1, no production writes)

## What the reel showed (directly observed, signed-out viewing only)

Four concepts, each a screen-recorded website demo with a large thin sans-serif title:

1. **Live 3D hero** — minimalist dark navy/black hero for "NOVA" (nav: About, Explore, Projects, Contact), white cloud-like 3D object suspended between glowing concentric orbit rings.
2. **Spatial Browsing** — fashion e-commerce "MERIDIAN": huge bold black headline "WEAR THE EDIT.", three full-body models, right-hand product rail "IN THIS LOOK" (items + prices + TOTAL + "Add Look" button).
3. **Touchable Surface** — luxury real-estate page: large house photo, a line drawing of the house, "From the first line to the front door." / "Search for the perfect home.", price card "$6,450,000", "Est. $47,600/mo", "1,200 m² · 4 beds · 5 baths", "View Home" / "Ask a Specialist" buttons.
4. **Transition as Scroll** — only its title frame was directly seen ("Transition" in light-grey sans-serif + "as Scroll" in italic serif on pale background). A castle-themed scroll-reveal was claimed ONLY by Facebook's on-page AI summary — **not directly verified**.

Design patterns taken from the directly observed segments: very large thin/light sans-serif headings; contrasting italic serif accent for secondary lines; small widely tracked uppercase micro-labels; near-black/dark navy hero with white text; light grey/white sections with black text; ORANGE as the sole warm accent (sparingly); soft blue/grey gradients in the hero; full-screen hero, generous negative space, narrow right-hand rail beside a large editorial image, centred hero objects, small top navigation; rounded-corner image and price cards, soft shadows, pill/black solid buttons, thin outlined buttons, small thumbnails with name + price, total-price summary row; slow smooth cinematic transitions; slowly rotating/glowing hero object with orbit rings; line drawing resolving into a photograph; scroll-driven reveals.

## What was already there (not duplicated)

Marcelo's style already shapes the live hero (deployed 27 Nov 2026): giant sans display type, brand-blue accent line, glow pill CTAs, bento divisions grid, stacked 2-card Latest-guide preview, giant live numbers + spec chips. This update keeps that grammar and adds what the reel adds that is NEW or BETTER: the thin display weight, the orange warm accent, the dark-navy hero base, the orbit/cloud hero object, micro-labels, italic serif secondary lines, the right-hand rail, the plate line draw-in, and the slow cinematic scroll reveal.

## Per-pattern table

| Reel pattern | Where applied | File / location | Notes |
|---|---|---|---|
| Live 3D hero — glowing cloud + orbit rings | Homepage hero, behind the Latest-guide preview column | `frontend/index.html` — `.hero-orbit` SVG (inside `<section class="hero">`, before `.hero-inner`); `frontend/styles/main.css` — `.hero-orbit`, `.orbit-ring`, `.orbit-cloud`, `.orbit-dot`, `.orbit-dot-warm`; `frontend/styles/animations.css` — `@keyframes orbitSlow`, `.orbit-ring-spin` (60s), `.orbit-ring-spin-rev` (90s) | CSS/SVG only — no real 3D, no paid assets. Three concentric rings + blurred cloud blob + two satellite dots (one orange). Hidden on stacked heroes ≤900px (`frontend/styles/responsive.css`). `prefers-reduced-motion` collapses the rotation. |
| Dark navy hero background + soft blue/grey gradients | Homepage hero | `frontend/styles/main.css` — `.hero` background: navy `#0d1526 → #0b1220` + blue radial glow + grey-blue radial glow | Light theme keeps its warm paper hero (`frontend/styles/themes.css` override unchanged). |
| Very large thin/light sans-serif headings | Homepage hero h1 (weight 800 → 200); division titles; article titles; dashboard h1 | `frontend/styles/main.css` — `.hero h1` (weight 200), `#divisionTitle`, `.article-body h1`, `#dashboard h1` (all weight 200, tight tracking) | h1 MARKUP untouched — the frozen wording test still passes. Article h2s stay serif. |
| Orange sole warm accent (sparingly) | Hero accent line ("Do more."); micro-label dots; article rail total value | `frontend/styles/main.css` — `--accent-warm: #ff6b2c`, `--accent-warm-ink: #ff8a4d`; hero h1 gradient stop `#1c5fd6 → #ff6b2c`; `.kicker::before`; `.rail-total strong` | Blue stays the link/button brand colour. Large display text only for the bright orange; small text uses the darker ink (`#b8430a` on paper, `frontend/styles/themes.css`). |
| Tracked uppercase micro-labels | "Latest guide" label; section-head tags (Divisions / Latest articles / Free tools); article rail header ("In this guide") | `frontend/styles/main.css` — `.kicker` (11px, 700, .18em tracking, uppercase, orange square); `frontend/index.html` — kicker `<p>` in 3 section-heads + `hero-preview-label kicker`; `frontend/pages/article.html` — rail kicker (JS-rendered) | Uppercase lives in `main.css` only — `ui-styles.css` bans `text-transform: uppercase` by test, so nothing was added there. |
| Italic serif accent for secondary lines | Homepage section subheads | `frontend/styles/main.css` — `.home .section-head .muted` (Georgia italic, 17px) | The frozen hero lead paragraph was NOT split or re-marked (fixpass2-item6 asserts it byte-identical). |
| Right-hand rail beside large editorial image ("IN THIS LOOK") | Article pages — "IN THIS GUIDE" rail beside the article body | `frontend/pages/article.html` — `.wrap.article-layout` grid + `<aside class="article-rail" id="articleRail">`; rail built by the inline script from the article's own H2s (numbered rows, anchor links `#section-1…`, H2s get stable ids); `frontend/styles/main.css` — `.article-layout`, `.article-rail`, `.rail-list`, `.rail-item`, `.rail-total` | Desktop-only 2-column grid (min-width 901px, sticky rail at top 88px); stacks below the body on phones. Verified by a stub-DOM harness (10/10 checks, `/tmp/site-update-rail-test.js`): rail lists every H2, anchors work, total row reads e.g. "3 sections · Topic 2". |
| Total-price summary row | Article rail total row | `frontend/pages/article.html` (JS) + `frontend/styles/main.css` — `.rail-total` | Honest analogue: "N sections" + per-division "Topic N" (real data). No prices — this is a free article, not a shop; inventing prices would be fake. |
| Rounded cards + soft shadows | Site-wide cards | `frontend/styles/main.css` — `--radius: 14px → 16px`; `--shadow: none → 0 10px 30px -16px rgba(0,0,0,.55)` (dark theme; light theme keeps its own) | Cards already carried the blue glow shadow; the neutral soft shadow is added alongside it. |
| Pill / black solid buttons | Homepage hero secondary CTA ("Use free tools") | `frontend/styles/main.css` — `.hero-ctas .btn-outline` (dark-navy solid pill, light hairline border on dark hero); `frontend/styles/themes.css` — light-theme keeps the dark fill on paper | Primary CTA stays brand blue. No fake commerce button was added to the rail (see above). |
| Line drawing resolving into a photograph | Division illustration plates (the site's hand-drawn SVG line art) | `frontend/styles/main.css` — `.div-plate-art … { stroke-dasharray: 320; animation: plateDraw 1.4s … }`; `frontend/styles/animations.css` — `@keyframes plateDraw` | The plates ARE the site's line drawings, so they draw in when a card is inserted. Fill-only dots (`stroke="none"`) are unaffected. |
| Scroll-driven reveals (Transition as Scroll) | Homepage sections + division title + article title | `frontend/styles/animations.css` — `.reveal-cine` (0.9s, translateY 20px) + grid stagger; `frontend/scripts/animations.js` — `refreshReveal` now also observes `.reveal-cine` (separate `querySelectorAll` call — the A1.1 sandbox answers only the exact `.reveal` selector); `frontend/index.html` — 5 sections + `noscript` fallback (`.reveal-cine` forced visible with JS off); `frontend/pages/division.html` — title; `frontend/pages/article.html` — h1 | Generic scroll reveals only. **No castle imagery** — the castle detail was unverified (Facebook AI summary only). The existing `.reveal` rules are byte-untouched (test asserts translateY(8px) + .4s). |
| Dashboard | Shared tokens flow through (radius, shadows, thin h1, kickers where rendered) | `frontend/styles/main.css` — `#dashboard h1` thin display; all token changes above | No dashboard markup or JS behaviour changed; Command Center link stays hidden from the public site (unchanged). |

## What was NOT applied, and why

| Pattern | Reason |
|---|---|
| Castle-themed scroll-reveal imagery (concept 4) | UNVERIFIED — claimed only by Facebook's on-page AI summary, never directly seen. Scroll reveals were implemented generically instead. |
| Real 3D hero object | Not buildable with free code-only means on this static site (no 3D runtime, no paid assets). The glowing cloud + orbit rings are the CSS/SVG equivalent. |
| Per-article line drawing resolving into the article photo (concept 3, literal) | No per-article line art exists; drawing 40 hand-made line versions of the article illustrations would need an image pipeline. The plate draw-in applies the same motion to the line art that does exist (division plates). |
| "Add Look" / price commerce elements | No prices exist on a free article site; inventing prices or a buy button would be fake. The rail total row is the honest analogue (real section/topic counts). |
| Division-page right-hand rail | The division page already lists its articles in the grid below the banner; a rail would duplicate that list. The rail was applied where it fits (article pages). |

## Files changed (local source only)

| File | Change |
|---|---|
| `frontend/styles/main.css` | +100/−6 lines: tokens (`--accent-warm`, `--accent-warm-ink`, `--navy`, `--navy-2`, `--radius` 16px, `--shadow` soft), navy hero + thin h1 + orange accent line, `.hero-orbit` styles, `.kicker`, serif subheads, black-pill hero CTA, thin page titles, `.article-layout` + rail, plate draw-in rule |
| `frontend/styles/animations.css` | +24/−0: `orbitSlow`, `.orbit-ring-spin` / `-rev`, `.reveal-cine` + stagger, `plateDraw`; `.reveal` untouched; reduced-motion covers `.reveal-cine` |
| `frontend/styles/themes.css` | +12/−0: light-theme overrides for orbit strokes/cloud/dot, rail total ink `#b8430a`, black-pill CTA on paper |
| `frontend/styles/responsive.css` | +4/−0: `.hero-orbit` hidden ≤900px |
| `frontend/index.html` | +38/−10: orbit SVG in hero, `reveal-cine` on 5 sections, kickers in 3 section-heads + preview label, noscript fallback for `.reveal-cine` |
| `frontend/pages/article.html` | +38/−2: `.article-layout` wrapper + `<aside class="article-rail">`, rail builder in inline script, h1 `reveal-cine` class |
| `frontend/pages/division.html` | +1/−1: title gets `reveal-cine` |
| `frontend/scripts/animations.js` | +8/−1: `refreshReveal` also observes `.reveal-cine` |

Pre-change backups of all 8 files: `/tmp/site-update-backup/` (ephemeral; not part of the deliverable).

## Preserved (verified, not broken)

- Hero h1 wording byte-identical: `Explore more.<br>Know more.<br>Do more.` (fixpass2-item6 + A1.6).
- Per-division topic numbers (`divisionTopicNo`, render-time, published-only) — untouched in `app.js`.
- Six series arcs, "Part X of Y" + "Next guide" link (`renderSeriesNav`) — untouched; series-nav container/order assertions pass.
- Pinterest claim meta `p:domain_verify` `8809cf58fdce34590cf8a76611cf5e1c` in homepage head — present in served HTML.
- GA4 `G-JVSCJT2DHJ` — present on every page (unchanged).
- Footer bottom line exactly `© 2026 FS AI — Fahad Somrat. All content is free to read.` — unchanged in `app.js` `renderFooter`.
- Command Center link hidden from public site — unchanged.
- All published articles' content unchanged (no article body, title, date or excerpt touched); protected articles #28/#29/#30/#34 untouched.
- Pre-paint theme snippet identical across all 9 pages; newsletter "pending confirmation" copy unchanged; no new fonts, no new dependencies, no hotlinked assets.

## Verification (local only)

- **Full test suite: 1856/1856 pass, 0 fail** (`node --test "tests/*.test.js"`, ~189 s). Baseline before changes (relevant subset, 10 files): 184/184; after changes (same subset + 6 more files): 329/329, then the full suite 1856/1856.
- One failure caught and fixed during the work: my first `animations.css` comment literally contained the banned test string for the old looping glow — reworded; no banned strings remain in any edited file.
- **Syntax:** `node --check` clean for `animations.js` and `app.js`; brace balance equal in all 4 edited stylesheets (201/201, 28/28, 17/17, 44/44).
- **Local render:** served `frontend/` on `http://127.0.0.1:8471` (python http.server, stopped afterwards) — `/`, `/index.html`, `/pages/article.html`, `/pages/division.html`, `/pages/dashboard.html`, `/pages/tools.html`, `/pages/about.html` and all 5 stylesheets + 3 scripts returned 200. Served HTML contains the new orbit/kicker/reveal/rail markup and the Pinterest meta + GA4; served CSS contains the orange/navy tokens.
- **Rail functional check:** stub-DOM harness ran the article page's inline script for a 3-section fixture article — 10/10 checks pass (rail lists all 3 sections with anchors `#section-1…3`, H2s get ids, total row "3 sections · Topic 2", h1 carries `reveal-cine`, hero figure intact).
- **Not verified in a real browser:** this environment has no live-browser rendering here — the visual result (orbit placement, thin type, rail layout) was verified by code + tests + served markup, not by a screenshot. The deploy preview (Cloudflare Pages preview / owner's phone) is the visual check.

## What the deploy would do

When the owner authorizes the deploy (separate explicit authorization naming the deploy — NOT given here), the normal FS AI deploy flow applies: regenerate the zip from this local source and push via the one-time GitHub workflow (flatten `fs-ai/` before content checks, squash with the `mdalfahad841-code` git identity copied verbatim from the last green run). The deploy would publish: the navy hero + orbit, thin display type, orange accent, kickers, serif subheads, the article rail, plate draw-in, and cinematic reveals — to the public site and the dashboard (shared CSS). No D1 migration, no Worker change, no config change is part of this update.

## Notes / honest limits

- This report file itself lives at `work/site-update-marcelo-expensive-trick.md` in the repo root (working file, not shipped — Pages serves `frontend/` only).
- The orbit is decorative CSS/SVG, not a 3D render; on a phone it is hidden (stacked hero).
- The light theme keeps the warm paper hero (the dark navy hero is the dark theme); the orbit switches to dark strokes on paper.
- If the owner wants the castle scroll-reveal after all, that needs a directly verified reference — it was not built from the AI summary alone.
