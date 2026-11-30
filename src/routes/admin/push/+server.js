import { json } from '@sveltejs/kit';
import { getDb } from '#lib/server.js';
import { getUser, isAdminRole } from '#lib/auth.js';
import { pushAdmins } from '#lib/push.js';

export const prerender = false;

// Turn notifications on for this device (POST a PushSubscription), or off (DELETE with its endpoint).
// Each device is saved with the admin who turned it on, so turning that admin off stops their alerts.
const clean = (v, max) => String(v ?? '').slice(0, max);
// Only real browser push services, so the server is never asked to send requests to any other address.
const PUSH_HOSTS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)$/;
const pushUrlOk = (v) => { try { const u = new URL(v); return u.protocol === 'https:' && PUSH_HOSTS.test(u.hostname); } catch { return false; } };
const admin = async (cookies) => { const u = await getUser(cookies); return isAdminRole(u?.role) ? u : null; };

export async function POST({ request, cookies, url }) {
  const me = await admin(cookies);
  if (!me) return json({ ok: false, message: 'Please log in again.' }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const endpoint = clean(body.endpoint, 1000);
  const p256dh = clean(body.keys?.p256dh, 200);
  const auth = clean(body.keys?.auth, 100);
  if (!pushUrlOk(endpoint) || !p256dh || !auth) return json({ ok: false, message: 'Invalid subscription.' }, { status: 400 });
  await getDb().prepare('INSERT INTO push_subscriptions (endpoint, p256dh, auth, user_id) VALUES (?, ?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, user_id = excluded.user_id')
    .bind(endpoint, p256dh, auth, me.id).run();
  if (url.searchParams.has('test')) await pushAdmins({ title: 'Notifications are on', body: 'You’ll get one when a message or application comes in.', url: '/admin', tag: 'test' });
  return json({ ok: true });
}

export async function DELETE({ request, cookies }) {
  if (!(await admin(cookies))) return json({ ok: false, message: 'Please log in again.' }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  await getDb().prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').bind(clean(body.endpoint, 1000)).run();
  return json({ ok: true });
}
