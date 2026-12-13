// Zama Studio - full detail. Served only after a real password check.
// The sha256 hash lives in the Vercel env var STUDIO_PW_HASH, or in
// lib/studio-hash.txt for local runs. Never committed to the repo.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const data = require('../lib/studio-data.json');

// Per-IP attempt limit on the password check: 8 tries a minute, then 429 until the window ends.
const buckets = new Map();
const WINDOW_MS = 60000;
const MAX_ATTEMPTS = 8;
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

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false });
    return;
  }
  const ip = clientIp(req);
  if (tooMany(ip)) {
    res.setHeader('Retry-After', '60');
    res.setHeader('X-RateLimit-Limit', String(MAX_ATTEMPTS));
    res.status(429).json({ ok: false, error: 'too_many_attempts' });
    return;
  }
  const want = storedHash();
  if (!want) {
    // No hash configured: fail closed, never serve the data.
    res.status(503).json({ ok: false });
    return;
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  const pw = String((body && body.password) || '');
  const got = crypto.createHash('sha256').update(pw).digest();
  let ok = false;
  try {
    const w = Buffer.from(want, 'hex');
    ok = w.length === got.length && crypto.timingSafeEqual(got, w);
  } catch (e) {
    ok = false;
  }
  if (!ok) {
    await new Promise(r => setTimeout(r, 900));
    res.status(401).json({ ok: false });
    return;
  }
  buckets.delete(ip);
  res.status(200).json(data);
};
