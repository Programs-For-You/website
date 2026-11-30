// Google sends the browser back here. Admins are logged in; anyone without an account becomes an access request
// that an Admin 1 approves on /admin (Accounts tab).
import { redirect } from '@sveltejs/kit';
import { limited, notify } from '#lib/server.js';
import { pushAdmins } from '#lib/push.js';
import { googleOn, googleFinish, googleAccount, startSession, landing } from '#lib/auth.js';

export const prerender = false;

export async function GET({ request, cookies, url }) {
  if (!googleOn()) redirect(303, '/login?google=off');
  if (url.searchParams.get('error')) redirect(303, '/login'); // they pressed Cancel on Google's page
  if (await limited(request, 'LOGIN_LIMIT')) redirect(303, '/login?google=slow');

  const g = await googleFinish(cookies, url).catch((e) => { console.error('google sign-in', e?.message ?? e); return null; });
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
