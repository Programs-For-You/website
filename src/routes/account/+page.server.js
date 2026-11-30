import { fail, redirect } from '@sveltejs/kit';
import { limited } from '#lib/server.js';
import { getUser, endSession, startSession, login, changePassword, passwordProblem } from '#lib/auth.js';

export const prerender = false;

export async function load({ cookies }) {
  const user = await getUser(cookies);
  if (!user) redirect(303, '/login?next=/account');
  return { user };
}

export const actions = {
  password: async ({ request, cookies, url }) => {
    const user = await getUser(cookies);
    if (!user) redirect(303, '/login?next=/account');
    if (await limited(request, 'LOGIN_LIMIT')) return fail(429, { error: 'Too many tries. Please wait a minute and try again.' });
    const f = await request.formData();
    const next = String(f.get('password') ?? '');
    if (!(await login(user.email, String(f.get('current') ?? ''))).user) return fail(400, { error: 'Your current password isn’t right.' });
    const problem = passwordProblem(next) || (next !== String(f.get('again') ?? '') ? 'The two new passwords don’t match.' : '');
    if (problem) return fail(400, { error: problem });
    await changePassword(user.id, next);
    // Changing the password logs out every browser, so give this one a fresh login.
    await startSession(cookies, url, user.id);
    return { ok: true, message: 'Password changed.' };
  },

  logout: async ({ cookies }) => {
    await endSession(cookies);
    redirect(303, '/login');
  }
};
