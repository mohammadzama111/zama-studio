const crypto = require('crypto');
const fs = require('fs'), path = require('path');
const data = require('../lib/studio-data.json');
let HASH = process.env.STUDIO_HASH || '';
if (!HASH) { try { HASH = fs.readFileSync(path.join(__dirname, '../lib/hash.txt'), 'utf8').trim(); } catch (e) { HASH = ''; } }
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (req.method !== 'POST') { res.status(405).json({ ok: false }); return; }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const got = crypto.createHash('sha256').update(String((body && body.password) || '')).digest();
  const want = Buffer.from(HASH, 'hex');
  if (!(got.length === want.length && crypto.timingSafeEqual(got, want))) { await new Promise(r => setTimeout(r, 900)); res.status(401).json({ ok: false }); return; }
  res.status(200).json(data);
};
