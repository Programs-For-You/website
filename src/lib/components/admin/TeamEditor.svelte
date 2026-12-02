<script>
  import { enhance } from '$app/forms';
  import { onMount, tick } from 'svelte';
  import Button from '#lib/components/admin/AdminButton.svelte';
  import { cn } from '#lib/cn.js';
  import PersonRow from './PersonRow.svelte';
  import ActionDialog from './ActionDialog.svelte';
  import FormMessage from '#lib/components/FormMessage.svelte';
  import { dialogSubmit } from './dialogForm.js';
  import { input, field, fieldLabel, check as checkRow } from '#lib/ui.js';

  /** The Team tab: every card in one form, with a Save bar that only shows once something has changed. */
  let { people, standalone = false, adding = $bindable(false) } = $props(); // adding: the Add-someone pop-up is open
  let err = $state('');
  const nextSort = $derived(Math.max(0, ...people.map((p) => p.sort)) + 1);

  let formEl = $state();
  let dirty = $state(false);
  let baseline = {};

  const snapshot = () => {
    const f = new FormData(formEl);
    const rows = new Set(f.getAll('row').map(String));
    const vals = {};
    for (const [k, v] of f.entries()) if (k !== 'row') vals[k] = String(v);
    return { rows, vals };
  };
  const rowOf = (key) => key.slice(key.lastIndexOf('_') + 1);

  function rebase() { baseline = snapshot().vals; dirty = false; }
  function check() {
    const { rows, vals } = snapshot();
    // Compare current vs. saved values (unchecked boxes are simply absent), ignoring cards that were removed.
    const keys = new Set([...Object.keys(vals), ...Object.keys(baseline).filter((k) => rows.has(rowOf(k)))]);
    dirty = [...keys].some((k) => (vals[k] ?? '') !== (baseline[k] ?? ''));
  }
  function discard() {
    formEl.reset();
    tick().then(rebase);
  }

  onMount(rebase);

  // After adding someone from the pop-up: their new row counts as saved, and any unsaved edits elsewhere stay unsaved.
  function added() {
    adding = false;
    tick().then(() => {
      const { vals } = snapshot();
      for (const k of Object.keys(vals)) if (!(k in baseline)) baseline[k] = vals[k];
      check();
    });
  }
</script>

<form bind:this={formEl} method="POST" action="?/saveAll" oninput={check} onchange={check}
  use:enhance={() => async ({ result, update }) => {
    const saved = result.type === 'success';
    await update({ reset: false });
    await tick();
    if (saved) rebase(); else check();
  }}>
  <div class="border-y border-border">
    <table class="w-full table-fixed border-collapse max-md:block">
      <colgroup class="max-md:hidden"><col class="w-[22%]"><col class="w-[22%]"><col><col class="w-[90px]"><col class="w-[96px]"><col class="w-[110px]"><col class="w-[130px]"></colgroup>
      <thead class="max-md:hidden">
        <tr class="border-b border-border bg-white/[.04] text-left text-[.82rem] font-bold tracking-[.05em] text-faint uppercase [&>th]:px-3 [&>th]:py-3.5">
          <th class="pl-4!">Name</th><th>Title</th><th>Note</th>
          <th class="text-center">Order</th><th class="text-center">Founder</th><th class="text-center">Open spot</th><th><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody class="max-md:block">
        {#each people as p (p.id)}<PersonRow person={p} />{/each}
      </tbody>
    </table>
  </div>
  <p class="mt-2 text-[.9rem] text-faint">Click any box to edit it. “Open spot” shows a “Coming soon” card instead of a name.</p>

  {#if dirty}
    <!-- Only appears once something changed. In the installed app it sits above the floating tab bar. -->
    <div class={cn('sticky z-10 -mx-1 mt-2 flex items-center gap-3 border-t border-white/10 bg-[rgb(16_25_24/.72)] px-1 py-3 backdrop-blur-xl', standalone ? 'bottom-[calc(96px+env(safe-area-inset-bottom))]' : 'bottom-0')}>
      <Button type="submit">Save changes</Button>
      <Button type="button" variant="outline" onclick={discard}>Discard</Button>
      <span class="text-[.85rem] text-faint">You have unsaved changes.</span>
    </div>
  {/if}
</form>

<!-- Adding someone posts just the new row to the same save action (rows not sent are left as they are). -->
<ActionDialog bind:open={adding} title="Add someone to the Team page">
  <form method="POST" action="?/saveAll" use:enhance={dialogSubmit({ close: added, setError: (m) => (err = m) })}>
    <input type="hidden" name="row" value="new">
    <div class="grid gap-x-4 sm:grid-cols-2">
      <div class={field}><label class={fieldLabel} for="tn-name">Name</label><input class={input} id="tn-name" name="name_new" maxlength="100" autocomplete="off"></div>
      <div class={field}><label class={fieldLabel} for="tn-title">Title</label><input class={input} id="tn-title" name="title_new" required maxlength="120" autocomplete="off"></div>
    </div>
    <div class={field}><label class={fieldLabel} for="tn-note">Note (optional)</label><input class={input} id="tn-note" name="note_new" maxlength="300" autocomplete="off"></div>
    <div class={field}><label class={fieldLabel} for="tn-sort">Order</label><input class={input} id="tn-sort" name="sort_new" type="number" value={nextSort}></div>
    <label class={checkRow}><input type="checkbox" name="founder_new"> Founder</label>
    <label class={checkRow}><input type="checkbox" name="soon_new"> Open spot (shows a “Coming soon” card instead of a name)</label>
    <FormMessage text={err} />
    <Button type="submit">Add to Team page</Button>
  </form>
</ActionDialog>
