<script>
  /** A tiny trend line for a stat tile: muted line, the latest point in lime. Decorative (the tile states the number). */
  let { values = [], width = 120, height = 32 } = $props();
  const max = $derived(Math.max(1, ...values));
  const x = (i) => (values.length < 2 ? width / 2 : (i / (values.length - 1)) * (width - 6) + 3);
  const y = (v) => height - 4 - (v / max) * (height - 8);
  const d = $derived(values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(''));
</script>

<svg {width} {height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" class="block overflow-visible">
  <path {d} fill="none" stroke="var(--muted)" stroke-opacity=".55" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" />
  {#if values.length}<circle cx={x(values.length - 1)} cy={y(values.at(-1))} r="3" fill="var(--accent)" stroke="var(--surface)" stroke-width="2" />{/if}
</svg>
