// Writes public/version.txt at build time: site name, build time in UTC, short content hash.
// Vercel runs this through `npm run build`, so the stamp cannot go stale by hand.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.join(__dirname, '..');
const parts = [
  'public/index.html', 'public/app.js', 'public/panel.css', 'public/theme.js',
  'public/locales/en.json', 'public/locales/hi-Latn.json', 'public/locales/hi.json',
  'public/locales/ur.json', 'public/locales/fa.json',
  'api/panel.js', 'data/live.json', 'lib/studio-data.json', 'public/manifest.webmanifest'
];
const h = crypto.createHash('sha256');
let counted = 0;
for (const p of parts) {
  const f = path.join(root, p);
  if (!fs.existsSync(f)) continue;
  h.update(fs.readFileSync(f));
  counted++;
}
if (!counted) { console.error('make-version: nothing to hash, refusing to write a fake stamp'); process.exit(1); }
// Sha build se aata hai (VERCEL_GIT_COMMIT_SHA), haath se nahi. Env na ho (local build) to
// content hash chalta hai - par tab log saaf likhta hai ki wo commit sha nahi hai.
const commit = String(process.env.VERCEL_GIT_COMMIT_SHA || '').trim();
const sha = commit ? commit.slice(0, 12) : h.digest('hex').slice(0, 12);
const stamp = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const line = 'zama-studio ' + stamp + ' ' + sha + '\n';
const out = path.join(root, 'public/version.txt');
fs.writeFileSync(out, line);
console.log('wrote ' + out + ': ' + line.trim() + (commit ? ' (commit sha)' : ' (content hash - VERCEL_GIT_COMMIT_SHA nahi mila)'));
