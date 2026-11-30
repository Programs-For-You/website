// "Sign in with Google" button: sends the browser to Google. See googleStart() in src/lib/auth.js.
import { redirect } from '@sveltejs/kit';
import { googleOn, googleStart } from '#lib/auth.js';

export const prerender = false;

export async function GET({ cookies, url }) {
  if (!googleOn()) redirect(303, '/login?google=off');
  redirect(303, await googleStart(cookies, url));
}
