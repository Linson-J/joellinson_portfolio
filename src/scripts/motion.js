// Page-wide scroll motion. Elements opt in with data attributes:
//   data-split="lines"     headings/body: each line slides up out of a mask
//   data-reveal="fade"     fade + rise
//   data-reveal-img        rounded clip-path wipe upward, inner img/video settles from 1.12 scale
//   data-parallax="0.15"   drifts vertically while scrolling (fraction of its height; negative = up)
//   data-delay="0.2"       extra delay for any of the above
//   data-onload            plays on load (after the intro film), not on scroll
import { gsap, ScrollTrigger, SplitText, reduce } from './scroll.js';

const html = document.documentElement;
const introPending = () => html.classList.contains('intro-play') && document.querySelector('[data-intro]');
const introDone = new Promise((resolve) => {
  if (!introPending()) return resolve();
  window.addEventListener('intro:done', () => resolve(), { once: true });
});
const delayOf = (el) => parseFloat(el.dataset.delay || 0);

function onEnter(el, play) {
  if (el.hasAttribute('data-onload')) introDone.then(play);
  else ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: play });
}

function splits() {
  gsap.utils.toArray('[data-split]').forEach((el) => {
    if (reduce) return onEnter(el, () => gsap.to(el, { opacity: 1, duration: 0.4 }));
    let played = false;
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        gsap.set(el, { opacity: 1 });
        if (played) return;
        gsap.set(self.lines, { yPercent: 105 });
        onEnter(el, () => {
          played = true;
          gsap.to(self.lines, { yPercent: 0, duration: 1.1, stagger: 0.09, ease: 'power3.out', delay: delayOf(el) });
        });
      },
    });
  });
}

function fades() {
  gsap.utils.toArray('[data-reveal="fade"]').forEach((el) => {
    onEnter(el, () =>
      gsap.to(el, reduce
        ? { opacity: 1, duration: 0.4, delay: delayOf(el) }
        : { opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: delayOf(el), startAt: { y: 28 } }),
    );
  });
}

function imageReveals() {
  if (reduce) return;
  gsap.utils.toArray('[data-reveal-img]').forEach((el) => {
    const inner = el.querySelector('img, video');
    onEnter(el, () => {
      gsap.to(el, { clipPath: `inset(0% 0 0 0 round ${getComputedStyle(el).borderTopLeftRadius || '0px'})`, duration: 1.3, ease: 'power3.inOut', delay: delayOf(el) });
      if (inner) gsap.fromTo(inner, { scale: 1.12 }, { scale: 1, duration: 1.8, ease: 'power3.out', delay: delayOf(el) });
    });
  });
}

function parallax() {
  if (reduce) return;
  gsap.utils.toArray('[data-parallax]').forEach((el) => {
    const k = parseFloat(el.dataset.parallax);
    gsap.fromTo(el, { yPercent: -k * 50 }, {
      yPercent: k * 50, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

document.fonts.ready.then(() => {
  splits();
  fades();
  imageReveals();
  parallax();
  ScrollTrigger.refresh();
});
