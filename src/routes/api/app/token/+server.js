// The app trades its one-time sign-in code (and the secret it made the challenge from) for an API token.
import { json } from '@sveltejs/kit';
import { appExchange } from '#lib/appauth.js';

export const prerender = false;

export async function POST({ request }) {
  let body = null;
  try { body = await request.json(); } catch {}
  const r = await appExchange(body?.code, body?.verifier);
  if (!r) return json({ ok: false, message: 'That sign-in didn’t work. Please try again.' }, { status: 400 });
  return json({ ok: true, token: r.token, user: { name: r.user.name, email: r.user.email } }, { headers: { 'cache-control': 'no-store' } });
}
