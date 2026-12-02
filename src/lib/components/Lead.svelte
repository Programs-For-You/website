<script>
  import { cn } from '#lib/cn.js';
  /** The intro paragraph under a heading. */
  let { center = false, class: cls = '', children, ...rest } = $props();
</script>

<p class={cn('max-w-[720px] text-lead text-muted', center && 'mx-auto', cls)} {...rest}>{@render children?.()}</p>
