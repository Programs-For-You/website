<script>
  import { cn } from '#lib/cn.js';
  /** The small label above a heading, Apple-style: short, semibold, in the brand colour. */
  let { class: cls = '', children, ...rest } = $props();
</script>

<p class={cn('mb-0 w-fit text-[clamp(1.0625rem,1rem+.3vw,1.3125rem)] leading-tight font-semibold tracking-[-.015em] text-accent', cls)} {...rest}>{@render children?.()}</p>
