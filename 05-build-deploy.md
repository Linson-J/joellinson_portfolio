# 05 — Build and deploy

## Stack

| Purpose | Choice |
|---|---|
| Framework | Astro (static) |
| Animation | GSAP + ScrollTrigger + SplitText + Draggable |
| Smooth scroll | Lenis |
| Sitemap | `@astrojs/sitemap` |
| Hosting | Vercel, with your domain |

```bash
npm create astro@latest portfolio
cd portfolio
npm install gsap lenis
npx astro add sitemap
```

## Folder structure

```
portfolio/
├─ public/
│  ├─ fonts/            Satoshi (400, 700, 900), JetBrains Mono (500)
│  ├─ media/            images (webp) and loops (mp4)
│  ├─ data/contributions.json
│  ├─ grain.png, og-image.png, favicons, robots.txt, site.webmanifest
├─ src/
│  ├─ layouts/Base.astro
│  ├─ components/
│  │  ├─ SEO.astro
│  │  ├─ Nav.astro, MenuIndex.astro
│  │  ├─ IntroFilm.astro
│  │  ├─ HUD.astro            section label row + fixed timecode
│  │  ├─ Hero.astro
│  │  ├─ Statement.astro
│  │  ├─ Builds.astro, Lightbox.astro, FanCarousel.astro
│  │  ├─ Manifesto.astro
│  │  ├─ AlwaysBuilding.astro
│  │  ├─ Services.astro
│  │  ├─ About.astro
│  │  ├─ Contact.astro
│  │  ├─ Footer.astro
│  │  └─ Cursor.astro
│  ├─ content/site.json     all copy from 03-content.md
│  ├─ lib/github.js
│  ├─ scripts/              motion.js, intro.js, carousel.js, clock.js
│  ├─ styles/global.css
│  └─ pages/index.astro, 404.astro
└─ astro.config.mjs
```

## Key pieces of code

### Smooth scroll + GSAP (Base.astro)
```js
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
```

### Fixed timecode (HUD.astro)
```js
// page progress 0..1 → 00:00:00:00 over 3 minutes, 24 fps
const fmt = (p) => {
  const frames = Math.floor(p * 180 * 24);
  const f = frames % 24, s = Math.floor(frames / 24) % 60, m = Math.floor(frames / 1440);
  return `00:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}:${String(f).padStart(2,'0')}`;
};
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => (document.querySelector('[data-timecode]').textContent = fmt(self.progress)),
});
```

### Pinned manifesto
```js
const lines = gsap.utils.toArray('.manifesto-line');
const tl = gsap.timeline({
  scrollTrigger: { trigger: '.manifesto', pin: true, scrub: true, end: '+=400%' },
});
lines.forEach((el, i) => {
  if (i > 0) tl.set(lines[i - 1], { autoAlpha: 0 }).set(el, { autoAlpha: 1 });
  tl.to({}, { duration: 1 });  // hold each line
  tl.call(() => (document.querySelector('[data-step]').textContent = `0${i + 1} / 05`));
});
```

### Fan carousel (drag to spin)
```js
import { Draggable } from 'gsap/Draggable';
gsap.registerPlugin(Draggable);

const ring = document.querySelector('.fan');
const cards = ring.querySelectorAll('.fan-card');
const step = 360 / cards.length;
cards.forEach((c, i) => gsap.set(c, { rotateY: i * step, transformOrigin: '50% 50% -600px' }));

Draggable.create(document.createElement('div'), {
  trigger: ring, type: 'x', inertia: false,
  onDrag() {
    const deg = (this.x * 0.3) % 360;
    gsap.set(ring, { rotateY: deg });
    document.querySelector('[data-deg]').textContent = `${String(Math.round((deg + 360) % 360)).padStart(3,'0')}°`;
  },
});
```
The `.fan` parent needs `perspective: 1400px; transform-style: preserve-3d;`.

### Click-to-copy email
```js
btn.addEventListener('click', async () => {
  await navigator.clipboard.writeText('[your email]');
  label.textContent = 'COPIED';
  setTimeout(() => (label.textContent = 'COPY'), 2000);
});
```

### Live clock (India time)
```js
const tick = () => (el.textContent = new Intl.DateTimeFormat('en-IN', {
  hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata',
}).format(new Date()));
tick(); setInterval(tick, 30_000);
```

### Contribution data (build time)
```js
// src/lib/github.js
import fallback from '../../public/data/contributions.json';
export async function getContributions(user = 'Linson-J') {
  try {
    const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`);
    if (!r.ok) throw new Error();
    return await r.json();
  } catch { return fallback; }
}
```
To refresh it daily: create a Vercel Deploy Hook, save it as the GitHub secret `VERCEL_DEPLOY_HOOK`, and add this workflow:
```yaml
# .github/workflows/daily-rebuild.yml
name: Daily rebuild
on:
  schedule: [{ cron: '30 0 * * *' }]   # 6:00 AM IST
  workflow_dispatch:
jobs:
  rebuild:
    runs-on: ubuntu-latest
    steps:
      - run: curl -X POST "${{ secrets.VERCEL_DEPLOY_HOOK }}"
```

## Deploy to Vercel with your domain

1. Push to a GitHub repo.
2. vercel.com → Add New → Project → import the repo → Deploy.
3. Settings → Domains → add `yourdomain.com` and `www.yourdomain.com`.
4. At your registrar's DNS, add what Vercel shows. Usually:

   | Type | Name | Value |
   |---|---|---|
   | A | @ | 76.76.21.21 |
   | CNAME | www | cname.vercel-dns.com |

   Use Vercel's exact values if they differ, and delete old A or CNAME records for `@` and `www`.
5. Wait for DNS. HTTPS is automatic.
6. Pick one primary domain; the other redirects.

## Before launch

- [ ] All `[brackets]` and `XX` filled in
- [ ] Dummy media replaced
- [ ] Intro film skips with any key, and is skipped entirely with reduced motion
- [ ] Tested on a mid-range Android phone (Chrome) and an iPhone (Safari)
- [ ] Lighthouse mobile: Performance 90+, Accessibility 95+
- [ ] `04-seo.md` checklist done
