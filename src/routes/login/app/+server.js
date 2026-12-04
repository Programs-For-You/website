// "Sign in with Google" from the Programs For You app. The app opens this page in the browser; see #lib/appauth.js.
import { googleOn, googleStart } from '#lib/auth.js';
import { appRequest } from '#lib/appauth.js';

export const prerender = false;

const page = (title, text) => new Response(
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title>
<body style="font-family:system-ui,sans-serif;background:#0b1110;color:#f1f1ec;display:grid;place-items:center;min-height:100vh;margin:0">
<div style="max-width:420px;padding:24px;text-align:center"><h1 style="font-size:22px">${title}</h1><p style="color:#a3bab6">${text}</p></div>`,
  { status: 400, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });

export async function GET({ cookies, url }) {
  const app = appRequest(url);
  if (!app) return page('That sign-in link isn’t right', 'Go back to Programs For You and click Sign in with Google again.');
  if (!googleOn()) return page('Sign-in is off right now', 'Please try again later.');
  return new Response(null, { status: 303, headers: { location: await googleStart(cookies, url, app) } });
}
