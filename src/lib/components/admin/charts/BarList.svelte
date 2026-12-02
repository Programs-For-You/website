<script>
  import { compact } from '#lib/admin.js';
  /**
   * Ranked horizontal bars: label above, a lime bar (square at the start, 4px round at the end) and the value at its tip.
   * rows: [{ label, value }], already sorted. unit: e.g. "downloads" for the screen-reader text.
   */
  let { rows = [], unit = '', empty = 'Nothing yet.' } = $props();
  const max = $derived(Math.max(1, ...rows.map((r) => r.value)));
</script>

{#if rows.length}
  <ul class="m-0 flex list-none flex-col gap-3 p-0">
    {#each rows as r (r.label)}
      <li class="group" aria-label={`${r.label}: ${r.value.toLocaleString()} ${unit}`}>
        <div class="mb-1 truncate text-[.88rem] text-muted group-hover:text-ink" title={r.label}>{r.label}</div>
        <div class="flex items-center gap-2.5">
          <div class="h-2.5 rounded-r-[4px] bg-accent transition-opacity group-hover:opacity-80" style:width={`max(3px, calc((100% - 4rem) * ${r.value / max}))`}></div>
          <span class="text-[.85rem] font-semibold tabular-nums">{compact(r.value)}</span>
        </div>
      </li>
    {/each}
  </ul>
{:else}
  <p class="m-0 text-[.9rem] text-faint">{empty}</p>
{/if}
