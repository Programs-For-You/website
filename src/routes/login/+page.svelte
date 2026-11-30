<script>
  import { enhance } from '$app/forms';
  import Container from '#lib/components/Container.svelte';
  import Button from '#lib/components/Button.svelte';
  import FormMessage from '#lib/components/FormMessage.svelte';
  import PageHead from '#lib/components/contact/PageHead.svelte';
  import { input, field, fieldLabel, fine } from '#lib/ui.js';
  import { card } from '#lib/admin.js';

  let { data, form } = $props();
  let busy = $state(false);
  const pending = () => { busy = true; return async ({ update }) => { await update(); busy = false; }; };
</script>

<svelte:head><title>Log in · Programs For You</title><meta name="robots" content="noindex, nofollow"></svelte:head>

<PageHead eyebrow="Account" title="Log in" lead="For Programs For You admins. Sign in with Google to ask for access, or use the invite an Admin 1 emailed you." />

<section class="pt-2 pb-18">
  <Container class="max-w-[520px]">
    <form class={card} method="POST" use:enhance={pending}>
      <FormMessage kind="ok" text={data.reset ? 'Password saved. Log in with it below.' : ''} />
      {#if data.google}<FormMessage kind={data.google.kind} text={data.google.text} />{/if}
      {#if data.googleHref}
        <Button href={data.googleHref} variant="outline" block class="justify-center gap-3" data-sveltekit-reload>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>
          Sign in with Google
        </Button>
        <p class="my-4 text-center text-[.85rem] text-faint">or use your email and password</p>
      {/if}
      <div class={field}><label class={fieldLabel} for="email">Email</label>
        <input class={input} id="email" name="email" type="email" autocomplete="username" value={form?.email ?? ''} required></div>
      <div class={field}><label class={fieldLabel} for="pw">Password</label>
        <input class={input} id="pw" name="password" type="password" autocomplete="current-password" required></div>
      <FormMessage text={form?.error ?? ''} />
      <Button type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</Button>
      <p class={fine}><a href="/forgot">Forgot your password?</a></p>
    </form>
  </Container>
</section>
