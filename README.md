# Linson J — portfolio

Astro static one-pager built from the spec pack (`00-README.md` to `05-build-deploy.md`).

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview
```

## Where things live

- **All copy**: `src/content/site.json`, including email, LinkedIn, domain, build write-ups and `XX` placeholders.
- **Media**: `src/assets/media/` (hero/about portraits, build covers, `screens/build-0N-M.webp`). Astro resizes them to WebP at build time.
  Hero/about loops: put an mp4 in `public/media/` and set `hero.portraitLoop` / `about.portraitLoop` to e.g. `/media/hero-loop.mp4`.
- **Static files**: `public/` (fonts, OG image, icons, robots.txt, manifest).
- **Theme**: warm cream and dark sections with an orange (#d94e1f) accent, modelled on the palette and motion of radiology-advanced.com. Tokens live in `src/styles/global.css`. The moving orange backdrop is a small WebGL shader (`src/scripts/glow.js`, used through `Glow.astro`). It falls back to a CSS gradient and draws a single still frame under reduced motion.
- **Scroll motion**: Lenis smooth scroll plus GSAP ScrollTrigger (`src/scripts/motion.js`). Headings rise line by line, images wipe up, the statement and manifesto sections pin, and the footer wordmark scrubs into view.
- **Your photo**: `assest/linson.png`. `npm run assets` crops it into the hero and about portraits, `public/images/portrait.webp` and the OG image, and draws the placeholder build covers and screens. It runs fully offline.
- **Fonts**: Newsreader (serif headings) and Geist (sans text), self-hosted woff2 in `public/fonts/`, plus TTF copies in `scripts/fonts/` (used only to render text into the OG image). `npm run fonts` downloads them once. After that nothing is fetched.
- **Icons**: `src/content/icons.json` (inline SVG paths), rendered by `src/components/Icon.astro`. No icon font, no CDN. Brand marks come from the local `simple-icons` package via `npm run icons`.
- **Design exploration**: `design/stitch-brief.md` holds ready-made Google Stitch prompts that match the tokens in `global.css`.
- The GitHub graph is fetched at build time (`src/lib/github.js`), with `public/data/contributions.json` as the fallback.
  `.github/workflows/daily-rebuild.yml` triggers a daily Vercel rebuild (needs the `VERCEL_DEPLOY_HOOK` secret).

## Before launch

1. In `site.json`: set `identity.email`, `linkedin`, `domain` (also used for canonical, OG, JSON-LD and the sitemap) and `googleSiteVerification`. Fill the `XX` years and the `WEEK XX` callout.
2. Replace `https://yourdomain.com` in `public/robots.txt`.
3. Replace the placeholder build covers and carousel screens with your own demo-app screens.
4. Work through the checklists in `04-seo.md` and `05-build-deploy.md`.
