// The signed-in person's saved School Schedule: name, school setup (periods and classes) and Schoology link.
//   GET    → { user, profile: { setup, schoologyLink, updatedAt } }
//   PUT    { setup?, schoologyLink? } → { updatedAt }   (a field left out is kept; schoologyLink '' removes it)
//   DELETE → deletes the account and everything saved for it
import { json } from '@sveltejs/kit';
import { env } from 'cloudflare:workers';
import { appUser, appDeleteAccount, getProfile, saveProfile, cleanLink, linkKeyOn, MAX_SETUP_BYTES } from '#lib/appauth.js';

export const prerender = false;

const NO_STORE = { 'cache-control': 'no-store' };
const signedOut = () => json({ ok: false, message: 'Please sign in again.' }, { status: 401, headers: NO_STORE });
const nope = (message, status = 400) => json({ ok: false, message }, { status, headers: NO_STORE });

/** Per-person limit (not per IP: a whole school can share one address). */
async function tooFast(user) {
  const rl = env.LOGIN_LIMIT;
  if (!rl?.limit) return false;
  try { return !(await rl.limit({ key: `app-save:${user.id}` })).success; } catch { return false; }
}

export async function GET({ request }) {
  const user = await appUser(request);
  if (!user) return signedOut();
  return json({ ok: true, user: { name: user.name, email: user.email }, profile: await getProfile(user) }, { headers: NO_STORE });
}

export async function PUT({ request }) {
  const user = await appUser(request);
  if (!user) return signedOut();
  if (await tooFast(user)) return nope('Saving too often. It will try again in a minute.', 429);
  const raw = await request.text();
  if (raw.length > MAX_SETUP_BYTES + 4000) return nope('That schedule is too big to save.', 413);
  let body;
  try { body = JSON.parse(raw); } catch { return nope('That wasn’t valid JSON.'); }
  const out = {};
  if ('setup' in body) {
    if (body.setup !== null && (typeof body.setup !== 'object' || Array.isArray(body.setup))) return nope('setup must be an object.');
    out.setup = body.setup;
  }
  if ('schoologyLink' in body) {
    const link = cleanLink(body.schoologyLink);
    if (link === null) return nope('That isn’t a Schoology calendar link.');
    if (link && !linkKeyOn()) return nope('Saving Schoology links is off on the server right now.', 503);
    out.schoologyLink = link;
  }
  if (!Object.keys(out).length) return nope('Nothing to save.');
  return json({ ok: true, updatedAt: await saveProfile(user, out) }, { headers: NO_STORE });
}

export async function DELETE({ request }) {
  const user = await appUser(request);
  if (!user) return signedOut();
  await appDeleteAccount(user);
  return json({ ok: true }, { headers: NO_STORE });
}
