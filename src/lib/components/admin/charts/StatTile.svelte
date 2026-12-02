<script>
  import { cn } from '#lib/cn.js';
  import { compact, total, change, halves } from '#lib/admin.js';
  import Sparkline from './Sparkline.svelte';
  /**
   * label · value (this period) · change vs the previous period · sparkline.
   * series: 2n daily values (previous period, then this one). upIsGood: false for things like unsubscribes.
   */
  let { label, series = [], upIsGood = true, note = '', class: cls = '' } = $props();
  const h = $derived(halves(series));
  const now = $derived(total(h.now));
  const pct = $derived(change(now, total(h.before)));
  const good = $derived(pct === null || pct === 0 ? null : (pct > 0) === upIsGood);
</script>

<div class={cn('glass glass-lift flex flex-col gap-3 p-5', cls)}>
  <p class="m-0 text-[.88rem] text-muted">{label}</p>
  <div class="flex items-end justify-between gap-3">
    <p class="m-0 text-[2rem] font-semibold leading-none tracking-[-.02em]">{compact(now)}</p>
    <Sparkline values={h.now} />
  </div>
  <p class="m-0 text-[.8rem] text-faint">
    {#if pct === null}
      {note || 'No earlier numbers to compare'}
    {:else}
      <span class={cn('font-semibold', good === true && 'text-ok', good === false && 'text-danger', good === null && 'text-muted')}>
        <span aria-hidden="true">{pct > 0 ? '↑' : pct < 0 ? '↓' : '→'}</span> {pct > 0 ? '+' : ''}{pct}%
      </span> vs the period before
    {/if}
  </p>
</div>
