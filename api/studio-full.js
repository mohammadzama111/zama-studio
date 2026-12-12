// Zama Studio - full detail. Served only after a real password check.
// The sha256 hash lives in the Vercel env var STUDIO_PW_HASH, or in
// lib/studio-hash.txt for local runs. Never committed to the repo.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const data = require('../lib/studio-data.json');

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
  res.status(200).json(data);
};
