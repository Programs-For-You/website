<script>
  import Container from './Container.svelte';
  // Apple-style footer: light grey, small type, a directory of columns, then the legal line.
  const COLS = [
    { title: 'Apps', links: [['/programs-for-you', 'Programs For You'], ['/school-schedule', 'School Schedule'], ['/email-assistant', 'Email Assistant'], ['/screen-assistant', 'Screen Assistant'], ['/ti-84-evo-games', 'TI-84 Evo Games']] },
    { title: 'Help', links: [['/install', 'How to install'], ['/#faq', 'FAQ'], ['/contact', 'Contact us']] },
    { title: 'About us', links: [['/team', 'Team'], ['/volunteers', 'Volunteers'], ['/apply', 'Join us'], ['/brand', 'Brand kit']] }
  ];
</script>

<footer class="theme-gray print:hidden text-[.75rem] leading-[1.33] text-muted">
  <Container class="max-w-[calc(1024px+2*var(--gutter))] pt-10 pb-6">
    <p class="mb-0 border-b border-border pb-4">Programs For You is an independent developer and isn’t affiliated with Apple. All of our apps are free.</p>
    <nav class="grid grid-cols-2 gap-x-6 gap-y-8 py-8 desktop:grid-cols-3" aria-label="Footer">
      {#each COLS as c}
        <div>
          <h3 class="mb-2.5 text-[.75rem] font-semibold tracking-normal text-ink">{c.title}</h3>
          <ul class="grid gap-2">
            {#each c.links as [href, label]}<li><a {href} class="text-muted no-underline transition-colors hover:text-ink hover:underline">{label}</a></li>{/each}
          </ul>
        </div>
      {/each}
    </nav>
    <div class="flex flex-col gap-2 border-t border-border pt-4 desktop:flex-row desktop:items-center desktop:justify-between">
      <p class="mb-0">© 2026 Programs For You. All rights reserved.</p>
      <div class="flex flex-wrap items-center">
        {#each [['/terms', 'Terms of Service'], ['/privacy', 'Privacy Policy'], ['/licenses', 'Licenses']] as [href, label], i}
          {#if i}<span class="mx-2 h-3 w-px bg-border-strong" aria-hidden="true"></span>{/if}
          <a {href} class="text-ink/80 no-underline hover:underline">{label}</a>
        {/each}
      </div>
    </div>
  </Container>
</footer>
