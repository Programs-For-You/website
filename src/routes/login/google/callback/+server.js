// Google sends the browser back here. Admins are logged in; anyone without an account becomes an access request
// that an Admin 1 approves on /admin (Accounts tab). A sign-in started by the desktop app (/login/app) is handed
// back to the app instead (see #lib/appauth.js) and never touches admin accounts.
import { redirect } from '@sveltejs/kit';
import { limited, notify } from '#lib/server.js';
import { pushAdmins } from '#lib/push.js';
import { googleOn, googleFinish, googleAccount, googlePendingApp, startSession, landing } from '#lib/auth.js';
import { appReturn, appSignIn } from '#lib/appauth.js';

export const prerender = false;

// SvelteKit's redirect() refuses other sites, so the hand-back to the app (on 127.0.0.1) is sent by hand.
const toApp = (app, params) => new Response(null, { status: 303, headers: { location: appReturn(app, params), 'cache-control': 'no-store' } });

export async function GET({ request, cookies, url }) {
  if (!googleOn()) redirect(303, '/login?google=off');
  const pending = googlePendingApp(cookies);
  if (url.searchParams.get('error')) {        // they pressed Cancel on Google's page
    if (pending) { cookies.delete('pfy-oauth', { path: '/login/google' }); return toApp(pending, { error: 'cancelled' }); }
    redirect(303, '/login');
  }
  // Students share a school's IP address, so app sign-ins aren't limited per IP; Google's own sign-in is the gate.
  if (!pending && await limited(request, 'LOGIN_LIMIT')) redirect(303, '/login?google=slow');

  const g = await googleFinish(cookies, url).catch((e) => { console.error('google sign-in', e?.message ?? e); return null; });
  if (pending) {
    if (!g?.app) return toApp(pending, { error: 'failed' });
    return toApp(g.app, { code: await appSignIn(g, g.app.challenge) });
  }
  if (!g) redirect(303, '/login?google=error');

  const res = await googleAccount(g);
  if (res.user) {
    await startSession(cookies, url, res.user.id);
    redirect(303, landing(res.user, g.next));
  }
  if (res.denied) redirect(303, '/login?google=denied');

  if (res.isNew) {
    await Promise.all([
      notify('Someone asked for admin access', [['Name', g.name], ['Email', g.email]],
        { intro: 'They signed in with Google but don’t have an account. An Admin 1 can approve or decline them in the Accounts tab.', key: `access-${g.email}` }),
      pushAdmins({ title: 'Admin access request', body: `${g.name} (${g.email})`, url: '/admin?tab=accounts', tag: 'access-request' })
    ]);
  }
  redirect(303, '/login?google=requested');
}
