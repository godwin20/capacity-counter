// Pure counting rules, shared by the app (index.html) and test.js.
function warnAt(cap, pct) { return Math.ceil(cap * pct / 100); }

// Returns the new count and which alert (if any) this change triggers.
// Alerts fire only when a threshold is crossed going up, so they don't repeat on every tap.
function step(count, delta, cap, pct) {
  const next = Math.max(0, count + delta), w = warnAt(cap, pct);
  let alert = null;
  if (count < cap && next >= cap) alert = 'full';
  else if (w < cap && count < w && next >= w) alert = 'warn';
  return { count: next, alert };
}

// sessions is a list of start times; returns 1 for the first session, 0 for entries from before any session.
function sessionOf(sessions, t) { return sessions.filter(s => s <= t).length; }

// History as CSV text, local time, oldest first.
function toCsv(history, sessions) {
  const p = n => String(n).padStart(2, '0');
  const stamp = t => { const d = new Date(t); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
  return 'session,time,count\n' + history.map(([t, c]) => `${sessionOf(sessions, t)},${stamp(t)},${c}\n`).join('');
}

if (typeof module !== 'undefined') module.exports = { step, warnAt, sessionOf, toCsv };
