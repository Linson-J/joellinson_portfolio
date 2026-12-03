// Generates the site's media and static assets. Fully offline: nothing is downloaded.
//
//  src/assets/media/  hero-portrait (warm grade for the dark hero), about-portrait (b&w),
//                     build-01..05 covers, screens/build-0N-M (placeholder app screens)
//  public/            og-image.png, favicon.ico, icon.svg, icon-192/512, apple-touch-icon.png,
//                     images/portrait.webp
//
// Source photo: assest/linson.png. Text is rendered with the local TTFs in scripts/fonts
// (run `npm run fonts` once first). Re-running overwrites everything listed above.
import { fileURLToPath } from 'node:url';
import { mkdir, writeFile, readFile } from 'node:fs/promises';

// librsvg finds Newsreader / Geist through this fontconfig file. Must be set before sharp loads.
process.env.FONTCONFIG_FILE = fileURLToPath(new URL('./fonts/fonts.conf', import.meta.url));
const { default: sharp } = await import('sharp');

const root = new URL('../', import.meta.url);
const media = new URL('src/assets/media/', root);
const screens = new URL('src/assets/media/screens/', root);
const pub = new URL('public/', root);
for (const d of [media, screens, new URL('images/', pub)]) await mkdir(d, { recursive: true });
const site = JSON.parse(await readFile(new URL('src/content/site.json', root), 'utf8'));

// Theme (matches src/styles/global.css)
const C = {
  dark: '#080808', overlay: '#1d1113', bg: '#fdf9f3', muted: '#f4efe8', border: '#e7ded1',
  text: '#171717', text2: '#5f5547', primary: '#d94e1f', tagline: '#934c3b',
};
const SERIF = 'Newsreader', SANS = 'Geist';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// --- Source photo -----------------------------------------------------------
const PHOTO = fileURLToPath(new URL('assest/linson.png', root));
const meta = await sharp(PHOTO).metadata();
// aspect = w/h; topFrac = where the crop starts; zoom = share of source width kept (centred)
const crop = (aspect, topFrac, zoom = 1) => {
  const width = Math.round(meta.width * zoom);
  const height = Math.min(meta.height, Math.round(width / aspect));
  const left = Math.round((meta.width - width) / 2);
  const top = Math.min(meta.height - height, Math.round(meta.height * topFrac));
  return { left, top, width, height };
};

// Warm gradient map + radial vignette, so the light wall falls off into #080808
// and the hero's orange glow can show through around the edges.
const STOPS = [[0, [8, 8, 8]], [0.3, [30, 22, 20]], [0.6, [112, 78, 62]], [0.82, [214, 170, 138]], [1, [253, 243, 230]]];
function lut(t) {
  for (let i = 1; i < STOPS.length; i++) if (t <= STOPS[i][0]) {
    const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i], k = (t - a) / (b - a);
    return ca.map((c, j) => Math.round(c + (cb[j] - c) * k));
  }
  return STOPS.at(-1)[1];
}
async function warmGrade(box, outW) {
  const { data, info } = await sharp(PHOTO).extract(box).resize({ width: outW }).grayscale().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info, out = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x / W - 0.5) / 0.5, dy = (y / H - 0.42) / 0.62;
    const d = Math.min(1, Math.hypot(dx, dy));
    const t = Math.pow(data[y * W + x] / 255, 0.9) * (1 - Math.pow(d, 1.8) * 0.8);
    const c = lut(t), o = (y * W + x) * 3;
    out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2];
  }
  return sharp(out, { raw: { width: W, height: H, channels: 3 } });
}

// Soft warm duotone: shadows go to warm charcoal, highlights to the page cream.
// No vignette: the hero shows it as a clean rounded photo card.
async function softTone(box, outW) {
  const { data, info } = await sharp(PHOTO).extract(box).resize({ width: outW }).grayscale().linear(1.06, -4).raw().toBuffer({ resolveWithObject: true });
  const lo = [26, 22, 20], hi = [253, 247, 238];
  const out = Buffer.alloc(info.width * info.height * 3);
  for (let i = 0; i < data.length; i++) {
    const t = Math.pow(data[i] / 255, 1.05);
    for (let j = 0; j < 3; j++) out[i * 3 + j] = Math.round(lo[j] + (hi[j] - lo[j]) * t);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } });
}

// Hero: 4:5, head down to the phone in hand, soft warm tone
const heroBox = crop(4 / 5, 0.03, 0.9);
const hero = await softTone(heroBox, 1200);
await hero.clone().webp({ quality: 82 }).toFile(fileURLToPath(new URL('hero-portrait.webp', media)));
await hero.clone().resize(800).webp({ quality: 78 }).toFile(fileURLToPath(new URL('images/portrait.webp', pub)));

// Hero figure: the background-removed photo (assest/linson-cutout.png, made once with rembg)
// in the same soft warm tone, with transparency kept, so it stands straight in the hero glow.
// Cropped at the hands; the page fades the bottom edge out.
const CUTOUT = fileURLToPath(new URL('assest/linson-cutout.png', root));
try {
  const cm = await sharp(CUTOUT).metadata();
  // Erase the bit of chair that the cutout kept, left of the sleeve.
  const chair = `<svg width="${cm.width}" height="${cm.height}" xmlns="http://www.w3.org/2000/svg">
    <polygon fill="#000" points="0,560 118,560 112,640 94,750 74,900 60,1020 70,1080 74,1180 0,1180"/></svg>`;
  const cleaned = await sharp(CUTOUT).ensureAlpha()
    .composite([{ input: Buffer.from(chair), blend: 'dest-out' }]).png().toBuffer();
  const cropH = Math.round(cm.height * 0.8);
  const { data, info } = await sharp(cleaned).extract({ left: 0, top: 0, width: cm.width, height: cropH })
    .resize({ width: 1100 }).raw().toBuffer({ resolveWithObject: true });
  const lo = [26, 22, 20], hi = [253, 247, 238];
  for (let i = 0; i < data.length; i += 4) {
    const l = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    const t = Math.min(1, Math.max(0, Math.pow(l, 1.05) * 1.06 - 0.016));
    for (let j = 0; j < 3; j++) data[i + j] = Math.round(lo[j] + (hi[j] - lo[j]) * t);
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .webp({ quality: 84, alphaQuality: 90 }).toFile(fileURLToPath(new URL('hero-person.webp', media)));
  console.log('hero figure done');
} catch (e) {
  console.warn('no cutout (assest/linson-cutout.png), skipping the hero figure:', e.message);
}
// About: 4:5, wider frame down to the phone in hand, natural black and white
await sharp(PHOTO).extract(crop(4 / 5, 0.07)).grayscale().linear(1.08, -6).resize({ width: 1000 })
  .webp({ quality: 82 }).toFile(fileURLToPath(new URL('about-portrait.webp', media)));
console.log('portraits done');

// --- Shared SVG pieces ------------------------------------------------------
// Orange glow on near-black, like the site's dark bands. seed varies the layout.
const glow = (w, h, seed = 0, strength = 1) => {
  const spots = [[0.2, 0.15], [0.75, 0.1], [0.55, 0.85], [0.1, 0.8], [0.9, 0.6]];
  const [x1, y1] = spots[seed % 5], [x2, y2] = spots[(seed + 2) % 5];
  return `
    <defs>
      <radialGradient id="g1" cx="${x1 * 100}%" cy="${y1 * 100}%" r="60%"><stop offset="0" stop-color="${C.primary}" stop-opacity="${0.85 * strength}"/><stop offset="0.45" stop-color="#7a2a10" stop-opacity="${0.45 * strength}"/><stop offset="1" stop-color="${C.dark}" stop-opacity="0"/></radialGradient>
      <radialGradient id="g2" cx="${x2 * 100}%" cy="${y2 * 100}%" r="45%"><stop offset="0" stop-color="#f08a4b" stop-opacity="${0.55 * strength}"/><stop offset="1" stop-color="${C.dark}" stop-opacity="0"/></radialGradient>
      <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" seed="${seed + 1}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0"/></filter>
    </defs>
    <rect width="${w}" height="${h}" fill="${C.dark}"/>
    <rect width="${w}" height="${h}" fill="url(#g1)"/>
    <rect width="${w}" height="${h}" fill="url(#g2)"/>
    <rect width="${w}" height="${h}" filter="url(#n)"/>`;
};

// --- Build covers: phone on a dark glow card --------------------------------
function phone(x, y, pw, title, n) {
  const ph = Math.round(pw * 2.05), lh = 64;
  return `
    <rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="52" fill="${C.bg}"/>
    <rect x="${x + pw / 2 - 52}" y="${y + 22}" width="104" height="26" rx="13" fill="${C.text}"/>
    <text x="${x + 40}" y="${y + 120}" font-family="${SANS}" font-weight="500" font-size="22" letter-spacing="1.5" fill="${C.tagline}">BUILD ${n}</text>
    <text x="${x + 38}" y="${y + 186}" font-family="${SERIF}" font-size="58" fill="${C.text}">${esc(title)}</text>
    <rect x="${x + 40}" y="${y + 236}" width="${pw - 80}" height="${pw * 0.58}" rx="14" fill="${C.dark}"/>
    <circle cx="${x + pw / 2}" cy="${y + 236 + pw * 0.29}" r="${pw * 0.16}" fill="${C.primary}" fill-opacity="0.85"/>
    ${[0, 1, 2].map((i) => `<rect x="${x + 40}" y="${y + 280 + pw * 0.58 + i * lh}" width="${pw - 80 - (i % 2) * 110}" height="34" rx="6" fill="${C.border}"/>`).join('')}
    <rect x="${x + 40}" y="${y + ph - 124}" width="${pw - 140}" height="72" rx="6" fill="${C.text}"/>
    <rect x="${x + pw - 100}" y="${y + ph - 124}" width="60" height="72" rx="6" fill="${C.primary}"/>
    <path d="M${x + pw - 76} ${y + ph - 100}l10 12-10 12" fill="none" stroke="#fff" stroke-width="4"/>`;
}

for (const [i, b] of site.builds.entries()) {
  const n = String(i + 1).padStart(2, '0');
  const W = 1200, H = 1500, pw = 470;
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${glow(W, H, i)}${phone((W - pw) / 2, (H - pw * 2.05) / 2, pw, b.title, n)}</svg>`))
    .webp({ quality: 80 }).toFile(fileURLToPath(new URL(`build-${n}.webp`, media)));

  // Carousel screens 1080x1920 (cream app UI)
  for (let s = 1; s <= b.screens; s++) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">
      <rect width="100%" height="100%" fill="${C.bg}"/>
      <text x="80" y="150" font-family="${SANS}" font-weight="500" font-size="34" letter-spacing="2" fill="${C.tagline}">${esc(b.title.toUpperCase())} · ${s} / ${b.screens}</text>
      <text x="76" y="290" font-family="${SERIF}" font-size="120" fill="${C.text}">Screen ${s}</text>
      <rect x="80" y="360" width="920" height="640" rx="28" fill="${C.dark}"/>
      <circle cx="${300 + s * 80}" cy="680" r="170" fill="${C.primary}" fill-opacity="0.8"/>
      ${[0, 1, 2, 3].map((k) => `<rect x="80" y="${1080 + k * 120}" width="${920 - ((k + s) % 3) * 180}" height="72" rx="14" fill="${C.muted}" stroke="${C.border}" stroke-width="2"/>`).join('')}
      <rect x="80" y="1700" width="800" height="120" rx="14" fill="${C.text}"/>
      <rect x="880" y="1700" width="120" height="120" rx="14" fill="${C.primary}"/>
    </svg>`;
    await sharp(Buffer.from(svg)).webp({ quality: 76 }).toFile(fileURLToPath(new URL(`build-${n}-${s}.webp`, screens)));
  }
  console.log('build', n);
}

// --- OG image 1200x630 --------------------------------------------------------
{
  const photoW = 470;
  const photo = await (await warmGrade(crop(photoW / 630, 0.03, 0.9), photoW)).resize(photoW, 630).png().toBuffer();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    ${glow(1200, 630, 1, 0.9)}
    <rect x="60" y="66" width="16" height="16" rx="3" fill="${C.primary}"/>
    <text x="88" y="81" font-family="${SANS}" font-weight="500" font-size="19" letter-spacing="1.5" fill="#f1d9c8">FLUTTER DEVELOPER · TAMIL NADU</text>
    <text x="56" y="300" font-family="${SERIF}" font-size="104" fill="${C.bg}">Linson J,</text>
    <text x="56" y="404" font-family="${SERIF}" font-size="104" fill="${C.bg}">screen to server.</text>
    <rect x="60" y="500" width="300" height="60" rx="4" fill="#262220"/>
    <text x="84" y="537" font-family="${SANS}" font-size="22" fill="${C.bg}">I build mobile apps</text>
    <rect x="360" y="500" width="60" height="60" rx="4" fill="${C.primary}"/>
    <path d="M384 518l10 12-10 12" fill="none" stroke="#fff" stroke-width="3"/>
  </svg>`;
  await sharp(Buffer.from(svg)).composite([{ input: photo, left: 1200 - photoW, top: 0, blend: 'lighten' }])
    .png().toFile(fileURLToPath(new URL('og-image.png', pub)));
  console.log('og image done');
}

// --- Icons ------------------------------------------------------------------
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="${C.dark}"/>
  <path d="M13 14h7v29h13v7H13zM38 14h7v27c0 6-4 9-10 9h-2v-7h2c2 0 3-1 3-3z" fill="${C.bg}"/>
  <rect x="48" y="12" width="6" height="6" fill="${C.primary}"/>
</svg>`;
await writeFile(new URL('icon.svg', pub), iconSvg);
for (const [file, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  await sharp(Buffer.from(iconSvg)).resize(size, size).png().toFile(fileURLToPath(new URL(file, pub)));
}
{
  // favicon.ico holding one 32x32 PNG
  const png = await sharp(Buffer.from(iconSvg)).resize(32, 32).png().toBuffer();
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
  head.writeUInt8(32, 6); head.writeUInt8(32, 7);
  head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12);
  head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
  await writeFile(new URL('favicon.ico', pub), Buffer.concat([head, png]));
}
console.log('done');
