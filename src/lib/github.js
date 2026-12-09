// GitHub data, fetched at build time. Falls back to public/data/contributions.json
// (and "XX" for the repo count) if the network is unavailable.
import fallback from '../../public/data/contributions.json';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const RELEASES_CACHE = new URL('../../public/data/releases.json', import.meta.url);

const cache = new Map();
const once = (key, fn) => { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); };

export function getContributions(user = 'Linson-J') { return once('c:' + user, () => fetchContributions(user)); }
export function getRepoCount(user = 'Linson-J') { return once('r:' + user, () => fetchRepoCount(user)); }

async function fetchContributions(user) {
  try {
    const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } catch {
    return fallback;
  }
}

async function fetchRepoCount(user) {
  try {
    const r = await fetch(`https://api.github.com/users/${user}`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-build' },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    return typeof j.public_repos === 'number' ? j.public_repos : null;
  } catch {
    return null;
  }
}

// Shapes the daily list into Sunday-first weeks (up to 53 columns × 7 rows) and stats.
export function shapeContributions(data) {
  const days = [...(data.contributions || [])].sort((a, b) => a.date.localeCompare(b.date));
  if (!days.length) return { weeks: [], total: null, streak: null, longest: null };

  const first = new Date(days[0].date + 'T00:00:00Z');
  const pad = first.getUTCDay(); // 0 = Sunday
  const cells = [...Array(pad).fill(null), ...days];
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  while (weeks.length > 53) weeks.shift();

  // Current streak counts back from today; today with zero doesn't break it yet.
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) streak++;
    else if (i === days.length - 1) continue;
    else break;
  }
  let longest = 0, run = 0;
  for (const d of days) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }

  const total = data.total?.lastYear ?? days.reduce((s, d) => s + d.count, 0);
  return { weeks, total, streak, longest };
}

// ---- Releases (APKs / installers) ------------------------------------------------
// Latest release with downloadable assets for each of the user's recent public repos.
// Set GITHUB_TOKEN at build time to avoid the unauthenticated rate limit (60/h).
export function getReleases(user = 'Linson-J') { return once('rel:' + user, () => fetchReleases(user)); }

async function gh(url) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-build' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

const KIND = [
  [/\.(apk|aab)$/i, 'Android'], [/\.(exe|msi)$/i, 'Windows'], [/\.dmg$/i, 'macOS'], [/\.(deb|rpm|appimage)$/i, 'Linux'],
  [/\.ipa$/i, 'iOS'], [/\.(zip|tar\.gz|7z)$/i, 'Archive'],
];
const kindOf = (name) => (KIND.find(([re]) => re.test(name)) || [null, 'File'])[1];
const arch = (name) => (/arm64|v8a/i.test(name) ? 'arm64' : /v7a|armeabi/i.test(name) ? 'arm32' : /x86_64/i.test(name) ? 'x86_64' : '');
const size = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');

function readCache() {
  try { return existsSync(RELEASES_CACHE) ? JSON.parse(readFileSync(RELEASES_CACHE, 'utf8')) : []; } catch { return []; }
}

async function fetchReleases(user) {
  let failed = false;
  try {
    const repos = (await gh(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`))
      .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== user.toLowerCase()).slice(0, 30);
    const out = await Promise.all(repos.map(async (r) => {
      try {
        const rels = await gh(`https://api.github.com/repos/${user}/${r.name}/releases?per_page=5`);
        const rel = rels.find((x) => !x.draft && !x.prerelease && x.assets.length);
        if (!rel) return null;
        return {
          repo: r.name, title: r.name.replace(/[-_]+/g, ' '), tag: rel.tag_name, date: rel.published_at, url: rel.html_url,
          assets: rel.assets.map((a) => ({ name: a.name, url: a.browser_download_url, kind: kindOf(a.name), arch: arch(a.name), size: size(a.size), downloads: a.download_count })),
        };
      } catch { failed = true; return null; }
    }));
    const list = out.filter(Boolean).sort((a, b) => b.date.localeCompare(a.date));
    // A rate-limited build must not wipe the section: only overwrite the cache on a clean run.
    if (!failed) { try { writeFileSync(RELEASES_CACHE, JSON.stringify(list, null, 2)); } catch {} }
    if (failed) { const c = readCache(); return c.length ? c : list; }
    return list;
  } catch {
    return readCache();
  }
}
