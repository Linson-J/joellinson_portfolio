# 02 — Page sections

One page, nine sections, numbered like chapters. Copy is in `03-content.md`.

```
00  Intro film (overlay)
01  Hero
02  Statement
03  Selected builds      (domains, not client screenshots)
04  Manifesto
05  Always building      (GitHub contribution graph)
06  What I do
07  About
08  Contact
    Footer
```

---

## Nav (fixed)

- Top left: monogram `LJ` (links to top).
- Top right on desktop: `WORK  SERVICES  ABOUT  CONTACT` in mono, plus a `MENU` button.
- `MENU` opens a full-screen index on `--bg-raised`:
  ```
  01  Work
  02  Services
  03  About
  04  Contact
  05  Watch the intro
  ```
  Items in H2 size, each rising in with a stagger. Email and social icons at the bottom. Close with `ESC` or the × button.
- "Skip to content" link as the first focusable element.
- Mobile: only `LJ` and `MENU`.

## 00 Intro film (overlay)

Built in code (kinetic type), not a video file, so it's light and sharp.

- Full-screen `--bg` overlay, shown once per session.
- Top bar: `00:00:00:00   01 / 06 — HELLO` (timecode runs in real time).
- Bottom: `SOUND OFF` toggle on the left, `SKIP INTRO →` on the right, and a small `PRESS ANY KEY TO SKIP` hint.
- Six chapters, about 1.2s each. Each one is a huge word or two in display type, cut in hard like film edits:
  1. HELLO
  2. I'M LINSON
  3. I BUILD APPS
  4. FLUTTER × DART
  5. SCREEN TO SERVER
  6. LET'S GO
- Optional sound: a soft tick on each cut (off by default).
- Exit: the last word scales up until it fills the screen, then the overlay wipes upward and reveals the hero.

## 01 Hero

```
[HUD]  01   HELLO TAMIL NADU                                   01 / 08

I'M LINSON J  ×  I'M LINSON J  ×  I'M LINSON J  ×     ← display marquee, 18vw
          [ portrait image sits behind the type, centered ]

Linson J, Flutter developer in Tamil Nadu.            ← real H1, body size
[MOBILE APPS] [BACKEND & APIS] [UI TO CODE]           ← tags

I build mobile apps with clean code, end to end.      ← tagline
[ SEE MY WORK ]   [ WATCH THE INTRO ]
```

- Full viewport height. Portrait (dummy) in the center, about 40% of the width, black and white with high contrast.
- The display marquee runs across the portrait with `mix-blend-mode: difference`, so the type inverts where it crosses the photo.
- Portrait can be a short muted mp4 loop (2–4s, you turning to the camera) with a webp poster.
- On load: the characters rise in, then the H1, tags and buttons fade up.
- Scrolling down: the portrait scales down slightly and the marquee speeds up.
- Mobile: the marquee sits above the portrait; tags wrap; buttons full width.

## 02 Statement

- HUD row, then a two-line H2:
  > Built for the pocket.
  > Backed by the server.
- The second line is in `--text-muted` until it scrolls into place, then it turns white.
- On the right, a mono list of five disciplines, each with a small number:
  ```
  01 Flutter apps
  02 REST APIs
  03 Firebase
  04 Laravel & MySQL
  05 Store releases
  ```
- Mobile: list under the heading.

## 03 Selected builds

Shows what you've built by domain, using dummy mockups. No client names, no real client screenshots.

- HUD row: `03   SELECTED BUILDS   01 / 05`
- Five cards. Desktop: two columns, alternating tall and wide sizes. Mobile: one column.
- Each card: counter, dummy image (phone mockup), title, type, stack tags, `VIEW BUILD →`.
- `VIEW BUILD` opens a lightbox:
  - Top bar: `FIG. 03.1   CLOSE  ESC`
  - A **3D fan carousel** of 5–7 vertical phone screens (dummy images, 1080×1920), arranged in a circle.
  - Drag to spin. A readout shows the rotation: `000°` → `360°`, with the hint `DRAG TO SPIN`.
  - Below: three short blocks labelled `FIG. 03.1.1 THE GOAL`, `03.1.2 THE CHALLENGE`, `03.1.3 THE RESULT`, written in general terms (see `03-content.md`).

## 04 Manifesto

- HUD row with a counter that steps `01 / 05` to `05 / 05`.
- The section is pinned for about 4 screen heights. As you scroll, five statements replace each other in H2/display size, each with a hard cut:
  1. Frameworks change every year.
  2. Good apps don't.
  3. Users don't see the code.
  4. They feel it.
  5. So I write it carefully.
- Beside or under the statements: a vertical ticker of tool names (Flutter, Dart, GetX, Firebase, Laravel, MySQL, Postman, Figma, Git…) scrolling slowly.
- A small callout box: `WEEK XX   LEARNING: [Riverpod]`. Update it whenever you pick up something new.
- Mobile: same pinned steps, smaller type.

## 05 Always building

- HUD row: `05   ALWAYS BUILDING`
- H2: "Shipping isn't the end of it."
- A full-width GitHub contribution grid (53 × 7 squares, 12px, 3px gap, square corners).
- Colors, empty to most active: `#1A1428`, `#3A2D63`, `#6B55B3`, `#A38BFF`, `#F3F0FA`.
- When it enters the viewport, squares fill column by column, left to right, like a playhead.
- A thin vertical "playhead" line sweeps across with them; the timecode-style readout above it shows the date under the playhead.
- Three small stats in mono: `XXX CONTRIBUTIONS`, `XX-DAY STREAK`, `XX REPOS`.
- Mobile: last 26 weeks, horizontally scrollable.

## 06 What I do

- HUD row and H2 "What I do".
- Five numbered cards in a row on desktop (horizontal scroll if needed), stacked on mobile:
  - Number, title, two-line description, a mono list of tools, and a link `SEE AN EXAMPLE →` that jumps to a matching build in section 03.
- Under the cards: `STACK / DAILY DRIVERS` with a wrap of tags.

## 07 About

- HUD row and H2 "About Linson".
- Left (5 columns): portrait as a webp, which becomes a short mp4 loop on hover. Caption `FIG. 07.1 — Tirunelveli, 2026`.
- Right (7 columns): a long personal statement in large body size (24px), with a few phrases highlighted in `--accent`.
- Under it, three lists side by side: `EXPERIENCE`, `DISCIPLINES`, `TOOLS`.
- Mobile: portrait on top, lists stacked.

## 08 Contact

- HUD row and a big H2: "Your app, next."
- Short pitch line.
- Badge: `● OPEN TO FLUTTER ROLES` with the green live dot (remove if you don't want it public).
- A big click-to-copy email field: the full email in H3 size, with a `COPY` label. On click it changes to `COPIED` in `--accent` for 2 seconds.
- Social links: LinkedIn, GitHub, Instagram (optional).

## Footer

One row on desktop, stacked on mobile:
```
Linson J — Flutter Developer      Screen to server      © 2026      TN  14:32 IST      BACK TO TOP ↑
```
- Live clock in India time (updates every minute).
- Under it, `LINSON J` in display size spanning the full width, outlined (`-webkit-text-stroke: 1px var(--line)`, transparent fill).
