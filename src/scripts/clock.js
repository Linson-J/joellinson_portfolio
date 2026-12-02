// Live clock in India time, refreshed every 30 seconds.
const fmt = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });

export function startClock(el) {
  if (!el) return;
  const tick = () => {
    const d = new Date();
    el.textContent = fmt.format(d);
    el.setAttribute('datetime', d.toISOString());
  };
  tick();
  setInterval(tick, 30_000);
}
