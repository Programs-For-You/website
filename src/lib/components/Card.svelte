<script>
  import { cn } from '#lib/cn.js';
  /**
   * A rounded tile (28px) in the band's surface colour. Pass tag="a" href="..." to make the whole card a link
   * (it lifts on hover and presses in on click). It fades up into view on scroll; reveal={false} turns that off.
   */
  let { tag = 'div', reveal = true, class: cls = '', children, ...rest } = $props();
</script>

<svelte:element this={tag} data-reveal={reveal ? '' : undefined}
  class={cn('rounded-card-lg bg-surface p-7 desktop:p-10', tag === 'a' && 'text-ink no-underline transition-[box-shadow,translate,scale,border-color] duration-500 ease-spring hover-fine:-translate-y-1 hover-fine:shadow-lift active:scale-[.985] active:duration-150', cls)} {...rest}>
  {@render children?.()}
</svelte:element>
