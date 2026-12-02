<script>
  import { onMount } from 'svelte';
  import Container from './Container.svelte';
  import ShaderBackdrop from './ShaderBackdrop.svelte';
  import { lines } from '#lib/motion/actions.js';
  import { loadGsap, reducedMotion } from '#lib/motion/gsap.js';

  /**
   * The home-page hero, Apple-style: a black band with a small label, a huge centered headline that rises line by line,
   * the intro, the buttons, and then the product picture (the `media` snippet) below.
   * A soft glow of the brand's flowing colour sits behind the headline. As you scroll away, the words drift up and fade.
   * Snippets: `actions` = the buttons, `note` = the small label above the headline, `media` = the picture.
   */
  let { title, text = '', actions, note, media, class: cls = '' } = $props();
  let section = $state(), content = $state(), buttons = $state(), glow = $state();

  onMount(() => {
    if (reducedMotion()) return;
    let ctx, cancelled = false;
    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        gsap.fromTo(glow, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 2.2, ease: 'expo.out' });
        gsap.fromTo(buttons, { opacity: 0, y: 16, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, delay: 0.55, ease: 'expo.out', clearProps: 'filter' });
        gsap.to(content, {
          opacity: 0, y: -80, scale: 0.96, ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: '45% top', scrub: true }
        });
      }, section);
    });
    return () => { cancelled = true; ctx?.revert(); };
  });
</script>

<section bind:this={section} class="theme-dark relative isolate overflow-clip pt-[clamp(120px,14vw,190px)] {cls}">
  <div bind:this={glow} class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[900px] opacity-0 [mask-image:radial-gradient(60%_55%_at_50%_30%,#000_10%,transparent_75%)]" aria-hidden="true">
    <div class="absolute inset-0 opacity-70"><ShaderBackdrop tone="night" scale={0.4} /></div>
  </div>
  <div bind:this={content} class="origin-[50%_0%]">
    <Container class="flex flex-col items-center text-center">
      {#if note}<p class="mb-4 text-[clamp(1.0625rem,1rem+.4vw,1.5rem)] font-semibold tracking-[-.015em] text-accent">{@render note()}</p>{/if}
      <h1 class="mb-0 max-w-[14ch] text-display" data-lines use:lines>{title}</h1>
      {#if text}<p class="mx-auto mt-6 mb-0 max-w-[640px] text-lead text-muted" data-lines use:lines={{ delay: 0.25 }}>{text}</p>{/if}
      <div bind:this={buttons} class="mt-9 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">{@render actions?.()}</div>
    </Container>
  </div>
  {#if media}<div class="pt-[clamp(56px,7vw,96px)] pb-[clamp(72px,9vw,140px)]">{@render media()}</div>{/if}
</section>
