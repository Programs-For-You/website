<script>
  import { enhance } from '$app/forms';
  import Button from '#lib/components/admin/AdminButton.svelte';
  import DeleteButton from './DeleteButton.svelte';
  import ActionDialog from './ActionDialog.svelte';
  import FormMessage from '#lib/components/FormMessage.svelte';
  import { cn } from '#lib/cn.js';
  import { input, field, fieldLabel, fieldHint, check } from '#lib/ui.js';
  import { card, when } from '#lib/admin.js';

  /** Admin level 1 only. Write a newsletter, send yourself a test, then send it to everyone still subscribed. */
  let { subscribers = [], adding = $bindable(false) } = $props(); // adding: the Write-a-newsletter pop-up is open
  let err = $state('');
  const active = $derived(subscribers.filter((s) => !s.unsubscribed));
  let busy = $state(false);
</script>

<div class={cn(card, 'mb-6')}>
  <p class="m-0 font-mono text-mono uppercase text-muted">Subscribers</p>
  <p class="m-0 text-[2.4rem] font-semibold leading-tight">{active.length.toLocaleString()}</p>
</div>

<ActionDialog bind:open={adding} title="Write a newsletter">
<form method="POST" action="?/sendNewsletter"
  use:enhance={({ submitter, cancel }) => {
    const test = submitter?.value === 'test';
    if (!test && !confirm(`Send this to ${active.length} ${active.length === 1 ? 'person' : 'people'}? This can’t be undone.`)) return cancel();
    busy = true; err = '';
    return async ({ result, update }) => {
      await update({ reset: false });
      busy = false;
      if (result.type === 'failure') err = result.data?.error ?? 'That didn’t work. Please try again.';
      else if (result.type === 'success' && !test) adding = false; // a test keeps the draft open
    };
  }}>
  <div class={field}><label class={fieldLabel} for="nl-subject">Subject</label><input class={input} id="nl-subject" name="subject" required maxlength="150"></div>
  <div class={field}><label class={fieldLabel} for="nl-body">Message</label>
    <textarea class={cn(input, 'h-auto min-h-[200px] resize-y py-3 leading-normal')} id="nl-body" name="body" required maxlength="8000"></textarea>
    <span class={fieldHint}>Plain text. Leave a blank line between paragraphs. Every email gets its own Unsubscribe link automatically.</span></div>
  <div class="grid gap-x-4 sm:grid-cols-2">
    <div class={field}><label class={fieldLabel} for="nl-bl">Button label (optional)</label><input class={input} id="nl-bl" name="buttonLabel" maxlength="40" placeholder="Download now"></div>
    <div class={field}><label class={fieldLabel} for="nl-bu">Button link (optional)</label><input class={input} id="nl-bu" name="buttonUrl" type="url" maxlength="500" placeholder="https://programsforyou.com/school-schedule"></div>
  </div>
  <label class={check}><input type="checkbox" name="confirm"> I checked it and want to send it to all {active.length} subscribers</label>
  <FormMessage text={err} />
  <div class="flex flex-wrap gap-3">
    <Button type="submit" name="mode" value="test" variant="outline" disabled={busy}>Send me a test</Button>
    <Button type="submit" name="mode" value="all" disabled={busy || !active.length}>{busy ? 'Sending…' : 'Send to everyone'}</Button>
  </div>
</form>
</ActionDialog>

<ul class="flex list-none flex-col gap-2 p-0">
  {#each subscribers as s (s.id)}
    <li class="flex items-center justify-between gap-4 rounded-[16px] border border-white/[.07] bg-white/[.03] px-4 py-3">
      <span class="min-w-0"><span class="block break-all font-semibold">{s.email}</span>
        <span class="block text-[.78rem] text-faint">{when(s.created_at)}{s.unsubscribed ? ' · unsubscribed' : ''}</span></span>
      <DeleteButton action="?/removeSubscriber" id={s.id} label={s.email} />
    </li>
  {:else}
    <li class="text-muted">No subscribers yet.</li>
  {/each}
</ul>
