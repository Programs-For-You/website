// Server-only: accounts, passwords, sessions and invite/reset links. Everything is stored in Cloudflare D1 (migrations/0006_users.sql).
// Passwords: PBKDF2-SHA256 with a random salt (100,000 rounds is the most Workers allows).
// Logged-in browsers get a random cookie; only its SHA-256 is stored, so logging someone out (or disabling them) is just deleting rows.
import { env } from 'cloudflare:workers';
import { getDb, accountMail, EMAIL_OK } from '#lib/server.js';
import { SITE } from '#lib/config.js';

export const ROLES = ['admin1', 'admin2'];
export const isAdminRole = (role) => role === 'admin1' || role === 'admin2';
export const MIN_PASSWORD = 10;

const COOKIE = 'pfy-session';
const SESSION_DAYS = 7;
const ITER = 100_000;
const MAX_FAILS = 5;
const LOCK_SECONDS = 15 * 60;
const enc = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);
const hex = (bytes) => Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
const unhex = (h) => Uint8Array.from(h.match(/../g) ?? [], (x) => parseInt(x, 16));
const randomHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async (t) => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));

export const cleanEmail = (v) => String(v ?? '').trim().toLowerCase().slice(0, 320);
export const emailOk = (v) => EMAIL_OK.test(v);

// Compare without stopping at the first different character.
function same(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function derive(password, salt, iter) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256));
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITER}$${hex(salt)}$${await derive(password, salt, ITER)}`;
}

const DUMMY = `pbkdf2$${ITER}$${'00'.repeat(16)}$${'00'.repeat(32)}`;
async function passwordMatches(password, stored) {
  const [kind, iter, salt, hash] = String(stored).split('$');
  if (kind !== 'pbkdf2' || !iter || !salt || !hash) return false;
  return same(await derive(password, unhex(salt), Number(iter)), hash);
}

/** Why a new password is not OK, or '' if it is. */
export const passwordProblem = (pw) =>
  pw.length < MIN_PASSWORD ? `Use at least ${MIN_PASSWORD} characters.` : pw.length > 200 ? 'That password is too long.' : '';

// ---------- Sessions ----------
export async function startSession(cookies, url, userId) {
  const token = randomHex(32);
  const exp = now() + SESSION_DAYS * 86400;
  const db = getDb();
  await db.batch([
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now()), // tidy up old ones
    db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), userId, exp)
  ]);
  cookies.set(COOKIE, token, { path: '/', httpOnly: true, sameSite: 'lax', secure: url.protocol === 'https:', maxAge: SESSION_DAYS * 86400 });
}

export async function endSession(cookies) {
  const token = cookies.get(COOKIE);
  if (token) await getDb().prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
  cookies.delete(COOKIE, { path: '/' });
}

/** The logged-in person { id, email, name, role }, or null. A disabled account is never logged in. */
export async function getUser(cookies) {
  const token = cookies.get(COOKIE);
  if (!token) return null;
  return getDb().prepare(
    'SELECT u.id, u.email, u.name, u.role FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ? AND u.disabled = 0'
  ).bind(await sha256(token), now()).first();
}

/** Either admin level: can use /admin and read messages and applications. */
export async function isAdmin(cookies) {
  return isAdminRole((await getUser(cookies))?.role);
}

/** Admin level 1 only: the Team page editor and accounts. */
export async function isAdmin1(cookies) {
  return (await getUser(cookies))?.role === 'admin1';
}

// ---------- Logging in ----------
/** Checks an email and password. Returns { user } or { error }. Five wrong passwords in a row lock the account for 15 minutes. */
export async function login(emailRaw, password) {
  const db = getDb();
  const email = cleanEmail(emailRaw);
  const wrong = { error: 'That email or password isn’t right.' };

  let user = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();

  // First login: until some Admin 1 can log in, the ADMIN_PASSWORD secret with any valid email creates (or finishes) the first Admin 1.
  if (emailOk(email) && env.ADMIN_PASSWORD && same(password, env.ADMIN_PASSWORD) && !user?.pw_hash) {
    const { n } = await db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin1' AND disabled = 0 AND (pw_hash IS NOT NULL OR google_sub IS NOT NULL)").first();
    if (n === 0) {
      const hash = await hashPassword(password);
      if (user) await db.prepare("UPDATE users SET pw_hash = ?, role = 'admin1', disabled = 0, failed = 0, locked_until = 0 WHERE id = ?").bind(hash, user.id).run();
      else await db.prepare('INSERT INTO users (email, name, role, pw_hash) VALUES (?, ?, ?, ?)').bind(email, email.split('@')[0], 'admin1', hash).run();
      return { user: await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first(), first: true };
    }
  }

  if (!user?.pw_hash || user.disabled) { await passwordMatches(password, DUMMY); return wrong; } // same time as a real check
  if (user.locked_until > now()) return { error: 'Too many tries. Please wait 15 minutes, or reset your password.' };
  if (!(await passwordMatches(password, user.pw_hash))) {
    const fails = user.failed + 1;
    await db.prepare('UPDATE users SET failed = ?, locked_until = ? WHERE id = ?').bind(fails >= MAX_FAILS ? 0 : fails, fails >= MAX_FAILS ? now() + LOCK_SECONDS : 0, user.id).run();
    return wrong;
  }
  if (user.failed) await db.prepare('UPDATE users SET failed = 0, locked_until = 0 WHERE id = ?').bind(user.id).run();
  return { user };
}

/** Where to send someone after logging in: the page they asked for (same site only), else their home.
 *  Parsed as a real URL, so tricks like `/\evil.com` or `/\t/evil.com` (which browsers read as //evil.com) are refused. */
export function landing(user, next) {
  const home = isAdminRole(user.role) ? '/admin' : '/account';
  if (!next || !next.startsWith('/')) return home;
  try {
    const base = 'https://x.invalid';
    const u = new URL(next, base);
    const path = u.pathname + u.search + u.hash;
    // After URL clean-up a path like /a/..//evil.com becomes //evil.com, so check the result too.
    return u.origin === base && !/[\\\s]/.test(next) && !path.startsWith('//') ? path : home;
  } catch { return home; }
}

/** Sets a new password, uses up any invite/reset links, and logs this person out of every browser. */
export async function changePassword(userId, password) {
  const db = getDb();
  await db.batch([
    db.prepare('UPDATE users SET pw_hash = ?, failed = 0, locked_until = 0 WHERE id = ?').bind(await hashPassword(password), userId),
    db.prepare('DELETE FROM tokens WHERE user_id = ?').bind(userId),
    db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId)
  ]);
}

// ---------- Invite and reset links ----------
const HOURS = { invite: 24 * 7, reset: 1 };

export async function createToken(userId, kind) {
  const token = randomHex(32);
  const db = getDb();
  await db.batch([
    db.prepare('DELETE FROM tokens WHERE user_id = ? AND (kind = ? OR expires_at < ?)').bind(userId, kind, now()),
    db.prepare('INSERT INTO tokens (token_hash, user_id, kind, expires_at, created_at) VALUES (?, ?, ?, ?, ?)').bind(await sha256(token), userId, kind, now() + HOURS[kind] * 3600, now())
  ]);
  return token;
}

/** The person a link belongs to, if it is real, unused and not expired: { id, email, name, kind }. */
export async function findToken(token) {
  if (!token || token.length > 100) return null;
  return getDb().prepare(
    'SELECT u.id, u.email, u.name, t.kind FROM tokens t JOIN users u ON u.id = t.user_id WHERE t.token_hash = ? AND t.expires_at > ? AND u.disabled = 0'
  ).bind(await sha256(token), now()).first();
}

/** True if a link was made for this person in the last minute (stops someone filling an inbox). */
export async function recentToken(userId) {
  return Boolean(await getDb().prepare('SELECT 1 FROM tokens WHERE user_id = ? AND created_at > ?').bind(userId, now() - 60).first());
}

/** Emails the link. Returns { sent, link }: the link is also returned so an admin can pass it on if email isn't working. */
export async function sendLink(origin, user, kind) {
  const link = `${origin}/set-password?token=${await createToken(user.id, kind)}`;
  const first = user.name.split(/\s+/)[0].replace(/[\r\n]/g, ' ');
  const invite = kind === 'invite';
  const sent = await accountMail({
    to: user.email,
    subject: invite ? `Your ${SITE.name} account` : `Reset your ${SITE.name} password`,
    heading: invite ? 'Welcome aboard' : 'Reset your password',
    paragraphs: [
      `Hi ${first},`,
      invite ? `An account was made for you on ${SITE.name}. Choose your password with the button below (the link works for 7 days). If this address is a Google account, you can skip that and use “Sign in with Google” on the login page.`
             : 'Someone asked to reset your password. Choose a new one with the button below (the link works for 1 hour). If that wasn’t you, ignore this email and nothing changes.'
    ],
    button: { label: invite ? 'Choose my password' : 'Choose a new password', url: link }
  });
  return { sent, link };
}

// ---------- Sign in with Google (admins only) ----------
// Plain OAuth 2.0 code flow with PKCE, no library. Needs the GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET secrets.
// The ID token comes straight from Google's token endpoint over HTTPS in exchange for our client secret, so (as Google's docs allow)
// its claims are checked but its signature isn't.
const OAUTH_COOKIE = 'pfy-oauth';
const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));

export const googleOn = () => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
const redirectUri = (url) => `${url.origin}/login/google/callback`;

/** The Google sign-in page to send the browser to. Remembers state, the PKCE verifier and `next` in a 10-minute cookie.
 *  `app` ({ port, state, challenge }) marks a sign-in for the desktop app (see #lib/appauth.js): the callback then hands
 *  the app a one-time code instead of logging this browser in. */
export async function googleStart(cookies, url, app = null) {
  const state = randomHex(16), verifier = randomHex(32);
  const challenge = b64url(await crypto.subtle.digest('SHA-256', enc.encode(verifier)));
  const next = url.searchParams.get('next') ?? '';
  cookies.set(OAUTH_COOKIE, JSON.stringify({ state, verifier, next: next.slice(0, 500), ...(app ? { app } : {}) }),
    { path: '/login/google', httpOnly: true, sameSite: 'lax', secure: url.protocol === 'https:', maxAge: 600 });
  const q = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID, redirect_uri: redirectUri(url), response_type: 'code', scope: 'openid email profile',
    state, code_challenge: challenge, code_challenge_method: 'S256', prompt: 'select_account'
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

/** The desktop-app marker of a sign-in in progress (see googleStart), or null. Reads the cookie without using it up. */
export function googlePendingApp(cookies) {
  try { return JSON.parse(cookies.get(OAUTH_COOKIE) ?? 'null')?.app ?? null; } catch { return null; }
}

/** Finishes the Google round trip. Returns { sub, email, name, next, app } for a verified Google email, or null. */
export async function googleFinish(cookies, url) {
  let saved = null;
  try { saved = JSON.parse(cookies.get(OAUTH_COOKIE) ?? 'null'); } catch {}
  cookies.delete(OAUTH_COOKIE, { path: '/login/google' });
  const code = url.searchParams.get('code'), state = url.searchParams.get('state') ?? '';
  if (!saved?.state || !code || !same(state, saved.state)) return null;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri(url), grant_type: 'authorization_code', code_verifier: saved.verifier
    })
  });
  if (!res.ok) { console.error('google token', res.status, (await res.text()).slice(0, 200)); return null; }
  const { id_token } = await res.json();
  let c;
  try { c = JSON.parse(fromB64url(String(id_token).split('.')[1])); } catch { return null; }
  const issOk = c.iss === 'https://accounts.google.com' || c.iss === 'accounts.google.com';
  if (!issOk || c.aud !== env.GOOGLE_CLIENT_ID || !(c.exp > now()) || c.email_verified !== true || !c.sub) return null;
  const email = cleanEmail(c.email);
  if (!emailOk(email)) return null;
  return { sub: String(c.sub), email, name: String(c.name || email.split('@')[0]).trim().slice(0, 100), next: saved.next, app: saved.app ?? null };
}

/**
 * What a verified Google sign-in leads to:
 *  { user }     an active admin account (matched by Google id, else by email; the Google id is saved on first use)
 *  { denied }   the account exists but is turned off
 *  { requested, isNew }  no account: an access request is saved (or was already there) for an Admin 1 to approve.
 */
export async function googleAccount({ sub, email, name }) {
  const db = getDb();
  let user = await db.prepare('SELECT * FROM users WHERE google_sub = ?').bind(sub).first();
  if (!user) {
    user = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
    // An email match that is already tied to a different Google account isn't this person.
    if (user?.google_sub && user.google_sub !== sub) return { denied: true };
    if (user) await db.prepare('UPDATE users SET google_sub = ? WHERE id = ?').bind(sub, user.id).run();
  }
  if (user) return user.disabled || !isAdminRole(user.role) ? { denied: true } : { user };

  const { meta } = await db.prepare(
    'INSERT INTO access_requests (email, name, google_sub) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING'
  ).bind(email, name, sub).run();
  return { requested: true, isNew: meta.changes > 0 };
}
