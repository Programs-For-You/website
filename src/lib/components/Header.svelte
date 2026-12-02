<script>
  import { page } from '$app/state';
  import { fly, fade } from 'svelte/transition';
  import { cubicOut, cubicIn } from 'svelte/easing';
  import { getLenis } from '#lib/motion/smooth.js';

  // Apple-style global nav: a thin frosted bar across the top. On desktop each group opens a full-width flyout
  // (on hover or click) and the page behind blurs; on phones the menu fills the screen and its links drop in one by one.
  const GROUPS = [
    { label: 'Apps', links: [
      ['/programs-for-you', 'Programs For You App', 'One download for Mac or Windows'],
      ['/school-schedule', 'School Schedule', 'Your classes, live'],
      ['/email-assistant', 'Email Assistant', 'Daily summary and one-click replies'],
      ['/screen-assistant', 'Screen Assistant', 'Help with what’s on your screen'],
      ['/ti-84-evo-games', 'TI-84 Evo Games', 'Games for your calculator']
    ] },
    { label: 'Help', links: [
      ['/install', 'How to install', 'Step by step, Mac and Windows'],
      ['/#faq', 'FAQ', 'Questions people ask'],
      ['/contact', 'Contact us', 'We answer every email']
    ] },
    { label: 'About us', links: [
      ['/team', 'Team', 'Our founders and team'],
      ['/volunteers', 'Volunteers', 'Our student volunteer teams'],
      ['/apply', 'Join us', 'Open roles']
    ] }
  ];

  let open = $state(false); // phone menu
  let openGroup = $state(null); // which desktop flyout is open
  let toggleBtn = $state(), menuEl = $state(), headerEl = $state();
  let hoverTimer;

  const here = $derived(page.url.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/');
  const groupActive = (g) => g.links.some(([href]) => href === here);
  const current = $derived(GROUPS.find((g) => g.label === openGroup));

  $effect(() => { here; open = false; openGroup = null; });
  const closeAll = (e) => { if (!headerEl?.contains(e.target)) openGroup = null; };
  const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hoverOpen = (label) => { if (!fine()) return; clearTimeout(hoverTimer); hoverTimer = setTimeout(() => (openGroup = label), openGroup ? 0 : 120); };
  const hoverClose = () => { if (!fine()) return; clearTimeout(hoverTimer); hoverTimer = setTimeout(() => (openGroup = null), 180); };

  // Phone menu open: the page behind can't be scrolled or tabbed into, and focus moves into the menu.
  // Closing it puts focus back on the menu button.
  $effect(() => {
    if (!open) return;
    const behind = [document.getElementById('main'), document.querySelector('footer')].filter(Boolean);
    behind.forEach((el) => el.setAttribute('inert', ''));
    getLenis()?.stop();
    document.documentElement.style.overflow = 'hidden';
    queueMicrotask(() => menuEl?.querySelector('a')?.focus({ preventScroll: true }));
    return () => {
      behind.forEach((el) => el.removeAttribute('inert'));
      getLenis()?.start();
      document.documentElement.style.overflow = '';
      if (!menuEl || menuEl.contains(document.activeElement) || document.activeElement === document.body) toggleBtn?.focus({ preventScroll: true });
    };
  });

  function onKey(e) {
    if (e.key !== 'Escape') return;
    if (openGroup) {
      const btn = document.querySelector(`[data-group="${openGroup}"]`);
      openGroup = null;
      btn?.focus();
    }
    if (open) { open = false; toggleBtn?.focus(); }
  }

  const navItem = 'inline-flex h-12 cursor-pointer items-center border-0 bg-transparent px-3 text-[.8125rem] tracking-[-.01em] text-ink/80 no-underline transition-colors duration-300 hover:text-ink aria-expanded:text-ink aria-[current=true]:text-ink';
</script>

<svelte:document onclick={closeAll} onkeydown={onKey} />

<header bind:this={headerEl} class="site-header theme-dark print:hidden fixed inset-x-0 top-0 z-100 bg-transparent!" onmouseleave={hoverClose} role="presentation">
  <div class="relative z-2 border-b border-white/[.08] bg-[rgb(22_22_23/.8)] backdrop-blur-[20px] backdrop-saturate-[180%] transition-colors duration-300 {openGroup ? 'bg-[rgb(22_22_23/.96)]' : ''}">
    <div class="mx-auto flex h-12 max-w-[calc(1024px+2*var(--gutter))] items-center justify-between px-gutter">
      <a href="/" aria-label="Programs For You home" class="flex h-full items-center gap-2 text-ink no-underline opacity-90 transition-opacity hover:opacity-100">
        <img class="size-[22px] flex-none" src="/assets/img/logo.svg" alt="" width="22" height="22">
        <span class="text-[.9375rem] font-semibold tracking-[-.02em]">Programs For You</span>
      </a>

      <!-- desktop -->
      <nav aria-label="Main" class="hidden items-center desktop:flex">
        {#each GROUPS as g}
          <button type="button" class={navItem} data-group={g.label} aria-haspopup="true" aria-expanded={openGroup === g.label} aria-current={groupActive(g)}
            onmouseenter={() => hoverOpen(g.label)}
            onclick={() => { clearTimeout(hoverTimer); openGroup = openGroup === g.label ? null : g.label; }}>
            {g.label}
          </button>
        {/each}
        <a href="/contact" class={navItem} aria-current={here === '/contact'} onmouseenter={hoverClose}>Contact</a>
        <a href="/programs-for-you" class="press ml-3 inline-flex h-7 items-center rounded-full bg-accent px-3.5 text-[.8125rem] text-accent-ink no-underline [transition:background-color_.25s,scale_.5s_var(--spring)] hover:bg-accent-hover" onmouseenter={hoverClose}>Download</a>
      </nav>

      <!-- phone menu button -->
      <button type="button" bind:this={toggleBtn} aria-controls="site-menu" aria-expanded={open} aria-label={open ? 'Close menu' : 'Menu'}
        class="relative -mr-2 size-11 cursor-pointer border-0 bg-transparent desktop:hidden"
        onclick={(e) => { e.stopPropagation(); open = !open; }}>
        <span class="absolute inset-x-[13px] top-1/2 h-[1.5px] rounded-full bg-ink transition-transform duration-500 ease-spring {open ? 'rotate-45' : '-translate-y-[4px]'}"></span>
        <span class="absolute inset-x-[13px] top-1/2 h-[1.5px] rounded-full bg-ink transition-transform duration-500 ease-spring {open ? '-rotate-45' : 'translate-y-[4px]'}"></span>
      </button>
    </div>
  </div>

  <!-- desktop flyout: full width, drops down from the bar -->
  {#if current}
    <div class="absolute inset-x-0 top-0 z-1 hidden overflow-hidden border-b border-white/[.08] bg-[rgb(22_22_23/.96)] backdrop-blur-[20px] desktop:block"
      onmouseenter={() => clearTimeout(hoverTimer)} role="presentation"
      in:fly={{ y: -24, duration: 420, easing: cubicOut, opacity: 1 }} out:fly={{ y: -24, duration: 240, easing: cubicIn, opacity: 0 }}>
      {#key current.label}
        <div class="mx-auto max-w-[calc(1024px+2*var(--gutter))] px-gutter pt-[88px] pb-14" in:fade={{ duration: 250, delay: 60 }}>
          <p class="mb-4 text-[.75rem] text-muted">{current.label}</p>
          <ul class="grid gap-3">
            {#each current.links as [href, label, hint], i}
              <li in:fly={{ y: -6, duration: 360, delay: 60 + i * 35, easing: cubicOut }}>
                <a {href} aria-current={here === href ? 'page' : undefined} class="group inline-flex flex-col text-ink no-underline">
                  <span class="text-[1.5rem] leading-tight font-semibold tracking-[-.02em] transition-colors group-hover:text-accent">{label}</span>
                  <span class="text-[.8125rem] text-muted">{hint}</span>
                </a>
              </li>
            {/each}
          </ul>
        </div>
      {/key}
    </div>
  {/if}
</header>

<!-- page blur behind an open desktop flyout -->
{#if current}
  <div class="print:hidden fixed inset-0 z-99 hidden bg-black/20 backdrop-blur-[18px] desktop:block" transition:fade={{ duration: 300 }} aria-hidden="true"></div>
{/if}

<!-- phone menu: fills the screen, links drop in one by one -->
{#if open}
  <div id="site-menu" bind:this={menuEl} class="theme-dark print:hidden fixed inset-0 z-99 overflow-y-auto bg-[rgb(22_22_23)]! px-[calc(var(--gutter)+8px)] pt-[76px] pb-10 desktop:hidden"
    in:fade={{ duration: 200 }} out:fade={{ duration: 200, delay: 80 }}>
    {#each GROUPS as g, gi}
      <p class="mt-8 mb-2 text-[.8125rem] text-muted first:mt-0" in:fly={{ y: -10, duration: 400, delay: 40 + gi * 60, easing: cubicOut }}>{g.label}</p>
      <div class="flex flex-col">
        {#each g.links as [href, label], i}
          <a {href} class="w-fit py-1 text-[1.75rem] leading-[1.2] font-semibold tracking-[-.025em] text-ink no-underline"
            aria-current={here === href ? 'page' : undefined}
            in:fly={{ y: -10, duration: 400, delay: 70 + gi * 60 + i * 30, easing: cubicOut }}>{label}</a>
        {/each}
      </div>
    {/each}
  </div>
{/if}
