// "Sign in with Google" button: sends the browser to Google. See googleStart() in src/lib/auth.js.
import { redirect } from '@sveltejs/kit';
import { googleOn, googleStart } from '#lib/auth.js';

export const prerender = false;

export async function GET({ cookies, url }) {
  if (!googleOn()) redirect(303, '/login?google=off');
  // SvelteKit's redirect() refuses other sites, so send the redirect to Google by hand (cookies set above are still added).
  return new Response(null, { status: 303, headers: { location: await googleStart(cookies, url) } });
}
