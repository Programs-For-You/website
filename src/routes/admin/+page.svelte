<script>
  import { enhance } from '$app/forms';
  import { onMount } from 'svelte';
  import Button from '#lib/components/admin/AdminButton.svelte';
  import FormMessage from '#lib/components/FormMessage.svelte';
  import BottomNav from '#lib/components/admin/BottomNav.svelte';
  import Sidebar from '#lib/components/admin/Sidebar.svelte';
  import VolunteersEditor from '#lib/components/admin/VolunteersEditor.svelte';
  import AccountsEditor from '#lib/components/admin/AccountsEditor.svelte';
  import TeamEditor from '#lib/components/admin/TeamEditor.svelte';
  import TicketCard from '#lib/components/admin/TicketCard.svelte';
  import ApplicationCard from '#lib/components/admin/ApplicationCard.svelte';
  import DownloadsPanel from '#lib/components/admin/DownloadsPanel.svelte';
  import NewsletterPanel from '#lib/components/admin/NewsletterPanel.svelte';
  import NotifyToggle from '#lib/components/admin/NotifyToggle.svelte';
  import Overview from '#lib/components/admin/Overview.svelte';
  import Avatar from '#lib/components/admin/Avatar.svelte';
  import { cn } from '#lib/cn.js';

  let { data, form } = $props();

  // Admin 1 sees every tab. Admin 2 gets the Overview, Messages, Applications and Downloads.
  // `blurb` is the line under the section title.
  const one = data.level === 1;
  const sections = [
    { id: 'overview', label: 'Overview', icon: 'overview', group: '', blurb: 'Traffic, downloads and what came in, at a glance.' },
    { id: 'tickets', label: 'Messages', icon: 'messages', group: 'Inbox', blurb: 'Contact messages. Reply by email; delete when it’s handled.' },
    { id: 'applications', label: 'Applications', icon: 'applications', group: 'Inbox', blurb: 'People who applied to join the team.' },
    { id: 'downloads', label: 'Downloads', icon: 'downloads', group: 'App', blurb: 'How often each file was downloaded.' },
    ...(one ? [{ id: 'newsletter', label: 'Newsletter', icon: 'newsletter', group: 'App', blurb: 'Write to everyone on the email list.', action: 'Write newsletter' }] : []),
    ...(one ? [{ id: 'people', label: 'Team page', icon: 'team', group: 'People', blurb: 'Who shows on the Team page, in order.', action: 'Add someone' }] : []),
    ...(one ? [{ id: 'volunteers', label: 'Volunteers', icon: 'volunteers', group: 'People', blurb: 'Volunteers and whether they’re listed on /volunteers.', action: 'Add volunteer' }] : []),
    ...(one ? [{ id: 'accounts', label: 'Accounts', icon: 'accounts', group: 'Admin', blurb: 'Who can log in here, and access requests from Google sign-in.', action: 'Add person' }] : [])
  ];
  // `action` above = the tab's one main action: a button in the header (a floating + button on phones) that opens its pop-up.
  let adding = $state(false);
  const me = { name: data.meName, email: data.meEmail, avatar: data.meAvatar };
  const TABS = sections.map((s) => s.id);
  let tab = $state(TABS[0]);
  // When /admin is installed as an app (PWA), the tabs become a floating bottom bar, like a phone app.
  // ?nav=1 shows it in a normal browser tab too, for trying it out.
  let standalone = $state(false);
  // Installed app: the bar shows the first 4 sections, a "+" holds the rest, and a gear (top right) opens settings.
  const primary = $derived(standalone ? sections.slice(0, 4) : sections);
  const more = $derived(standalone ? sections.slice(4) : []);
  let settingsOpen = $state(false);
  onMount(() => {
    // Notifications open /admin?tab=tickets or ?tab=applications.
    const want = new URLSearchParams(location.search).get('tab');
    if (TABS.includes(want)) tab = want;
    navigator.serviceWorker?.register('/admin-sw.js', { scope: '/admin' }).catch(() => {});
    const mq = matchMedia('(display-mode: standalone)');
    const update = () => { standalone = mq.matches || navigator.standalone === true || new URLSearchParams(location.search).has('nav'); };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  });

  const alerts = $derived({ accounts: data.requests.length, applications: data.applications.filter((a) => !a.read_at).length });
  const current = $derived(sections.find((s) => s.id === tab));
  const counts = $derived({ people: data.people.length, tickets: data.tickets.length, applications: data.applications.length, volunteers: data.volunteers.length, accounts: data.users.length, newsletter: data.subscribers.filter((s) => !s.unsubscribed).length, downloads: data.downloads.reduce((n, d) => n + d.count, 0) });
  const pick = (id) => { tab = id; adding = false; settingsOpen = false; scrollTo({ top: 0 }); };
  const tabCls = (on) => cn('flex-none whitespace-nowrap rounded-full border px-4 py-2 text-[.9rem] font-semibold backdrop-blur-xl transition-[background,color] duration-300', on ? 'glass-chip border-white/15 text-ink' : 'border-white/10 bg-white/[.03] text-muted');
</script>

<svelte:head>
  <title>Admin · Programs For You</title>
  <meta name="robots" content="noindex, nofollow">
  <link rel="manifest" href="/admin.webmanifest">
</svelte:head>


<section class={cn('spatial min-h-dvh px-4 pt-4 lg:px-5 lg:pt-5', standalone ? 'pb-36' : 'pb-12')}>
  <div class="spatial-glow" aria-hidden="true"></div>
  <div class={cn('mx-auto', data.authed && !standalone ? 'max-w-[1720px]' : 'max-w-[820px]')}>
    {#if data.authed}
      <div class={cn(!standalone && 'lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-8')}>
      {#if !standalone}<div class="max-lg:hidden" aria-hidden="true"></div><Sidebar class="max-lg:hidden" {sections} {counts} {alerts} {me} active={tab} onselect={pick} />{/if}
      <div class={cn('min-w-0 lg:pt-6 lg:pr-3', !['people', 'accounts', 'volunteers', 'overview'].includes(tab) && 'max-w-[820px]')}>
      {#if standalone}
        <button type="button" class="fixed top-[calc(16px+env(safe-area-inset-top))] right-3 z-[102] grid size-11 cursor-pointer place-items-center rounded-full border border-border-strong bg-bg text-ink" aria-label="Settings" aria-expanded={settingsOpen} onclick={() => (settingsOpen = !settingsOpen)}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-[22px]" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.493 7.493 0 0 0-.986.57c-.166.115-.334.126-.45.083L6.3 5.508a1.875 1.875 0 0 0-2.282.819l-.922 1.597a1.875 1.875 0 0 0 .432 2.385l.84.692c.095.078.17.229.154.43a7.598 7.598 0 0 0 0 1.139c.015.2-.059.352-.153.43l-.841.692a1.875 1.875 0 0 0-.432 2.385l.922 1.597a1.875 1.875 0 0 0 2.282.818l1.019-.382c.115-.043.283-.031.45.082.312.214.641.405.985.57.182.088.277.228.297.35l.178 1.071c.151.904.933 1.567 1.85 1.567h1.844c.916 0 1.699-.663 1.85-1.567l.178-1.072c.02-.12.114-.26.297-.349.344-.165.673-.356.985-.57.167-.114.335-.125.45-.082l1.02.382a1.875 1.875 0 0 0 2.28-.819l.923-1.597a1.875 1.875 0 0 0-.432-2.385l-.84-.692c-.095-.078-.17-.229-.154-.43a7.614 7.614 0 0 0 0-1.139c-.016-.2.059-.352.153-.43l.84-.692c.708-.582.891-1.59.433-2.385l-.922-1.597a1.875 1.875 0 0 0-2.282-.818l-1.02.382c-.114.043-.282.031-.449-.083a7.49 7.49 0 0 0-.985-.57c-.183-.087-.277-.227-.297-.348l-.179-1.072a1.875 1.875 0 0 0-1.85-1.567h-1.843ZM12 15.75a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5Z" /></svg>
        </button>
      {:else}
        <!-- phones and tablets: the sidebar is hidden, so a small glass bar with the logo and Log out sits at the top -->
        <div class="glass sticky top-3 z-20 mb-6 flex items-center justify-between gap-3 rounded-[22px] py-2 pr-2 pl-4 lg:hidden">
          <a href="/" class="flex items-center gap-2 text-ink no-underline" title="Go to the website">
            <img src="/assets/img/logo.svg" alt="" width="24" height="24" class="size-6"><span class="text-[.95rem] font-semibold">Admin</span>
          </a>
          <div class="flex items-center gap-2.5">
            <a href="/account" title={`${me.name} · ${me.email}`} aria-label="Your account"><Avatar src={me.avatar} name={me.name || me.email} class="size-9" /></a>
            <form method="POST" action="?/logout" use:enhance><Button type="submit" variant="outline" size="sm">Log out</Button></form>
          </div>
        </div>
      {/if}
      <!-- Always mounted (it asks for notification permission on first open); in the installed app it lives in the settings panel. -->
      <div class={cn(standalone && 'fixed top-[calc(72px+env(safe-area-inset-top))] right-3 left-3 z-[102] mx-auto max-w-[420px] flex-col gap-4 rounded-[20px] border border-border-strong bg-bg p-4 shadow-[0_10px_30px_rgba(0,0,0,.15)]', standalone && (settingsOpen ? 'flex' : 'hidden'))}>
        <NotifyToggle vapidKey={data.vapidKey} />
        {#if standalone}
          <div class="flex items-center justify-between gap-3 border-t border-border pt-4">
            <a href="/account" class="text-[.9rem]">Your account</a>
            <form method="POST" action="?/logout" use:enhance><Button type="submit" variant="outline" size="sm">Log out</Button></form>
          </div>
        {/if}
      </div>
      <header class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="m-0 mb-2 font-mono text-mono uppercase text-accent">{current?.group || 'Admin'}</p>
          <h1 class="m-0 text-[clamp(1.75rem,3vw,2.5rem)] leading-tight">{current?.label}</h1>
          {#if current?.blurb}<p class="mt-1.5 mb-0 text-muted">{current.blurb}</p>{/if}
        </div>
        {#if current?.action}
          <button type="button" onclick={() => (adding = true)} class="glass-chip flex cursor-pointer items-center gap-2 rounded-full border border-accent/50 bg-accent-soft py-2.5 pr-5 pl-4 text-[.95rem] font-semibold text-ink transition-colors hover:border-accent hover:bg-accent/25 max-lg:hidden">
            <svg viewBox="0 0 24 24" class="size-[18px] text-accent" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>{current.action}
          </button>
        {/if}
      </header>
      <FormMessage text={form?.message ?? ''} kind="ok" />
      <FormMessage text={form?.error ?? ''} />

      <div class={cn('-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]', standalone ? 'hidden' : 'lg:hidden')}>
        {#each sections as s (s.id)}
          <button type="button" aria-pressed={tab === s.id} class={tabCls(tab === s.id)} onclick={() => pick(s.id)}>
            {s.label}{#if alerts[s.id]} <span class="ml-1 rounded-full bg-accent px-1.5 text-[.75rem] text-accent-ink">{alerts[s.id]}</span>{:else if counts[s.id] !== undefined} <span class="opacity-70">({counts[s.id]})</span>{/if}
          </button>
        {/each}
      </div>

      {#if tab === 'overview'}
        <Overview overview={data.overview} tickets={data.tickets} applications={data.applications} subscribers={data.subscribers} requests={data.requests} level={data.level} onselect={pick} />
      {:else if tab === 'people'}
        <TeamEditor people={data.people} {standalone} bind:adding />
      {:else if tab === 'volunteers'}
        <VolunteersEditor volunteers={data.volunteers} bind:adding />
      {:else if tab === 'accounts'}
        <AccountsEditor users={data.users} requests={data.requests} me={data.me} bind:adding />
      {:else if tab === 'newsletter'}
        <NewsletterPanel subscribers={data.subscribers} bind:adding />
      {:else if tab === 'downloads'}
        <DownloadsPanel downloads={data.downloads} counts={data.overview.counts} range={data.overview.range} />
      {:else if tab === 'tickets'}
        {#each data.tickets as t (t.id)}<TicketCard ticket={t} />{:else}<p class="text-muted">No messages yet.</p>{/each}
      {:else}
        {#each data.applications as a (a.id)}<ApplicationCard application={a} canAdd={data.level === 1} />{:else}<p class="text-muted">No applications yet.</p>{/each}
      {/if}
      </div>
      </div>
    {/if}
  </div>
</section>

{#if data.authed && current?.action}
  <!-- phones and tablets: the tab's main action as a floating + button (above the tab bar in the installed app) -->
  <button type="button" onclick={() => (adding = true)} aria-label={current.action} title={current.action}
    class={cn('fixed right-4 z-40 grid size-14 cursor-pointer place-items-center rounded-full bg-accent text-accent-ink shadow-[0_14px_30px_-8px_rgba(0,0,0,.75),inset_0_1px_0_rgba(255,255,255,.45)] transition-transform active:scale-95 lg:hidden',
      standalone ? 'bottom-[calc(104px+env(safe-area-inset-bottom))]' : 'bottom-[calc(20px+env(safe-area-inset-bottom))]')}>
    <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
  </button>
{/if}

{#if data.authed && standalone}
  <BottomNav items={primary} {more} active={tab} onselect={pick} />
{/if}
