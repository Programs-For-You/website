<script>
  import { compact, shortDay } from '#lib/admin.js';

  /**
   * One series over time: a 2px lime line with a faint wash, hairline grid, a crosshair + tooltip on hover/focus
   * (arrow keys move it), and a table view under "Show numbers". days: YYYY-MM-DD[]. values: number[]. label: what it counts.
   */
  let { days = [], values = [], label = '', height = 220 } = $props();

  let width = $state(640);
  let hover = $state(null); // index under the pointer / keyboard
  const PAD = { top: 12, right: 12, bottom: 26, left: 44 };

  // Clean y ticks: 0 and three steps of a 1/2/5 × 10^k size.
  const ticks = $derived.by(() => {
    const max = Math.max(1, ...values);
    const raw = max / 3, mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw);
    return [0, step, step * 2, step * 3];
  });
  const top = $derived(ticks.at(-1));
  const iw = $derived(Math.max(10, width - PAD.left - PAD.right));
  const ih = $derived(height - PAD.top - PAD.bottom);
  const x = (i) => PAD.left + (values.length < 2 ? iw / 2 : (i / (values.length - 1)) * iw);
  const y = (v) => PAD.top + ih - (v / top) * ih;
  const line = $derived(values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(''));
  const area = $derived(values.length ? `${line}L${x(values.length - 1)},${y(0)}L${x(0)},${y(0)}Z` : '');
  // x labels: first, middle, last (enough to place the dates; the tooltip has the rest)
  const xLabels = $derived(values.length ? [...new Set([0, Math.floor((values.length - 1) / 2), values.length - 1])] : []);

  function move(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * width;
    hover = Math.max(0, Math.min(values.length - 1, Math.round(((px - PAD.left) / iw) * (values.length - 1))));
  }
  function key(e) {
    if (!values.length) return;
    if (e.key === 'ArrowRight') hover = Math.min(values.length - 1, (hover ?? -1) + 1);
    else if (e.key === 'ArrowLeft') hover = Math.max(0, (hover ?? values.length) - 1);
    else return;
    e.preventDefault();
  }
</script>

<div class="relative" bind:clientWidth={width}>
  <svg {width} {height} viewBox={`0 0 ${width} ${height}`} class="block overflow-visible" role="img" aria-label={`${label} per day, ${shortDay(days[0] ?? '')} to ${shortDay(days.at(-1) ?? '')}`}>
    {#each ticks as t}
      <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--border)" stroke-width="1" />
      <text x={PAD.left - 8} y={y(t)} dy="0.32em" text-anchor="end" class="fill-faint text-[11px] tabular-nums">{compact(t)}</text>
    {/each}
    {#each xLabels as i}
      <text x={x(i)} y={height - 6} text-anchor={i === 0 ? 'start' : i === values.length - 1 ? 'end' : 'middle'} class="fill-faint text-[11px]">{shortDay(days[i])}</text>
    {/each}
    <path d={area} fill="var(--accent)" fill-opacity="0.1" />
    <path d={line} fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
    {#if hover !== null}
      <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + ih} stroke="var(--border-strong)" stroke-width="1" />
      <circle cx={x(hover)} cy={y(values[hover])} r="4.5" fill="var(--accent)" stroke="#1a2624" stroke-width="2" />
    {:else if values.length}
      <circle cx={x(values.length - 1)} cy={y(values.at(-1))} r="4" fill="var(--accent)" stroke="#1a2624" stroke-width="2" />
    {/if}
    <!-- hit layer: the whole plot, so the pointer only has to be near a date -->
    <rect x={PAD.left} y={PAD.top} width={iw} height={ih} fill="transparent" tabindex="0" role="slider" aria-label={`${label}: use the arrow keys to read each day`}
      aria-valuemin="0" aria-valuemax={values.length - 1} aria-valuenow={hover ?? values.length - 1}
      aria-valuetext={hover !== null ? `${shortDay(days[hover])}: ${values[hover].toLocaleString()} ${label}` : undefined}
      class="cursor-crosshair outline-none" onpointermove={move} onpointerleave={() => (hover = null)} onkeydown={key} onblur={() => (hover = null)} />
  </svg>
  {#if hover !== null}
    <div class="glass pointer-events-none absolute top-0 z-10 rounded-[14px] px-3 py-2"
      style:left={`${Math.min(Math.max(x(hover) - 70, 0), width - 140)}px`}>
      <p class="m-0 text-[1.05rem] font-semibold">{values[hover].toLocaleString()}</p>
      <p class="m-0 text-[.78rem] text-muted">{label} · {shortDay(days[hover])}</p>
    </div>
  {/if}
</div>
<details class="mt-2 text-[.85rem]">
  <summary class="cursor-pointer text-faint">Show numbers</summary>
  <div class="mt-2 max-h-56 overflow-auto rounded-[14px] border border-white/[.08] bg-black/20">
    <table class="w-full border-collapse text-left tabular-nums">
      <thead><tr class="text-faint"><th class="px-3 py-1.5 font-medium">Day</th><th class="px-3 py-1.5 text-right font-medium">{label}</th></tr></thead>
      <tbody>{#each days as d, i}<tr class="border-t border-border"><td class="px-3 py-1.5">{shortDay(d)}</td><td class="px-3 py-1.5 text-right">{values[i].toLocaleString()}</td></tr>{/each}</tbody>
    </table>
  </div>
</details>
