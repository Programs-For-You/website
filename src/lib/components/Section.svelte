<script>
  import { cn } from '#lib/cn.js';
  import Container from './Container.svelte';
  /**
   * A full-bleed page band with generous, fluid spacing.
   * tone: 'light' (white, default) | 'gray' (Apple's #f5f5f7) | 'dark' (black). soft = tone 'gray', dark = tone 'dark'.
   * tight = much less space above.  narrow / center / class style the Container inside; sectionClass styles the <section>.
   */
  let { tone, soft = false, dark = false, tight = false, narrow = false, center = false, class: cls = '', sectionClass = '', children, ...rest } = $props();
  const t = $derived(tone ?? (dark ? 'dark' : soft ? 'gray' : 'light'));
</script>

<section
  class={cn(tight ? 'pt-4 pb-[clamp(72px,8vw,120px)]' : 'section-y', t === 'gray' && 'theme-gray', t === 'dark' && 'theme-dark', sectionClass)}
  {...rest}>
  <Container {narrow} class={cn(center && 'text-center', cls)}>
    {@render children?.()}
  </Container>
</section>
