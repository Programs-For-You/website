<script>
  import '../app.css';
  import { onMount } from 'svelte';
  import { onNavigate, afterNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import Header from '#lib/components/Header.svelte';
  import Footer from '#lib/components/Footer.svelte';
  import { startSmoothScroll, getLenis } from '#lib/motion/smooth.js';
  import { initReveal, stopReveal } from '#lib/motion/reveal.js';
  import { loadGsap } from '#lib/motion/gsap.js';
  import { DARK_HERO } from '#lib/chrome.js';
  import { organization, website } from '#lib/seo.js';
  // Who we are and what the site is: on every page, for search and answer engines.
  const siteLd = [organization(), website()].map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}<\/script>`).join('');

  let { children } = $props();
  const here = $derived(page.url.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/');
  const hasHero = $derived(DARK_HERO.includes(here));
  // The admin dashboard is its own app: no site header or footer (it has its own sidebar), and its original theme.
  const bare = $derived(here === '/admin' || here.startsWith('/admin/'));

  // Page-to-page view transition (styles in app.css), where the browser supports it.
  onNavigate((navigation) => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });

  // Rescan scroll reveals after every page change (and once on first load).
  afterNavigate(() => { initReveal(); });

  onMount(() => {
    let stop = () => {};
    startSmoothScroll()
      .then((s) => (stop = s))
      .catch(() => document.documentElement.classList.remove('js-motion'));
    // Failsafe: if the motion code hasn't loaded (or a headline was never split) after 4 seconds, show everything
    // without animation instead of leaving it hidden.
    let gsapReady = false;
    loadGsap().then(() => (gsapReady = true)).catch(() => {});
    const failsafe = setTimeout(() => {
      if (!gsapReady) document.documentElement.classList.remove('js-motion');
      document.querySelectorAll('[data-lines]:not(.is-split)').forEach((el) => el.classList.add('is-split'));
    }, 4000);
    return () => { clearTimeout(failsafe); stop(); stopReveal(); };
  });
</script>

<svelte:head>{@html siteLd}</svelte:head>

<div>
  <a class="absolute -left-[9999px] focus:top-3 focus:left-4 focus:z-[200] focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2" href="#main">Skip to content</a>
  {#if bare}
    <main id="main" class="theme-admin min-h-dvh">{@render children()}</main>
  {:else}
    <Header />
    <main id="main" class="page-sheet {hasHero ? '' : 'pt-12'}">
      {@render children()}
    </main>
    <Footer />
  {/if}
</div>
