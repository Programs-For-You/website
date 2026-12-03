// Signs this copy of the app out (its token stops working). Saved data stays for the next sign-in.
import { json } from '@sveltejs/kit';
import { appUser, appSignOut } from '#lib/appauth.js';

export const prerender = false;

export async function POST({ request }) {
  const user = await appUser(request);
  if (user) await appSignOut(user);
  return json({ ok: true });
}
