<script>
  import { onMount, tick } from 'svelte';
  import Seo from '#lib/components/Seo.svelte';
  import Container from '#lib/components/Container.svelte';
  import Button from '#lib/components/Button.svelte';
  import FormMessage from '#lib/components/FormMessage.svelte';
  import PageHead from '#lib/components/contact/PageHead.svelte';
  import SideCard from '#lib/components/contact/SideCard.svelte';
  import Honeypot from '#lib/components/contact/Honeypot.svelte';
  import DoneCheck from '#lib/components/contact/DoneCheck.svelte';
  import { SITE } from '#lib/config.js';
  import { savedEmail } from '#lib/emaillist.js';
  import { cn } from '#lib/cn.js';
  import { input, select, field, fieldLabel, fine, check } from '#lib/ui.js';

  // Job applications ("Join the team"). Each one is saved to the D1 database (applications table).
  const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const textarea = 'h-auto min-h-[140px] py-3 leading-normal resize-y';
  const cardCls = 'relative rounded-card-lg border border-border bg-surface p-7';
  const row = 'grid gap-x-3.5 max-[600px]:grid-cols-1';

  let form = $state();
  let done = $state();
  let msg = $state('');
  let sending = $state(false);
  let sent = $state(false);
  let doneEmail = $state('');

  // Show a message; if it's about one field, mark that field invalid, point it at the message, and focus it.
  const say = (text, el) => {
    msg = text;
    if (el) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', 'a-msg'); el.focus(); }
  };
  const clearInvalid = () => form.querySelectorAll('[aria-invalid]').forEach((el) => { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); });

  onMount(() => {
    if (savedEmail()) form.elements.email.value = savedEmail();
    const wanted = new URLSearchParams(location.search).get('department');
    if (wanted) {
      const opt = Array.from(form.elements.department.options).find((o) => o.value === wanted);
      if (opt) form.elements.department.value = opt.value;
    }
  });

  async function submit(e) {
    e.preventDefault();
    const f = form.elements;
    if (f.company.value) return; // a bot filled the hidden box
    if (sending) return; // already sending
    const email = f.email.value.trim();
    clearInvalid();
    if (!f.name.value.trim()) return say('Please type your name.', f.name);
    if (!EMAIL_OK.test(email)) return say('Please type your email so we can get back to you.', f.email);
    if (!f.grade.value) return say('Please choose your grade.', f.grade);
    if (!f.department.value) return say('Please choose a department (or “Not sure yet”).', f.department);
    if (!f['guardian-ok'].checked) return say('Please check the box about your age and parent or guardian.', f['guardian-ok']);
    if (f.why.value.trim().length < 20) return say('Please tell us a little more about why you want to join (a sentence or two).', f.why);

    sending = true;
    let ok = true;
    if (['localhost', '127.0.0.1'].includes(location.hostname)) {
      console.info('[preview] Would send job application', Object.fromEntries(new FormData(form)));
    } else {
      try {
        const r = await fetch('/api/apply', { method: 'POST', body: new FormData(form) });
        ok = r.ok;
      } catch { ok = false; }
    }
    sending = false;
    if (!ok) return say(`Your application couldn’t be sent. Please try again, or email ${SITE.contactEmail}.`);

    doneEmail = email;
    sent = true;
    msg = '';
    await tick();
    done.focus({ preventScroll: true });
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
</script>

<Seo title="Applications · Programs For You" description="Apply to volunteer with Programs For You in Development, Social Media, Advertising, or Hospitality." />

<PageHead center eyebrow="Applications" title="Join the team" lead="Want to help build free apps that make people’s days easier? Apply below. We read every application." />
<section class="pt-2 pb-18">
  <Container class="grid grid-cols-[1.6fr_1fr] items-start gap-6 max-[860px]:grid-cols-1">
    <div>
      <form class={cardCls} name="job-application" method="POST" bind:this={form} onsubmit={submit} hidden={sent} novalidate>
        <Honeypot />
        <div class={cn(row, 'grid-cols-2')}>
          <div class={field}><label class={fieldLabel} for="a-name">Name</label>
            <input class={input} id="a-name" name="name" autocomplete="name" required></div>
          <div class={field}><label class={fieldLabel} for="a-email">Email</label>
            <input class={input} id="a-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" required></div>
        </div>
        <div class={cn(row, 'grid-cols-[repeat(2,minmax(0,1fr))]')}>
          <div class={field}><label class={fieldLabel} for="a-grade">Grade</label>
            <select class={cn(input, select)} id="a-grade" name="grade" required><option value="">Choose…</option><option>9th</option><option>10th</option><option>11th</option><option>12th</option><option>Other</option></select></div>
          <div class={field}><label class={fieldLabel} for="a-dept">Department</label>
            <select class={cn(input, select)} id="a-dept" name="department" required><option value="">Choose…</option><option>Development</option><option>Social Media</option><option>Advertising</option><option>Hospitality</option><option>Not sure yet</option></select></div>
        </div>
        <div class={field}><label class={fieldLabel} for="a-why">Why do you want to join?</label>
          <textarea class={cn(input, textarea)} id="a-why" name="why" rows="5" maxlength="2000" placeholder="A few sentences about you and what you’d like to do." required></textarea></div>
        <div class={field}><label class={fieldLabel} for="a-skills">Skills or experience <span class="text-faint">(optional)</span></label>
          <textarea class={cn(input, textarea)} id="a-skills" name="skills" rows="3" maxlength="1500" placeholder="Coding, design, video, writing, clubs… anything that helps."></textarea></div>
        <label class={cn(check, 'mb-3')}><input type="checkbox" name="guardian-ok" value="yes" required><span>I’m 13 or older. If I’m under 18, a parent or guardian knows I’m applying and says it’s OK.</span></label>
        <FormMessage id="a-msg" text={msg} />
        <Button type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send application'}</Button>
        <p class={fine}>We only use this to look at your application, and only the owners of Programs For You can see it. <a href="/privacy">Privacy</a></p>
      </form>
      <div class={cn(cardCls, 'px-7 py-10 text-center focus:outline-none')} bind:this={done} hidden={!sent} tabindex="-1" role="status">
        <DoneCheck />
        <h2 class="mb-2">Application sent!</h2>
        <p>Thanks for applying. We’ll email you at <b>{doneEmail}</b> after we read it.</p>
      </div>
    </div>
    <aside class="grid gap-4">
      <SideCard title="Open roles">
        <p class="text-[.9rem] text-muted">Volunteer roles in every department. These are unpaid, student-run volunteer roles, not jobs:</p>
        <ul class="mt-2.5 grid gap-2.5">
          <li class="grid gap-0.5 text-[.9rem]"><b>Development</b><span class="text-[.85rem] text-muted">Help build and test our apps.</span></li>
          <li class="grid gap-0.5 text-[.9rem]"><b>Social Media</b><span class="text-[.85rem] text-muted">Make posts and videos about our apps.</span></li>
          <li class="grid gap-0.5 text-[.9rem]"><b>Advertising</b><span class="text-[.85rem] text-muted">Spread the word at school and online.</span></li>
          <li class="grid gap-0.5 text-[.9rem]"><b>Hospitality</b><span class="text-[.85rem] text-muted">Help people who use our apps and welcome new team members.</span></li>
        </ul>
      </SideCard>
      <SideCard title="What happens next">
        <ol class="grid list-decimal gap-1.5 pl-5 text-[.93rem] text-muted">
          <li>Send your application.</li><li>We read every one.</li><li>If it’s a fit, we email you (and a parent or guardian, if you’re under 18) to set up a quick chat.</li>
        </ol>
      </SideCard>
      <SideCard title="Questions?">
        <p class="m-0 text-[.9rem] text-muted">Email <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p>
      </SideCard>
    </aside>
  </Container>
</section>
