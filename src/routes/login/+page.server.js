import { fail, redirect } from '@sveltejs/kit';
import { limited } from '#lib/server.js';
import { getUser, login, startSession, landing, cleanEmail, googleOn } from '#lib/auth.js';

export const prerender = false;

// Messages for /login?google=… after the Google round trip.
const GOOGLE_MSG = {
  requested: { kind: 'ok', text: 'Thanks! Your request was sent. An Admin 1 will look at it, and you’ll get an email once you’re approved.' },
  denied: { kind: 'error', text: 'That account is turned off. Ask an Admin 1 if you think this is a mistake.' },
  error: { kind: 'error', text: 'Google sign-in didn’t work. Please try again.' },
  slow: { kind: 'error', text: 'Too many tries. Please wait a minute and try again.' },
  off: { kind: 'error', text: 'Google sign-in isn’t set up yet. Use your email and password.' }
};

export async function load({ cookies, url }) {
  const user = await getUser(cookies);
  if (user) redirect(303, landing(user, url.searchParams.get('next')));
  const next = url.searchParams.get('next');
  return {
    reset: url.searchParams.has('reset'),
    google: GOOGLE_MSG[url.searchParams.get('google')] ?? null,
    googleHref: googleOn() ? `/login/google${next ? `?next=${encodeURIComponent(next)}` : ''}` : null
  };
}

export const actions = {
  default: async ({ request, cookies, url }) => {
    const f = await request.formData();
    if (await limited(request, 'LOGIN_LIMIT')) return fail(429, { error: 'Too many tries. Please wait a minute and try again.', email: cleanEmail(f.get('email')) });
    const email = cleanEmail(f.get('email'));
    const res = await login(email, String(f.get('password') ?? '').slice(0, 200));
    if (res.error) return fail(401, { error: res.error, email });
    await startSession(cookies, url, res.user.id);
    redirect(303, landing(res.user, url.searchParams.get('next')));
  }
};
