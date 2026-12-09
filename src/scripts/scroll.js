// Shared GSAP + Lenis setup. Every script imports from here so there is one
// Lenis instance and one registered set of plugins.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Draggable } from 'gsap/Draggable';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, Draggable);

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(pointer: fine)').matches;

export let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.075, anchors: { offset: 0 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// Scroll lock for overlays (intro, menu, lightbox). Counted, so nested overlays work.
let locks = 0;
export function lockScroll() {
  if (locks++ === 0) {
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
  }
}
export function unlockScroll() {
  if (locks > 0 && --locks === 0) {
    lenis?.start();
    document.documentElement.style.overflow = '';
  }
}

export function scrollToTarget(target) {
  if (lenis) lenis.scrollTo(target, { duration: 1.4 });
  else (typeof target === 'string' ? document.querySelector(target) : target)?.scrollIntoView();
}

// Keeps focus inside an open overlay; returns a cleanup function.
export function trapFocus(container) {
  const sel = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const onKey = (e) => {
    if (e.key !== 'Tab') return;
    const items = [...container.querySelectorAll(sel)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  container.addEventListener('keydown', onKey);
  return () => container.removeEventListener('keydown', onKey);
}

export { gsap, ScrollTrigger, SplitText, Draggable };
