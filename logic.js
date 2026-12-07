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

// Totals the ins and outs between from and to, overall and per time block of `size` ms (blocks line up with the local clock).
// A session start drops the count to 0; that is not people leaving, so it is skipped.
// shortcut: "Reset count to 0" is counted as that many out, give it its own marker if that ever matters.
function batches(history, sessions, from, to, size) {
  const rows = [], total = { in: 0, out: 0 };
  let prev = 0;
  for (const [t, c] of history) {
    const diff = c - prev; prev = c;
    if (t < from || t >= to || sessions.includes(t)) continue;
    const off = new Date(t).getTimezoneOffset() * 60000, start = Math.floor((t - off) / size) * size + off;
    let row = rows[rows.length - 1];
    if (!row || row.start !== start) rows.push(row = { start, in: 0, out: 0, count: c });
    const side = diff > 0 ? 'in' : 'out';
    row[side] += Math.abs(diff); total[side] += Math.abs(diff); row.count = c;
  }
  return { total, rows };
}

if (typeof module !== 'undefined') module.exports = { step, warnAt, sessionOf, toCsv, batches };
