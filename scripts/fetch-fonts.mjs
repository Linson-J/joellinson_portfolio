// Downloads the self-hosted fonts once. After this, nothing font-related is fetched.
//   public/fonts/   woff2 for the site (latin subset)
//   scripts/fonts/  TTF copies used only to render text into the OG image (librsvg can't read woff2)
//
// Newsreader (serif display) and Geist (sans) are free (SIL OFL) stand-ins for the
// reference site's licensed FeatureDeck and Diatype.
import { writeFile, mkdir } from 'node:fs/promises';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36';
const web = new URL('../public/fonts/', import.meta.url);
const ttf = new URL('./fonts/', import.meta.url);
await mkdir(web, { recursive: true });
await mkdir(ttf, { recursive: true });

const fonts = [
  // [Google Fonts family query, output name]
  ['Newsreader:opsz,wght@6..72,400', 'Newsreader-Regular'],
  ['Newsreader:ital,opsz,wght@1,6..72,400', 'Newsreader-Italic'],
  ['Geist:wght@400', 'Geist-Regular'],
  ['Geist:wght@500', 'Geist-Medium'],
];

async function save(url, dir, name) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  await writeFile(new URL(name, dir), Buffer.from(await r.arrayBuffer()));
  console.log('saved', name);
}

for (const [family, name] of fonts) {
  const q = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}&display=swap`;
  // Browser UA → woff2 split by subset; take the latin block.
  const css = await (await fetch(q, { headers: { 'User-Agent': UA } })).text();
  const latin = css.split('/* latin */')[1] ?? css;
  await save(latin.match(/url\(([^)]+\.woff2)\)/)[1], web, `${name}.woff2`);
  // No UA → a single TTF.
  const cssTtf = await (await fetch(q)).text();
  await save(cssTtf.match(/url\(([^)]+\.ttf)\)/)[1], ttf, `${name}.ttf`);
}

await writeFile(new URL('fonts.conf', ttf), `<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig><dir prefix="relative">.</dir><cachedir prefix="relative">.cache</cachedir></fontconfig>
`);
