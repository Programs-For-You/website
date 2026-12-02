<script>
  import { cn } from '#lib/cn.js';
  /**
   * Apple-style pill buttons. Colours come from the band the button sits in (light or .theme-dark).
   * variant: 'solid' (filled brand pill)                  aliases 'primary', 'notch', 'accent' ('notch'/'accent' are a size larger)
   *          'outline' (bordered pill, fills on hover)    alias 'ghost'
   *          'light' (quiet grey pill)
   *          'link' (text link with a › that nudges on hover, like "Learn more ›")
   * size: 'md' | 'sm' | 'lg'.   block = full width.
   * Pass href for a link; without href it is a <button type="button"> unless you pass type.
   * tag="span" gives a non-clickable look-alike (use with aria-disabled="true" for "Coming soon").
   * Inline <svg> icons inside are sized 16px. Every button presses in with a spring when clicked.
   */
  let { href, tag, variant = 'solid', size = 'md', tone, block = false, class: cls = '', children, ...rest } = $props();

  const v = $derived({ primary: 'solid', accent: 'solid', notch: 'solid', ghost: 'outline' }[variant] ?? variant);
  const sz = $derived(variant === 'notch' || variant === 'accent' ? (size === 'sm' ? 'md' : 'lg') : size);
  const el = $derived(tag ?? (href ? 'a' : 'button'));

  const base = 'press group relative inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-normal no-underline select-none [&_svg]:size-4 [&_svg]:shrink-0 aria-disabled:pointer-events-none aria-disabled:opacity-40 disabled:pointer-events-none disabled:opacity-40 [transition:background-color_.25s,color_.25s,border-color_.25s,scale_.5s_var(--spring)]';
  const sizes = { sm: 'h-9 px-4 text-[.875rem] tracking-[-.01em]', md: 'h-11 px-[22px] text-[1.0625rem] tracking-[-.015em]', lg: 'h-[52px] px-7 text-[1.0625rem] tracking-[-.015em]' };
  const classes = $derived(cn(
    base,
    v !== 'link' && ['rounded-full', sizes[sz] ?? sizes.md],
    v === 'solid' && 'bg-accent text-accent-ink hover-fine:bg-accent-hover',
    v === 'outline' && 'border border-accent text-accent hover-fine:bg-accent hover-fine:text-accent-ink',
    v === 'light' && 'bg-surface-2 text-ink hover-fine:bg-border-strong',
    v === 'link' && 'gap-1 text-[1.0625rem] text-accent hover-fine:underline hover-fine:underline-offset-[.18em]',
    block && 'w-full',
    cls
  ));
</script>

{#snippet inner()}
  {@render children?.()}
  {#if v === 'link'}<span class="inline-block transition-transform duration-300 ease-spring group-hover-fine:translate-x-[3px]" aria-hidden="true">›</span>{/if}
{/snippet}

{#if el === 'a'}
  <a {href} class={classes} {...rest}>{@render inner()}</a>
{:else if el === 'button'}
  <button type="button" class={classes} {...rest}>{@render inner()}</button>
{:else}
  <svelte:element this={el} class={classes} {...rest}>{@render inner()}</svelte:element>
{/if}
