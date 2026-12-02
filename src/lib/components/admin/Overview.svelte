<script>
  import { navigating } from '$app/state';
  import { cn } from '#lib/cn.js';
  import { card, when, compact, total, halves, change } from '#lib/admin.js';
  import AreaChart from './charts/AreaChart.svelte';
  import BarList from './charts/BarList.svelte';
  import StatTile from './charts/StatTile.svelte';

  /** The first tab: traffic (Cloudflare), downloads, signups and inbox activity for the chosen range, plus what needs a look. */
  let { overview, tickets = [], applications = [], subscribers = [], requests = [], level = 2, onselect = () => {} } = $props();

  const c = $derived(overview.counts);
  const t = $derived(overview.traffic);
  const hasTraffic = $derived(!t.error);
  const days = $derived(halves(c.days).now);
  const loading = $derived(Boolean(navigating.to));

  const unread = $derived(applications.filter((a) => !a.read_at).length);
  const todo = $derived([
    requests.length && { n: requests.length, text: requests.length === 1 ? 'person waiting for admin access' : 'people waiting for admin access', tab: 'accounts' },
    unread && { n: unread, text: unread === 1 ? 'unread application' : 'unread applications', tab: 'applications' }
  ].filter(Boolean));

  // Latest things that happened, newest first.
  const activity = $derived([
    ...tickets.map((x) => ({ at: x.created_at, kind: 'Message', text: `${x.name} wrote about ${x.app}`, tab: 'tickets' })),
    ...applications.map((x) => ({ at: x.created_at, kind: 'Application', text: `${x.name} applied${x.department ? ` for ${x.department}` : ''}`, tab: 'applications' })),
    ...subscribers.map((x) => ({ at: x.created_at, kind: 'Newsletter', text: x.unsubscribed ? `${x.email} (unsubscribed)` : `${x.email} subscribed`, tab: 'newsletter' })),
    ...requests.map((x) => ({ at: x.created_at, kind: 'Access', text: `${x.name} asked for admin access`, tab: 'accounts' }))
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8));

  const rangeCls = (on) => cn('rounded-full px-4 py-1.5 text-[.85rem] font-semibold no-underline transition-[background,color,box-shadow] duration-300', on ? 'glass-chip text-ink' : 'text-muted hover:text-ink');
  const heroNow = $derived(hasTraffic ? halves(t.visitors) : halves(c.downloads));
  const heroPct = $derived(change(total(heroNow.now), total(heroNow.before)));
</script>

<!-- the range filter: one row above everything it scopes -->
<div class="mb-5 flex flex-wrap items-center justify-between gap-3">
  <div class="glass flex gap-1 rounded-full p-1" role="group" aria-label="Date range">
    {#each overview.ranges as r}
      <a href={`?range=${r}`} class={rangeCls(overview.range === r)} aria-current={overview.range === r ? 'true' : undefined}
        data-sveltekit-noscroll data-sveltekit-replacestate data-sveltekit-keepfocus>{r} days</a>
    {/each}
  </div>
  <p class="m-0 text-[.8rem] text-faint">Days are Eastern time. Today is still counting.</p>
</div>

<div class={cn('flex flex-col gap-5 transition-opacity', loading && 'opacity-50')}>
  {#if todo.length}
    <div class="flex flex-wrap gap-2">
      {#each todo as item}
        <button type="button" onclick={() => onselect(item.tab)} class="flex cursor-pointer items-center gap-2.5 rounded-full border border-accent/40 bg-accent-soft px-4 py-2 text-[.9rem] text-ink hover:border-accent">
          <span class="grid min-w-6 place-items-center rounded-full bg-accent px-1.5 text-[.8rem] font-bold text-accent-ink">{item.n}</span>{item.text}
        </button>
      {/each}
    </div>
  {/if}

  <!-- hero: visitors when Cloudflare is connected, otherwise downloads -->
  <section class={card}>
    <div class="mb-4 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="m-0 text-[.9rem] text-muted">{hasTraffic ? 'Visitors' : 'Downloads'} · last {overview.range} days</p>
        <p class="m-0 text-[3.25rem] font-semibold leading-none tracking-[-.03em]">{compact(total(heroNow.now))}</p>
      </div>
      {#if heroPct !== null}
        <p class="m-0 text-[.85rem] text-faint"><span class={cn('font-semibold', heroPct > 0 ? 'text-ok' : heroPct < 0 ? 'text-danger' : 'text-muted')}>{heroPct > 0 ? '↑ +' : heroPct < 0 ? '↓ ' : '→ '}{heroPct}%</span> vs the {overview.range} days before</p>
      {/if}
    </div>
    <AreaChart {days} values={heroNow.now} label={hasTraffic ? 'visitors' : 'downloads'} />
    {#if hasTraffic}
      <p class="mt-3 mb-0 text-[.78rem] text-faint">From Cloudflare: unique visitors per day across programsforyou.com and its subdomains (the preview site too). Bots Cloudflare spots are left out of page views, not always out of visitors.</p>
    {:else if t.error !== 'off'}
      <p class="mt-3 mb-0 text-[.85rem] text-danger">Couldn’t load traffic from Cloudflare: {t.error}</p>
    {/if}
  </section>

  {#if t.error === 'off'}
    <div class="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-3">
      {#each [['Visitors', 'People who visited the site each day'], ['Page views', 'Which pages get opened most'], ['Top countries', 'Where visitors are from']] as [name, what]}
        <div class="glass relative flex flex-col gap-2 overflow-hidden p-5">
          <div class="flex items-center justify-between gap-3">
            <p class="m-0 text-[.88rem] text-muted">{name}</p>
            <span class="glass-chip rounded-full px-2.5 py-1 font-mono text-[.66rem] uppercase text-accent">Coming soon</span>
          </div>
          <svg viewBox="0 0 200 40" class="h-10 w-full" aria-hidden="true"><path d="M0 30 C25 28 35 14 60 18 S100 34 125 22 160 6 200 12" fill="none" stroke="var(--muted)" stroke-opacity=".25" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round" /></svg>
          <p class="m-0 text-[.8rem] text-faint">{what}</p>
        </div>
      {/each}
    </div>
  {/if}

  <div class="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
    {#if hasTraffic}<StatTile label="Page views" series={t.pageViews} />{/if}
    {#if hasTraffic}<StatTile label="Downloads" series={c.downloads} note="Counting per day started with this dashboard" />{/if}
    {#if level === 1}<StatTile label="New subscribers" series={c.signups} />{/if}
    <StatTile label="Messages" series={c.messages} />
    <StatTile label="Applications" series={c.applications} />
    {#if hasTraffic && t.threats.some(Boolean)}<StatTile label="Threats blocked" series={t.threats} upIsGood={false} />{/if}
  </div>

  <div class="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
    <section class={card}>
      <h2 class="mb-4 text-[1.05rem]">Downloads by file</h2>
      <BarList rows={c.downloadFiles} unit="downloads" empty="No downloads in this range yet." />
    </section>
    {#if hasTraffic}
      <section class={card}>
        <h2 class="mb-4 text-[1.05rem]">Top countries <span class="text-[.8rem] font-normal text-faint">by requests</span></h2>
        <BarList rows={t.countries} unit="requests" empty="No traffic in this range yet." />
      </section>
    {/if}
    <section class={cn(card, !hasTraffic && 'lg:col-span-1', hasTraffic && 'lg:col-span-2')}>
      <h2 class="mb-3 text-[1.05rem]">Latest activity</h2>
      {#if activity.length}
        <ul class="m-0 list-none p-0">
          {#each activity as a}
            <li class="border-t border-border first:border-t-0">
              <button type="button" onclick={() => onselect(a.tab)} class="flex w-full cursor-pointer items-baseline gap-3 py-2.5 text-left hover:text-accent">
                <span class="w-[92px] flex-none font-mono text-[.72rem] uppercase text-faint max-sm:w-[78px]">{a.kind}</span>
                <span class="min-w-0 flex-1 truncate text-[.92rem]">{a.text}</span>
                <span class="flex-none text-[.78rem] text-faint max-sm:hidden">{when(a.at)}</span>
              </button>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="m-0 text-[.9rem] text-faint">Nothing yet.</p>
      {/if}
    </section>
  </div>
</div>
