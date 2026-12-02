// GitHub data, fetched at build time. Falls back to public/data/contributions.json
// (and "XX" for the repo count) if the network is unavailable.
import fallback from '../../public/data/contributions.json';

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
