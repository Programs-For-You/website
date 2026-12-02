<script>
  import { cn } from '#lib/cn.js';
  /** A small pill tag. tone: 'neutral' | 'soon' (amber) | 'ok' (brand green) */
  let { tone = 'neutral', class: cls = '', children, ...rest } = $props();
</script>

<span
  class={cn(
    'inline-flex h-6 items-center rounded-full px-2.5 text-[.75rem] leading-none font-semibold tracking-[-.005em]',
    tone === 'soon' ? 'bg-warn-soft text-warn' : tone === 'ok' ? 'bg-accent-soft text-accent' : 'bg-surface-2 text-ink',
    cls
  )}
  {...rest}>{@render children?.()}</span>
