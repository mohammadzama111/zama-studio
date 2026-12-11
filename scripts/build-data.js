// Builds lib/studio-data.json from Work Hub data (input file or live hub API). No secrets are copied.
const fs = require('fs'), path = require('path');
const meta = require('./studio-meta.json');
const sanitize = require('./sanitize.js');
const KMAP = { live: 'live', progress: 'building', paused: 'paused', blocked: 'blocked', closed: 'closed', pending: 'idea', upcoming: 'idea', done: 'live' };
const LABEL = { live: 'Live', building: 'Building', paused: 'Paused', blocked: 'Needs attention', closed: 'Closed', idea: 'Waiting' };
async function load() {
  if (process.env.HUB_PASSWORD) {
    const r = await fetch('https://zama-work-hub.vercel.app/api/hub', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: process.env.HUB_PASSWORD }) });
    if (r.ok) return r.json();
    console.error('hub fetch failed', r.status);
  }
  return JSON.parse(fs.readFileSync(process.argv[2] || path.join(__dirname, '../data/hub-data.json'), 'utf8'));
}
const clip = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '...' : s; };
async function ping(url) {
  const t = Date.now();
  try { const c = new AbortController(); setTimeout(() => c.abort(), 7000); const r = await fetch(url, { method: 'GET', signal: c.signal, redirect: 'follow' }); return { ok: r.status < 400, code: r.status, ms: Date.now() - t, at: new Date().toISOString() }; }
  catch (e) { return { ok: false, code: 0, ms: Date.now() - t, at: new Date().toISOString() }; }
}
(async () => {
  const hub = await load();
  // Works newer than the live hub deploy: keep them from the local snapshot so they never drop off.
  try {
    const extra = require('./extra-works.json').slugs || [];
    const local = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/hub-data.json'), 'utf8'));
    const have = new Set((hub.projects || []).map(p => p.slug));
    for (const p of local.projects || []) if (extra.includes(p.slug) && !have.has(p.slug)) hub.projects.push(p);
    const ist = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
    if (local.today && local.today.date && String(local.today.date).trim() === ist) hub.today = local.today;
  } catch (e) { console.error('extra works merge skipped', e.message); }
  const out = { generatedAt: new Date().toISOString(), hubUpdated: hub.updated || null, today: hub.today || null, works: [] };
  // A stale "today" line is worse than none: keep it only when it is today in India.
  try {
    const istNow = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
    if (!out.today || !out.today.date || String(out.today.date).trim() !== istNow) out.today = null;
  } catch (e) { out.today = null; }
  for (const p of hub.projects) {
    const m = meta[p.slug] || { cat: 'Other', icon: 'grid', name: p.name };
    const st = p.st || {};
    const status = m.status || KMAP[st.k] || 'idea';
    const w = {
      slug: p.slug, name: m.name, cat: m.cat, icon: m.icon, blurb: clip(p.blurb, 110),
      status, statusLabel: m.statusLabel || LABEL[status],
      note: clip(m.statusNote || st.note, 260), pct: typeof st.pct === 'number' && status === 'building' ? st.pct : null,
      start: st.start || '', eta: st.eta || '',
      recent: (p.state || []).filter(s => !/password|token|secret|api key/i.test(s.label + ' ' + s.value)).slice(0, 3).map(s => ({ t: clip(s.label, 70), v: clip(s.value, 200) })),
      links: (m.links || p.links || []).slice(0, 6).map(l => ({ label: l.label, href: l.href }))
    };
    if (m.ping && process.env.NO_PING !== '1') w.check = await ping(m.ping);
    out.works.push(w);
  }
  fs.mkdirSync(path.join(__dirname, '../lib'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, '../lib/studio-data.json'), JSON.stringify(sanitize(out), null, 1));
  console.log('works', out.works.length, 'checks', out.works.filter(w => w.check).length);
})();
