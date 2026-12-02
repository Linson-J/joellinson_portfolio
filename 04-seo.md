# 04 — SEO

Goal: when someone searches "Linson J", "Linson J Flutter" or "Flutter developer Tamil Nadu", this site comes up, and links shared on LinkedIn or WhatsApp show a good preview.

Replace `https://yourdomain.com` everywhere with your real domain.

## Target keywords

- Primary: `Linson J`, `Linson J Flutter developer`
- Secondary: `Flutter developer Tamil Nadu`, `Flutter developer Chennai`, `Flutter developer portfolio`
- Supporting: `Flutter GetX developer`, `Flutter Firebase developer`, `mobile app developer India`

Use them naturally in the title, the H1 area, the about text and image alt text. Don't stuff them.

## `<head>` for the home page

```html
<!-- basics -->
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Linson J — Flutter Developer in Tamil Nadu</title>
<meta name="description" content="Linson J is a Flutter developer from Tamil Nadu, India, building cross-platform mobile apps with Flutter, GetX and Firebase, backed by REST APIs and Laravel." />
<link rel="canonical" href="https://yourdomain.com/" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<meta name="author" content="Linson J" />
<meta name="theme-color" content="#0C0815" />
<html lang="en">  <!-- set on the html tag -->

<!-- Open Graph (LinkedIn, WhatsApp, Facebook) -->
<meta property="og:type" content="profile" />
<meta property="og:site_name" content="Linson J" />
<meta property="og:title" content="Linson J — Flutter Developer" />
<meta property="og:description" content="I build mobile apps, end to end." />
<meta property="og:url" content="https://yourdomain.com/" />
<meta property="og:image" content="https://yourdomain.com/og-image.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Linson J, Flutter Developer" />
<meta property="og:locale" content="en_IN" />
<meta property="profile:first_name" content="Linson" />
<meta property="profile:last_name" content="J" />

<!-- X / Twitter -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Linson J — Flutter Developer" />
<meta name="twitter:description" content="I build mobile apps, end to end." />
<meta name="twitter:image" content="https://yourdomain.com/og-image.png" />

<!-- icons and manifest -->
<link rel="icon" href="/favicon.ico" sizes="32x32" />
<link rel="icon" href="/icon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />  <!-- 180x180 -->
<link rel="manifest" href="/site.webmanifest" />

<!-- performance -->
<link rel="preload" href="/fonts/Satoshi-Black.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="/media/hero-portrait.webp" as="image" fetchpriority="high" />

<!-- Search Console verification (add after you create the property) -->
<meta name="google-site-verification" content="[your code]" />
```

In Astro, put this in `src/components/SEO.astro` with props (`title`, `description`, `image`, `path`) so every page can reuse it.

## Structured data (JSON-LD)

Add to the home page `<head>`:

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://yourdomain.com/#person",
      "name": "Linson J",
      "alternateName": "Joel",
      "jobTitle": "Flutter Developer",
      "url": "https://yourdomain.com/",
      "image": "https://yourdomain.com/images/portrait.webp",
      "email": "mailto:[your email]",
      "address": {
        "@type": "PostalAddress",
        "addressRegion": "Tamil Nadu",
        "addressCountry": "IN"
      },
      "alumniOf": {
        "@type": "CollegeOrUniversity",
        "name": "Christian College of Engineering and Technology"
      },
      "knowsAbout": ["Flutter", "Dart", "GetX", "Firebase", "REST APIs", "Laravel", "PHP", "MySQL", "Mobile app development"],
      "sameAs": [
        "https://github.com/Linson-J",
        "[your LinkedIn URL]"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://yourdomain.com/#website",
      "url": "https://yourdomain.com/",
      "name": "Linson J",
      "publisher": { "@id": "https://yourdomain.com/#person" },
      "inLanguage": "en-IN"
    },
    {
      "@type": "ProfilePage",
      "url": "https://yourdomain.com/",
      "mainEntity": { "@id": "https://yourdomain.com/#person" }
    }
  ]
}
</script>
```


Check both with Google's Rich Results Test and the Schema.org validator.

## Files in `public/`

`robots.txt`
```
User-agent: *
Allow: /

Sitemap: https://yourdomain.com/sitemap-index.xml
```

`site.webmanifest`
```json
{
  "name": "Linson J — Flutter Developer",
  "short_name": "Linson J",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ],
  "theme_color": "#0C0815",
  "background_color": "#0C0815",
  "display": "standalone"
}
```

Sitemap: install `@astrojs/sitemap` and set `site: 'https://yourdomain.com'` in `astro.config.mjs`. It generates `sitemap-index.xml` on build.

Also add a simple `404.astro` page in the same style with a link home.

## On-page rules

- One `<h1>` per page (the hero sentence). Section titles are `<h2>`, card titles `<h3>`.
- Hidden name for search: the big "I'M LINSON J" type is decorative (aria-hidden). The real H1 is the sentence "Linson J, Flutter developer in Tamil Nadu", as real text, not an image.
- Every image has meaningful `alt` text, e.g. `alt="Phone showing a Flutter app on a desk"`. Decorative images (orb, glow) use `alt=""`.
- Intro overlay: real HTML text, skippable, and it must not block crawlers (the page content is in the HTML underneath).
- Links have descriptive text ("See my skills", not "click here").
- Use real `<a href>` for every link, including social links, with `rel="me"` on GitHub and LinkedIn.
- Write in plain HTML text. Don't render important text inside canvas or images.

## Performance (part of ranking)

Targets on mobile in Lighthouse / PageSpeed Insights:
- Performance 90+, Accessibility 95+, Best Practices 95+, SEO 100
- LCP under 2.5s, CLS under 0.1, INP under 200ms

How:
- Hero poster as WebP/AVIF with `fetchpriority="high"`; video loads after the poster.
- All other images lazy-loaded, with width and height set, using Astro's `<Image />`.
- Load GSAP and Lenis as modules; no jQuery; no big UI kits.
- Fonts self-hosted, `font-display: swap`, only the weights you use.

## After launch

1. Add the domain to Google Search Console (domain property, verify via DNS TXT record at your registrar).
2. Submit `https://yourdomain.com/sitemap-index.xml`.
3. Request indexing for the home page.
4. Add the site to Bing Webmaster Tools (it can import from Search Console).
5. Put the site link in your LinkedIn "Website" field, the GitHub profile, your GitHub profile README and your resume. These links help Google connect your name to the site.
6. Test the preview with the LinkedIn Post Inspector (it also clears LinkedIn's cache when you change the OG image).

## Checklist

- [ ] Title and description set
- [ ] Canonical URL
- [ ] OG and Twitter tags, OG image 1200×630
- [ ] JSON-LD Person, WebSite, ProfilePage, validated
- [ ] robots.txt and sitemap
- [ ] Favicon set and manifest
- [ ] One H1, correct heading order
- [ ] Alt text on every meaningful image
- [ ] 404 page
- [ ] Lighthouse mobile targets met
- [ ] Search Console verified, sitemap submitted
- [ ] Link added on LinkedIn, GitHub and resume
