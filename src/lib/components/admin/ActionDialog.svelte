<script>
  import { tick } from 'svelte';
  /**
   * A glass pop-up for one action (add a person, write a newsletter...). Uses <dialog>, so Escape, focus and the backdrop
   * are handled by the browser. bind:open to show and hide it. Put the form inside; call close() when it succeeds.
   */
  let { open = $bindable(false), title, children } = $props();
  let el = $state();
  $effect(() => {
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      // Start typing straight away: focus the first field once the form has rendered.
      tick().then(() => el.querySelector('input:not([type=hidden], [type=checkbox]), textarea, select')?.focus());
    }
    else if (!open && el.open) el.close();
  });
</script>

<dialog bind:this={el} onclose={() => (open = false)} onclick={(e) => { if (e.target === el) open = false; }}
  class="glass m-auto max-h-[calc(100dvh-2rem)] w-[min(640px,calc(100vw-2rem))] overflow-y-auto bg-[rgb(18_28_27/.82)] p-0 text-ink backdrop:bg-black/50 backdrop:backdrop-blur-sm">
  <div class="p-6 max-sm:p-5">
    <div class="mb-5 flex items-center justify-between gap-4">
      <h2 class="m-0 text-[1.3rem]">{title}</h2>
      <button type="button" class="grid size-9 cursor-pointer place-items-center rounded-full text-muted hover:bg-white/10 hover:text-ink" aria-label="Close" onclick={() => (open = false)}>
        <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
    </div>
    {#if open}{@render children?.()}{/if}
  </div>
</dialog>
