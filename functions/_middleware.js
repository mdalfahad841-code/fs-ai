/**
 * FS AI — old-host redirect (site link migration, 2026-12-11).
 *
 * The site moved from fs-ai-5w5.pages.dev to fs-ai-bd.pages.dev (owner
 * decision 2026-12-11). Both Pages projects deploy from this same repo,
 * so this middleware runs on both hosts: requests to the OLD host get a
 * 301 to the same path + query on the NEW host, so every previously
 * published link (YouTube comments/descriptions, Pinterest pins, social
 * profiles) keeps working and lands on the new link. Requests to any
 * other host (new host, preview deployments, localhost) pass through
 * untouched via context.next().
 *
 * WHY NOT _redirects: a host-based rule in frontend/_redirects
 * (https://fs-ai-5w5.pages.dev/* https://fs-ai-bd.pages.dev/:splat 301)
 * was deployed first and proven live NOT to fire on the pages.dev
 * subdomain (old host kept serving 200 with the new canonical). Only a
 * Function can see the request hostname, hence this middleware.
 * frontend/_routes.json therefore includes /* so the middleware runs
 * for every path; the three SEO page Functions still match their own
 * routes underneath it.
 *
 * The old Pages project must stay alive for this redirect to work; it
 * costs nothing on the free tier.
 */

export const OLD_HOST = 'fs-ai-5w5.pages.dev';
export const NEW_ORIGIN = 'https://fs-ai-bd.pages.dev';

/**
 * Pure helper (unit-tested): given a request URL string, return the
 * redirect target on the new host, or null when no redirect applies.
 */
export function redirectTargetFor(urlString) {
  let url;
  try {
    url = new URL(urlString);
  } catch {
    return null;
  }
  if (url.hostname !== OLD_HOST) return null;
  return NEW_ORIGIN + url.pathname + url.search;
}

export async function onRequest(context) {
  const target = redirectTargetFor(context.request.url);
  if (target) {
    return Response.redirect(target, 301);
  }
  return context.next();
}
