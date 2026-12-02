// Builds src/content/icons.json: every icon the site uses, as inline SVG path data.
// Brand marks come from the locally installed `simple-icons` package (no network);
// UI icons and the LinkedIn mark (no longer in simple-icons) are drawn here.
// Run with `npm run icons` after adding a brand below.
import { writeFile } from 'node:fs/promises';
import * as si from 'simple-icons';

const brands = {
  github: 'siGithub', instagram: 'siInstagram',
  flutter: 'siFlutter', dart: 'siDart', firebase: 'siFirebase', laravel: 'siLaravel',
  mysql: 'siMysql', figma: 'siFigma', git: 'siGit', postman: 'siPostman',
  androidstudio: 'siAndroidstudio', xcode: 'siXcode', python: 'siPython', php: 'siPhp',
};

const icons = {};
for (const [name, key] of Object.entries(brands)) {
  const i = si[key];
  if (!i) { console.warn('missing in simple-icons:', key); continue; }
  icons[name] = { viewBox: '0 0 24 24', type: 'fill', title: i.title, d: i.path };
}

// Simple LinkedIn-style "in" mark (square with i + n), drawn by hand.
icons.linkedin = {
  viewBox: '0 0 24 24', type: 'fill', title: 'LinkedIn',
  d: 'M3 3h18v18H3zM6.5 9.5v8h2.6v-8zM7.8 5.6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM10.9 9.5v8h2.6v-4.3c0-1.2.5-1.9 1.5-1.9s1.4.7 1.4 1.9v4.3H19v-4.9c0-2.4-1.3-3.3-3-3.3-1.2 0-2 .6-2.4 1.2V9.5z',
  rule: 'evenodd',
};

// UI icons: 24px grid, 1.5px strokes.
const ui = {
  'arrow-right': 'M4 12h15M13 6l6 6-6 6',
  'chevron-right': 'M9.5 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  'arrow-up-right': 'M7 17L17 7M8 7h9v9',
  'arrow-up': 'M12 20V5M6 11l6-6 6 6',
  'arrow-down': 'M12 4v15M6 13l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
  menu: 'M4 8h16M4 16h16',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  check: 'M4 12.5l5 5L20 6.5',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  play: 'M7 4.5v15l12-7.5z',
  sound: 'M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7',
  mute: 'M4 9h4l5-4v14l-5-4H4zM16 9l5 6M21 9l-5 6',
};
for (const [name, d] of Object.entries(ui)) icons[name] = { viewBox: '0 0 24 24', type: 'stroke', d };

const out = new URL('../src/content/icons.json', import.meta.url);
await writeFile(out, JSON.stringify(icons, null, 2) + '\n');
console.log(`wrote ${Object.keys(icons).length} icons`);
