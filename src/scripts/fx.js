// Pro effects: scroll progress, cursor spotlight, 3D tilt, magnetic buttons.
import { gsap } from 'gsap';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Scroll progress bar
const bar = document.createElement('div');
bar.className = 'fx-progress';
bar.setAttribute('aria-hidden', 'true');
document.body.appendChild(bar);
const setBar = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
};
addEventListener('scroll', setBar, { passive: true });
setBar();

if (fine && !reduce) {
  const cards = document.querySelectorAll('.card--dark, .card--light, .card--glass');
  cards.forEach((el) => {
    el.classList.add('fx-glass', 'fx-tilt');
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
      el.classList.add('is-tilting');
      el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 6}deg) translateZ(0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-tilting');
      el.style.transform = '';
    });
  });

  // Magnetic buttons
  document.querySelectorAll('.btn, .nav-cta').forEach((el) => {
    el.classList.add('fx-magnet');
    const mx = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
    const my = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      mx((e.clientX - (r.left + r.width / 2)) * 0.25);
      my((e.clientY - (r.top + r.height / 2)) * 0.35);
    });
    el.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
}

// ---------------------------------------------------------------------
// Scroll-driven motion (shares the single Lenis + GSAP instance)
// ---------------------------------------------------------------------
import { gsap as G, ScrollTrigger as ST, reduce as noMotion } from './scroll.js';

if (!noMotion) {
  // 1. Marquee: drifts constantly, direction + speed follow scroll velocity.
  const track = document.querySelector('[data-track]');
  if (track) {
    let x = 0, boost = 0, dir = -1;
    const half = () => track.scrollWidth / 2;
    ST.create({ onUpdate: (s) => { boost = Math.min(Math.abs(s.getVelocity()) / 90, 14); dir = s.direction === 1 ? -1 : 1; } });
    G.ticker.add(() => {
      x += dir * (0.8 + boost);
      boost *= 0.92;
      if (x <= -half()) x += half();
      if (x > 0) x -= half();
      track.style.transform = `translate3d(${x}px,0,0)`;
    });
  }

  // 2. Parallax + zoom on photos inside cards
  document.querySelectorAll('.builds img, .about img').forEach((img) => {
    G.fromTo(img, { scale: 1.22, yPercent: -7 }, {
      scale: 1.02, yPercent: 7, ease: 'none',
      scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // 3. Staggered rise for grids, tag rows and section heads
  const stagger = (sel, from) => ST.batch(sel, {
    start: 'top 88%', once: true,
    onEnter: (els) => G.fromTo(els, { y: from, opacity: 0, rotateX: -8 }, { y: 0, opacity: 1, rotateX: 0, duration: 1, ease: 'expo.out', stagger: 0.09, overwrite: true }),
  });
  G.set('.tags .tag', { opacity: 0 });
  stagger('.tags .tag', 24);

  // 4. Hero depth: circle portrait spins + shrinks, glass panes drift at different speeds
  const heroTrig = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 };
  G.to('.hero .disc', { rotate: 14, scale: 0.9, ease: 'none', scrollTrigger: heroTrig });
  G.to('.hero .chip', { yPercent: (i) => -80 - i * 40, ease: 'none', scrollTrigger: heroTrig });
  G.to('.hero .pane, .hero .ring', { yPercent: (i) => -30 - i * 25, ease: 'none', scrollTrigger: heroTrig });
  G.to('.hero .blob', { yPercent: 40, scale: 1.3, ease: 'none', scrollTrigger: heroTrig });

  // 6. Dark sections open once with a rounded glass lip
  document.querySelectorAll('.statement, .manifesto').forEach((el) => {
    G.fromTo(el, { clipPath: 'inset(4% 3% 0% 3% round 40px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.4, ease: 'expo.out', clearProps: 'clipPath',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
}

// ---------------------------------------------------------------------
// Extra smooth-scroll layer
// ---------------------------------------------------------------------
if (!noMotion) {
  // Cards ease up and scale in once (never reverses on scroll-up)
  document.querySelectorAll('.bento .card, .builds .card, .about .card').forEach((c) => {
    G.fromTo(c, { scale: 0.93, y: 60 }, { scale: 1, y: 0, duration: 1.3, ease: 'expo.out', clearProps: 'transform',
      scrollTrigger: { trigger: c, start: 'top 92%', once: true } });
  });

  // Section dots: glass indicator that tracks the current section
  const secs = [...document.querySelectorAll('main > section[id]')];
  if (secs.length) {
    const nav = document.createElement('nav');
    nav.className = 'fx-dots'; nav.setAttribute('aria-label', 'Sections');
    const links = secs.map((s) => {
      const a = document.createElement('a'); a.href = `#${s.id}`; a.setAttribute('aria-label', s.id);
      nav.appendChild(a);
      return a;
    });
    secs.forEach((s, idx) => ST.create({ trigger: s, start: 'top 50%', end: 'bottom 50%',
      onToggle: (self) => self.isActive && links.forEach((l, j) => l.classList.toggle('is-on', j === idx)) }));
    document.body.appendChild(nav);
  }
}

// Start fetching every lazy image as soon as the page is idle so photos are ready before you scroll to them.
const warm = () => document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; img.decode?.().catch(() => {}); });
if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 2500 });
else setTimeout(warm, 1500);
