# 01 — Design system

Mood: a film player at night. Dark violet-black, white type, almost no color. Everything is labelled, numbered and timed like frames in an edit.

## Colors

```css
:root {
  --bg:          #0C0815;   /* violet-black, page background */
  --bg-raised:   #140F20;   /* cards, menu, lightbox */
  --bg-soft:     #1C1630;   /* hover */
  --grid:        rgba(232, 226, 255, 0.06);  /* background grid lines */
  --line:        rgba(232, 226, 255, 0.12);  /* borders, dividers */

  --text:        #F3F0FA;   /* main text and display type */
  --text-muted:  #9C95B0;   /* body, secondary */
  --text-faint:  #5F5876;   /* HUD labels, counters */

  --accent:      #C6B3FF;   /* soft violet: highlights, active states, "COPIED" */
  --live:        #7CFFB2;   /* the small "available" dot only */
}
```

Rules:
- 95% of the page is `--bg` and white. The accent is only for highlighted words, the active counter and states like "COPIED".
- Display type is always `--text`. Over images it can be set with `mix-blend-mode: difference` so it inverts against the photo.
- A faint grid covers the whole page:
  ```css
  body {
    background-color: var(--bg);
    background-image:
      linear-gradient(var(--grid) 1px, transparent 1px),
      linear-gradient(90deg, var(--grid) 1px, transparent 1px);
    background-size: 120px 120px;
  }
  ```
- Add a subtle film grain on top (a 200×200 noise PNG, `opacity: .06`, `pointer-events: none`, fixed).

## Fonts

| Role | Font | Weight | Desktop | Mobile | Notes |
|---|---|---|---|---|---|
| Display | Satoshi | 900 (Black) | 18vw | 20vw | Uppercase, line-height 0.85, tracking -0.04em |
| H2 | Satoshi | 900 | 88px | 40px | Mixed case, line-height 0.95, tracking -0.03em |
| H3 | Satoshi | 700 | 28px | 22px | |
| Body | Satoshi | 400 | 18px | 16px | line-height 1.55, `--text-muted` |
| HUD / labels | JetBrains Mono | 500 | 12px | 11px | Uppercase, tracking 0.08em, `--text-faint` |

Satoshi is free from Fontshare. JetBrains Mono is free from Google Fonts. Self-host both as woff2.

## HUD labels (the signature detail)

Every section starts with a mono label row, like a film editor's timeline:

```
04   SELECTED BUILDS                                   04 / 09
```

- Left: section number. Middle: section name. Right: position counter.
- Images get captions: `FIG. 04.1 — Food delivery, customer flow`
- A fixed timecode in the bottom-left corner on desktop: `00:01:24:12   04 / 09 — SELECTED BUILDS`
  - The timecode counts up with scroll progress (the whole page = 3 minutes).
  - The section name updates as each section enters.

## Grid and spacing

- 12 columns, 24px gutters, side padding 24px (mobile) / 40px (desktop). Full width, no max-width for display type; content blocks max 1440px.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 160, 240.
- Sections are tall: 160–240px vertical padding on desktop, 120px on mobile.

## Components

### Buttons
```
Primary:    white bg, --bg text, Satoshi 700 15px, uppercase, padding 18px 28px, radius 0
            hover: text slides up and the same text slides in from below (two-line roll)
Secondary:  1px --line border, white text, same roll effect
Text link:  uppercase mono label + "→", underline draws in on hover
```
Square corners everywhere. No rounded buttons, no shadows.

### Tag
Mono 11px uppercase, 1px `--line` border, padding 6px 10px. Used for skills under the hero, and for type/stack on cards.

### Card (builds and services)
- `--bg-raised`, 1px `--line`, square corners.
- Top row: number left (`01`), counter right (`01 / 05`).
- Image area, then title (H3), tags, and a "VIEW →" link.
- Hover: image scales to 1.03; the whole card's border turns `--text`.

### Marquee
- Infinite horizontal loop, 40s per cycle, pauses on hover.
- Display size for the name marquee; H3 size for the tool ticker.
- Items separated by a small `×` or `/`.

### Cursor (desktop only)
- A 10px white dot with `mix-blend-mode: difference`.
- Over images and cards it grows to 80px and shows `VIEW` or `DRAG` in mono.

## Motion

Libraries: GSAP (with ScrollTrigger and SplitText, both free) and Lenis for smooth scroll.

| Pattern | Spec |
|---|---|
| Ease | `expo.out` for reveals, `power2.inOut` for transitions |
| Display reveal | Split into characters; each rises from 110% inside a mask, stagger 0.02s, 1s |
| Line reveal | H2 and body split into lines, rise from 100%, stagger 0.08s |
| Image reveal | clip-path `inset(100% 0 0 0)` to `inset(0)`, 1.2s, then a slight scale from 1.15 to 1 |
| Counters | Numbers roll like an odometer when the section changes |
| Pinned steps | Manifesto statements pinned and scrubbed with scroll |
| Marquee | GSAP `xPercent` loop; speeds up slightly with scroll velocity |

- Only `transform`, `opacity` and `clip-path` are animated.
- `prefers-reduced-motion`: skip the intro film, no marquee, no pinning; simple fades only.
