<script>
  import { cn } from '#lib/cn.js';
  import { card, halves, when } from '#lib/admin.js';
  import AreaChart from './charts/AreaChart.svelte';
  import BarList from './charts/BarList.svelte';

  /** Download counts: all-time totals per file (downloads table) and per day for the Overview's range (download_days). */
  let { downloads = [], counts, range = 30 } = $props();
  const total = $derived(downloads.reduce((n, d) => n + d.count, 0));
  const daily = $derived(halves(counts.downloads).now);
  const days = $derived(halves(counts.days).now);
</script>

<div class="grid grid-cols-[minmax(0,1fr)] gap-5">
  <section class={card}>
    <div class="mb-4 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="m-0 text-[.9rem] text-muted">All-time downloads</p>
        <p class="m-0 text-[3.25rem] font-semibold leading-none tracking-[-.03em]">{total.toLocaleString()}</p>
      </div>
      <p class="m-0 text-[.85rem] text-faint">Per day, last {range} days (change the range on the Overview)</p>
    </div>
    <AreaChart {days} values={daily} label="downloads" height={180} />
    <p class="mt-3 mb-0 text-[.78rem] text-faint">Daily counts started when this dashboard was added; earlier downloads are only in the totals.</p>
  </section>

  <section class={card}>
    <h2 class="mb-4 text-[1.05rem]">All time, by file</h2>
    <BarList rows={downloads.map((d) => ({ label: d.file, value: d.count }))} unit="downloads" empty="No downloads counted yet." />
    {#if downloads.length}
      <ul class={cn('mt-5 mb-0 flex list-none flex-col gap-1 border-t border-border p-0 pt-4 text-[.8rem] text-faint')}>
        {#each downloads.filter((d) => d.last_at) as d (d.file)}<li><span class="text-muted">{d.file}</span>: last downloaded {when(d.last_at)}</li>{/each}
      </ul>
    {/if}
  </section>
</div>
