// Apple-style scroll reveal for every element marked data-reveal: it rises, scales up a touch and comes into focus
// from a soft blur, staggered when several enter together. Phones get a lighter version (shorter rise, no blur).
// The hidden starting state lives in app.css (applied only when JavaScript and motion are available).
import { loadGsap, reducedMotion, isDesktop } from './gsap.js';

let triggers = [];

function showAll() {
  document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-revealed'));
}

/** (Re)scan the page. Call after every navigation. */
export async function initReveal() {
  triggers.forEach((t) => t.kill());
  triggers = [];
  if (reducedMotion()) return showAll();
  const els = [...document.querySelectorAll('[data-reveal]:not(.is-revealed)')];
  if (!els.length) return;
  const { gsap, ScrollTrigger } = await loadGsap();
  const desk = isDesktop();
  triggers = ScrollTrigger.batch(els, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) =>
      gsap.fromTo(batch,
        { opacity: 0, y: desk ? 48 : 28, scale: 0.97, filter: desk ? 'blur(10px)' : 'blur(0px)' },
        {
          opacity: 1, y: 0, scale: 1, filter: 'blur(0px)',
          duration: desk ? 1.2 : 0.9, ease: 'expo.out', stagger: 0.09, overwrite: true,
          onComplete: () => batch.forEach((el) => { el.classList.add('is-revealed'); gsap.set(el, { clearProps: 'opacity,transform,filter' }); })
        })
  });
}

export function stopReveal() {
  triggers.forEach((t) => t.kill());
  triggers = [];
}
