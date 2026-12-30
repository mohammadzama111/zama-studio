// /api/panel - the one gated read path for the Zama Studio control panel.
//
// One POST with the password (or a GET carrying the session cookie it set) returns
// everything the panel shows: the registry rows, a health check of each URL, the
// version stamp each site serves, and the live snapshot file. The password is never
// stored in the browser: the server sets an HttpOnly cookie holding an HMAC of the
// stored hash and an expiry, and nothing else.
//
// The registry is the only source of the works list. There is no list in this file.

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const REGISTRY = 'https://script.google.com/macros/s/AKfycbw6qxVhh1eaN4LApj27nGMR0X3cuTfsvM_nU0G8itSSqz4T_t20_30nWxT04kB7qZ2hlA/exec';
const COOKIE = 'studio_panel';
const CORE_COOKIE = 'zc_s';
const SITE = 'zama-studio.vercel.app';
const SESSION_S = 60 * 60 * 12;
const CACHE_MS = 120 * 1000;

const buckets = new Map();
const WINDOW_MS = 60000;
const MAX_ATTEMPTS = 8;

let cache = null;

function clientIp(req) {
  const f = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return f || (req.socket && req.socket.remoteAddress) || 'unknown';
}

function tooMany(ip) {
  const now = Date.now();
  let b = buckets.get(ip);
  if (!b || now >= b.reset) { b = { n: 0, reset: now + WINDOW_MS }; buckets.set(ip, b); }
  b.n += 1;
  if (buckets.size > 5000) { for (const [k, v] of buckets) { if (now >= v.reset) buckets.delete(k); } }
  return b.n > MAX_ATTEMPTS;
}

function storedHash() {
  const env = String(process.env.STUDIO_PW_HASH || '').trim();
  if (env) return env;
  try {
    return fs.readFileSync(path.join(__dirname, '../lib/studio-hash.txt'), 'utf8').trim();
  } catch (e) {
    return '';
  }
}

function sha256(s) {
  return crypto.createHash('sha256').update(String(s), 'utf8').digest('hex');
}

function sameHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  try { return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex')); } catch (e) { return false; }
}

function sessionToken(hash, exp) {
  return crypto.createHmac('sha256', hash).update('panel:' + exp).digest('hex').slice(0, 40);
}

function readCookie(req) {
  const raw = String(req.headers.cookie || '');
  const parts = raw.split(';');
  for (const p of parts) {
    const i = p.indexOf('=');
    if (i < 0) continue;
    if (p.slice(0, i).trim() === COOKIE) return decodeURIComponent(p.slice(i + 1).trim());
  }
  return '';
}

function sessionOk(req) {
  const hash = storedHash();
  if (!hash) return false;
  const v = readCookie(req);
  const dot = v.indexOf('.');
  if (dot < 0) return false;
  const exp = Number(v.slice(0, dot));
  const tok = v.slice(dot + 1);
  if (!exp || exp < Math.floor(Date.now() / 1000)) return false;
  return sameHex(sessionToken(hash, exp), tok);
}

/* Zama Core gate ka cookie (zc_s): HMAC(secret, SITE + '|' + exp), base64url - bilkul
   wahi chaabi jo middleware.js check karta hai. Jise gate ne andar aane diya, use panel
   dobara password nahi maangta: ek hi password (Core ka), ek hi baar. Password ka raasta
   neeche jaisa hai - APK aur purane client usi se chalte rahenge. */
function gateOk(req) {
  const secrets = [process.env.CORE_GATE_SECRET, process.env.CORE_GATE_SECRET_OLD].filter(Boolean);
  if (!secrets.length) return false;
  const raw = String(req.headers.cookie || '');
  let tok = '';
  for (const p of raw.split(';')) {
    const i = p.indexOf('=');
    if (i > 0 && p.slice(0, i).trim() === CORE_COOKIE) tok = decodeURIComponent(p.slice(i + 1).trim());
  }
  if (!tok) return false;
  const dot = tok.indexOf('.');
  if (dot < 1) return false;
  const exp = tok.slice(0, dot);
  const sig = tok.slice(dot + 1);
  if (!/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  for (const s of secrets) {
    const want = crypto.createHmac('sha256', s).update(SITE + '|' + exp).digest('base64url');
    const a = Buffer.from(want);
    const b = Buffer.from(sig);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return true;
  }
  return false;
}

async function fetchText(url, ms) {
  const started = Date.now();
  try {
    const r = await fetch(url, {
      redirect: 'follow',
      headers: { 'user-agent': 'Mozilla/5.0 (Linux; Android 13) Chrome/120 zama-studio-panel' },
      signal: AbortSignal.timeout(ms)
    });
    const body = await r.text();
    return { status: r.status, ok: r.status >= 200 && r.status < 400, ms: Date.now() - started, body };
  } catch (e) {
    return { status: null, ok: false, ms: Date.now() - started, body: '', error: String(e && e.message || e) };
  }
}

// A version.txt stamp looks like: "zama-studio 2026-12-24T07:38:16Z 723f6d850983"
function parseStamp(text) {
  const m = String(text || '').match(/(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)\s+([0-9a-f]{6,40})/i);
  if (!m) return null;
  return { at: m[1], hash: m[2].toLowerCase() };
}

async function readRegistry() {
  const out = await fetchText(REGISTRY + '?action=read.tools', 9000);
  let json = null;
  try { json = JSON.parse(out.body); } catch (e) { json = null; }
  const tools = json && json.ok && json.data && Array.isArray(json.data.tools) ? json.data.tools : null;
  return { ok: !!tools, status: out.status, ms: out.ms, error: tools ? null : (out.error || 'registry_bad_response'), tools: tools || [] };
}

async function health(tool) {
  const url = String(tool.url || '');
  if (!/^https:\/\//i.test(url)) return { checked_at: new Date().toISOString(), status: null, ok: false, note: 'url missing' };
  const head = await fetchText(url, 5000);
  let stamp = null;
  const isSite = /\.vercel\.app\/?$/i.test(url) || /\.vercel\.app\//i.test(url);
  if (isSite) {
    const base = url.replace(/\/+$/, '');
    const v = await fetchText(base + '/version.txt', 4500);
    if (v.status === 200) stamp = parseStamp(v.body);
  }
  // Drift: the site was built after the registry row was last written.
  let drift = null;
  if (stamp) {
    const built = Date.parse(stamp.at);
    const recorded = Date.parse(tool.updated_at || '');
    if (!isNaN(built) && !isNaN(recorded) && built - recorded > 60 * 60 * 1000) {
      drift = { live_built: stamp.at, registry_updated: tool.updated_at };
    }
  }
  return {
    checked_at: new Date().toISOString(),
    status: head.status,
    ok: head.ok,
    ms: head.ms,
    stamp: stamp ? stamp.at : null,
    stamp_hash: stamp ? stamp.hash : null,
    drift
  };
}

function liveSnapshot() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, '../data/live.json'), 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

async function build() {
  const reg = await readRegistry();
  const tools = reg.tools.map((t) => ({
    tool_id: String(t.tool_id || ''),
    name: String(t.name || t.tool_id || ''),
    version: String(t.version || ''),
    url: String(t.url || ''),
    state: String(t.state || 'unknown').toLowerCase(),
    one_line: String(t.one_line || ''),
    updated_at: String(t.updated_at || '')
  }));
  const healthMap = {};
  await Promise.all(tools.map(async (t) => { healthMap[t.tool_id] = await health(t); }));
  for (const t of tools) t.health = healthMap[t.tool_id];

  // A row the registry itself marks as retired or duplicate is not a work. It stays in
  // `tools` so its page still opens, but it is left out of the counts and the drift list:
  // its url is the live host of a real project, so it would raise a drift warning on
  // every deploy and a warning that always fires is a warning nobody reads.
  const retired = (t) => /duplicate row|retired/i.test(t.name + ' ' + t.one_line);

  const counts = { live: 0, building: 0, paused: 0, broken: 0, closed: 0, unknown: 0 };
  for (const t of tools) {
    if (retired(t)) continue;
    counts[counts[t.state] === undefined ? 'unknown' : t.state] += 1;
  }

  const drift = tools.filter((t) => t.health && t.health.drift && !retired(t)).map((t) => ({
    tool_id: t.tool_id, name: t.name, version: t.version, ...t.health.drift
  }));

  const today = new Date().toISOString().slice(0, 10);
  const todayRows = tools
    .filter((t) => String(t.updated_at).slice(0, 10) === today)
    .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));

  return {
    fetched_at: new Date().toISOString(),
    registry: { ok: reg.ok, status: reg.status, ms: reg.ms, error: reg.error, rows: tools.length },
    tools,
    counts,
    drift,
    today: todayRows,
    live: liveSnapshot(),
    // Analytics has no pipeline yet: the panel shows an honest empty state until a
    // beacon exists, never a made-up number.
    analytics: null
  };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');

  const gate = gateOk(req);
  const hash = storedHash();
  if (!gate && !hash) { res.status(503).json({ ok: false, error: 'not_configured' }); return; }

  if (req.method === 'GET') {
    if (!gate && !sessionOk(req)) { res.status(401).json({ ok: false, error: 'locked' }); return; }
    if (!cache || Date.now() - cache.at > CACHE_MS) {
      cache = { at: Date.now(), data: await build() };
    }
    res.status(200).json({ ok: true, data: cache.data, cached: Date.now() - cache.at });
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    res.status(405).json({ ok: false });
    return;
  }

  const ip = clientIp(req);
  if (!gate && tooMany(ip)) {
    res.setHeader('Retry-After', '60');
    res.status(429).json({ ok: false, error: 'too_many_attempts' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  if (!gate) {
    const password = String(body.password || '');
    if (!password) { res.status(400).json({ ok: false, error: 'password_required' }); return; }

    if (!sameHex(sha256(password), hash)) {
      res.status(401).json({ ok: false, error: 'wrong_password' });
      return;
    }

    const exp = Math.floor(Date.now() / 1000) + SESSION_S;
    res.setHeader('Set-Cookie',
      COOKIE + '=' + exp + '.' + sessionToken(hash, exp) + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + SESSION_S);
  }

  buckets.delete(ip);
  if (!cache || Date.now() - cache.at > CACHE_MS) {
    cache = { at: Date.now(), data: await build() };
  }
  res.status(200).json({ ok: true, data: cache.data });
};
