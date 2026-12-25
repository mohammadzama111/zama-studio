// /api/agnes - one image from a prompt, through Agnes, behind the Studio password.
//
// POST { pw, prompt } -> { ok, url, model }
// Nothing is stored: the URL Agnes returns is handed straight back and the browser shows it.
// The password is checked the same way studio-full.js checks it (sha256 of the plain password
// against STUDIO_PW_HASH), and the attempt limit is the same 8 per minute per IP.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { agnesImage } = require('../lib/agnes');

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
  try { return fs.readFileSync(path.join(__dirname, '../lib/studio-hash.txt'), 'utf8').trim(); }
  catch (e) { return ''; }
}
function sameHash(a, b) {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  if (tooMany(clientIp(req))) { res.setHeader('Retry-After', '60'); return res.status(429).json({ ok: false, error: 'too_many_attempts' }); }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  const want = storedHash();
  if (!want) return res.status(503).json({ ok: false, error: 'not_configured' });
  const got = crypto.createHash('sha256').update(String(body.pw || '')).digest('hex');
  if (!sameHash(got, want)) return res.status(401).json({ ok: false, error: 'wrong_password' });

  const prompt = String(body.prompt || '').trim();
  if (prompt.length < 3) return res.status(400).json({ ok: false, error: 'no_prompt' });
  const size = /^(1024x1024|768x1344|1344x768)$/.test(String(body.size || '')) ? String(body.size) : '1024x1024';

  try {
    const out = await agnesImage(prompt, size);
    return res.status(200).json({ ok: true, url: out.url, model: out.model });
  } catch (e) {
    const msg = String(e && e.message || e).slice(0, 60);
    // 503 from Agnes is a busy free queue, not a broken feature: say so plainly.
    const busy = /status_503|status_429|timeout/.test(msg);
    return res.status(busy ? 503 : 502).json({ ok: false, error: busy ? 'queue_busy' : 'failed', detail: msg });
  }
};
