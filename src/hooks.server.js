// Security headers for pages the Worker renders (login, admin, account, API...). Prerendered pages and files in static/
// get the same headers from _headers, which only covers static files. Keep the two lists in step.
const SECURITY = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'content-security-policy': "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
  'strict-transport-security': 'max-age=31536000',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()'
};

// Pages with private data or one-time links: never cached, never indexed.
const PRIVATE = /^\/(admin|account|login|forgot|set-password|unsubscribe)(\/|$)/;

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
  const response = await resolve(event);
  // Redirects and some responses have immutable headers; copy them if so.
  let res = response;
  try {
    for (const [k, v] of Object.entries(SECURITY)) if (!res.headers.has(k)) res.headers.set(k, v);
  } catch {
    res = new Response(response.body, response);
    for (const [k, v] of Object.entries(SECURITY)) if (!res.headers.has(k)) res.headers.set(k, v);
  }
  if (PRIVATE.test(event.url.pathname)) {
    res.headers.set('cache-control', 'no-store');
    res.headers.set('x-robots-tag', 'noindex, nofollow');
  }
  return res;
}
