// Server-only: student accounts for the Programs For You desktop app (migrations/0012_app_accounts.sql).
//
// Signing in, step by step:
//  1. The app picks a secret `verifier`, starts a tiny web server on 127.0.0.1:<port>, and opens the browser at
//     /login/app?port=<port>&state=<state>&challenge=<SHA-256 of verifier>.
//  2. That page sends the browser to Google (the same Google client and callback as admin sign-in, see #lib/auth.js).
//  3. The callback sees the `app` marker, saves the person in app_users, makes a one-time code, and sends the browser to
//     http://127.0.0.1:<port>/done?code=…&state=…
//  4. The app posts { code, verifier } to /api/app/token and gets a long-lived token for the API (Authorization: Bearer).
// Nothing here touches the admin tables, so a student can never become an admin or an access request.
import { env } from 'cloudflare:workers';
import { getDb } from '#lib/server.js';

const enc = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);
const hex = (bytes) => Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
const unhex = (h) => Uint8Array.from(h.match(/../g) ?? [], (x) => parseInt(x, 16));
const randomHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async (t) => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));
const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const SESSION_DAYS = 180;
const CODE_SECONDS = 60;
export const MAX_SETUP_BYTES = 200_000;
export const MAX_LINK = 2000;

// ---------- Step 1: what the app sends ----------
/** The app's sign-in request from /login/app's query, checked; null if anything is off. */
export function appRequest(url) {
  const port = Number(url.searchParams.get('port'));
  const state = url.searchParams.get('state') ?? '';
  const challenge = url.searchParams.get('challenge') ?? '';
  if (!Number.isInteger(port) || port < 1024 || port > 65535) return null;
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(state) || !/^[A-Za-z0-9_-]{43}$/.test(challenge)) return null;
  return { port, state, challenge };
}

/** Where the browser goes back to: always this computer (127.0.0.1), never anywhere else. */
export function appReturn(app, params) {
  const q = new URLSearchParams({ ...params, state: app.state });
  return `http://127.0.0.1:${app.port}/done?${q}`;
}

// ---------- Step 3: the person and the one-time code ----------
/** Saves (or refreshes) the person and returns a one-time code for the app. */
export async function appSignIn({ sub, email, name }, challenge) {
  const db = getDb();
  const user = await db.prepare(
    `INSERT INTO app_users (google_sub, email, name) VALUES (?, ?, ?)
     ON CONFLICT(google_sub) DO UPDATE SET email = excluded.email, name = excluded.name, last_seen_at = datetime('now')
     RETURNING id`
  ).bind(sub, email, name).first();
  const code = randomHex(32);
  await db.batch([
    db.prepare('DELETE FROM app_codes WHERE expires_at < ?').bind(now()),
    db.prepare('INSERT INTO app_codes (code_hash, user_id, challenge, expires_at) VALUES (?, ?, ?, ?)')
      .bind(await sha256(code), user.id, challenge, now() + CODE_SECONDS)
  ]);
  return code;
}

// ---------- Step 4: code → token ----------
/** Trades a one-time code and the app's verifier for an API token. Returns { token, user } or null. */
export async function appExchange(code, verifier) {
  if (typeof code !== 'string' || typeof verifier !== 'string' || code.length > 100 || verifier.length < 43 || verifier.length > 128) return null;
  const db = getDb();
  // DELETE … RETURNING: the code is used up even if the verifier turns out wrong, and two tries can't both win.
  const row = await db.prepare('DELETE FROM app_codes WHERE code_hash = ? RETURNING user_id, challenge, expires_at').bind(await sha256(code)).first();
  if (!row || row.expires_at < now()) return null;
  const challenge = b64url(await crypto.subtle.digest('SHA-256', enc.encode(verifier)));
  if (challenge !== row.challenge) return null;
  const token = randomHex(32);
  await db.batch([
    db.prepare('DELETE FROM app_sessions WHERE expires_at < ?').bind(now()),
    db.prepare('INSERT INTO app_sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
      .bind(await sha256(token), row.user_id, now() + SESSION_DAYS * 86400, now())
  ]);
  const user = await db.prepare('SELECT id, email, name FROM app_users WHERE id = ?').bind(row.user_id).first();
  return { token, user };
}

// ---------- The API ----------
const bearer = (request) => (request.headers.get('authorization') ?? '').match(/^Bearer ([0-9a-f]{64})$/)?.[1] ?? null;

/** The signed-in person { id, email, name, token_hash } for an API request, or null. Keeps a used session alive. */
export async function appUser(request) {
  const token = bearer(request);
  if (!token) return null;
  const db = getDb();
  const hash = await sha256(token);
  const row = await db.prepare(
    'SELECT u.id, u.email, u.name, s.token_hash, s.expires_at FROM app_sessions s JOIN app_users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?'
  ).bind(hash, now()).first();
  if (!row) return null;
  // Slide the expiry forward at most once a day, so an app in daily use stays signed in.
  if (row.expires_at - now() < (SESSION_DAYS - 1) * 86400) {
    await db.batch([
      db.prepare('UPDATE app_sessions SET expires_at = ? WHERE token_hash = ?').bind(now() + SESSION_DAYS * 86400, hash),
      db.prepare("UPDATE app_users SET last_seen_at = datetime('now') WHERE id = ?").bind(row.id)
    ]);
  }
  return row;
}

export async function appSignOut(user) {
  await getDb().prepare('DELETE FROM app_sessions WHERE token_hash = ?').bind(user.token_hash).run();
}

/** Deletes the person and everything saved for them (sessions, codes and profile go with ON DELETE CASCADE). */
export async function appDeleteAccount(user) {
  const db = getDb();
  await db.batch([
    db.prepare('DELETE FROM app_profiles WHERE user_id = ?').bind(user.id),
    db.prepare('DELETE FROM app_sessions WHERE user_id = ?').bind(user.id),
    db.prepare('DELETE FROM app_codes WHERE user_id = ?').bind(user.id),
    db.prepare('DELETE FROM app_users WHERE id = ?').bind(user.id)
  ]);
}

// ---------- The Schoology link, encrypted ----------
// APP_LINK_KEY is a secret of 64 hex characters (32 random bytes): `openssl rand -hex 32`. Without it, links aren't saved.
export const linkKeyOn = () => /^[0-9a-f]{64}$/i.test(env.APP_LINK_KEY ?? '');
const linkKey = () => crypto.subtle.importKey('raw', unhex(env.APP_LINK_KEY.toLowerCase()), 'AES-GCM', false, ['encrypt', 'decrypt']);

async function sealLink(link, userId) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const out = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(`app-link:${userId}`) }, await linkKey(), enc.encode(link));
  return `v1:${hex(iv)}:${hex(out)}`;
}

async function openLink(stored, userId) {
  const [v, iv, data] = String(stored).split(':');
  if (v !== 'v1' || !iv || !data || !linkKeyOn()) return null;
  try {
    const out = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unhex(iv), additionalData: enc.encode(`app-link:${userId}`) }, await linkKey(), unhex(data));
    return new TextDecoder().decode(out);
  } catch { return null; }
}

/** A calendar link the app may save: https (webcal:// becomes https://), like the apps accept. '' clears it. null = refused.
 *  Not limited to schoology.com: some schools run Schoology on their own address. */
export function cleanLink(v) {
  if (v === '') return '';
  if (typeof v !== 'string' || v.length > MAX_LINK) return null;
  try {
    const u = new URL(v.trim().replace(/^webcals?:\/\//i, 'https://'));
    if (u.protocol !== 'https:' || !u.hostname || u.username || u.password) return null;
    return u.toString();
  } catch { return null; }
}

// ---------- The profile ----------
/** { setup, schoologyLink, updatedAt } for the person; setup is the parsed JSON or null. */
export async function getProfile(user) {
  const row = await getDb().prepare('SELECT setup, schoology_link, updated_at FROM app_profiles WHERE user_id = ?').bind(user.id).first();
  if (!row) return { setup: null, schoologyLink: null, updatedAt: null };
  let setup = null;
  try { setup = row.setup ? JSON.parse(row.setup) : null; } catch {}
  return { setup, schoologyLink: row.schoology_link ? await openLink(row.schoology_link, user.id) : null, updatedAt: row.updated_at };
}

/**
 * Saves what was sent: `setup` (an object, or null to clear) and/or `schoologyLink` (a cleaned link, or '' to clear).
 * A field that isn't sent is left as it is. Returns the new updated_at.
 */
export async function saveProfile(user, { setup, schoologyLink }) {
  const db = getDb();
  const sets = [], binds = [];
  if (setup !== undefined) { sets.push('setup = ?'); binds.push(setup === null ? null : JSON.stringify(setup)); }
  if (schoologyLink !== undefined) { sets.push('schoology_link = ?'); binds.push(schoologyLink ? await sealLink(schoologyLink, user.id) : null); }
  await db.prepare('INSERT INTO app_profiles (user_id) VALUES (?) ON CONFLICT(user_id) DO NOTHING').bind(user.id).run();
  const row = await db.prepare(`UPDATE app_profiles SET ${[...sets, "updated_at = datetime('now')"].join(', ')} WHERE user_id = ? RETURNING updated_at`)
    .bind(...binds, user.id).first();
  return row.updated_at;
}
