<!-- © 2026 Programs For You. All rights reserved. -->
<script>
  import { onMount } from 'svelte';
  import SubscribeForm from './SubscribeForm.svelte';
  import Button from './Button.svelte';
  import Container from './Container.svelte';
  import AgreeBox from './AgreeBox.svelte';
  import Icon from './apphero/Icon.svelte';
  import { gate } from '#lib/agree.svelte.js';
  import { SCHEDULE_LAUNCH, MAC_APP, WINDOWS_APP } from '#lib/config.js';
  /** Countdown to the School Schedule 1.0.0 launch (Mac and Windows), on the home and School Schedule pages.
   *  After the launch time it shows the Mac and Windows downloads instead. Set the date in config.js → SCHEDULE_LAUNCH. */
  const target = new Date(SCHEDULE_LAUNCH.at).getTime();
  // 0 once launched. Otherwise null until mounted: the boxes show "--" until the browser fills in the time,
  // so the box keeps the same height (no jump) when the numbers appear.
  let left = $state(Date.now() >= target ? 0 : null);

  onMount(() => {
    const tick = () => (left = Math.max(0, target - Date.now()));
    tick();
    if (left === 0) return;
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  });

  const LABELS = ['Days', 'Hours', 'Minutes', 'Seconds'];
  const parts = $derived(
    left === null ? LABELS.map((l) => [l, null]) : [
      ['Days', Math.floor(left / 864e5)],
      ['Hours', Math.floor(left / 36e5) % 24],
      ['Minutes', Math.floor(left / 6e4) % 60],
      ['Seconds', Math.floor(left / 1e3) % 60]
    ]
  );
</script>

<section class="pb-4">
  <Container class="max-w-[calc(1100px+2*var(--gutter))]">
    <div class="rounded-[20px] border border-border bg-surface p-6 text-center max-[420px]:px-4">
      <p class="m-0 font-mono text-mono uppercase text-muted">School Schedule {SCHEDULE_LAUNCH.version} · Mac and Windows</p>
      {#if left === 0}
        <p class="mt-3 mb-0 text-subheading">It’s here. Version {SCHEDULE_LAUNCH.version} is out now.</p>
        <div class="mx-auto mt-5 flex max-w-[560px] flex-wrap justify-center gap-3">
          <Button href={MAC_APP.file.replace('/downloads/', '/get/')} download onclick={gate}><Icon name="download" class="size-[18px]" /> Download for Mac</Button>
          <Button href={WINDOWS_APP.fileX64} download onclick={gate}><Icon name="download" class="size-[18px]" /> Download for Windows</Button>
          <AgreeBox class="mt-1" />
        </div>
        <p class="mt-3 mb-0 text-[.85rem] text-faint">Free · Mac {MAC_APP.size} · Windows {WINDOWS_APP.size} · <a href="/programs-for-you#windows">Windows on ARM and install steps</a></p>
        <div class="mt-6 border-t border-border pt-5"><SubscribeForm label="Get notified when it updates" /></div>
      {:else}
        <p class="mt-1 mb-4 text-muted">Launches {SCHEDULE_LAUNCH.label}</p>
        <div class="flex justify-center gap-3 max-[420px]:gap-2" role="timer" aria-label="Time until School Schedule {SCHEDULE_LAUNCH.version} launches">
          {#each parts as [label, n]}
            <div class="min-w-[72px] rounded-xl border border-border bg-bg-soft px-3 py-3 max-[420px]:min-w-[60px] max-[420px]:px-2">
              <div class="text-[clamp(1.6rem,5vw,2.2rem)] font-semibold tabular-nums leading-none">{n === null ? '--' : String(n).padStart(2, '0')}</div>
              <div class="mt-1.5 text-[.75rem] uppercase text-faint">{label}</div>
            </div>
          {/each}
        </div>
        <div class="mt-6 border-t border-border pt-5"><SubscribeForm label="Get an email when it launches" /></div>
      {/if}
    </div>
  </Container>
</section>
