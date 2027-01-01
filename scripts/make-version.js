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

// public/app/version.json - isse app khud poochh sakta hai ki naya build aaya hai ya nahi.
// Sha APK ke asli bytes se banta hai (haath se nahi), is liye feed aur file kabhi alag nahi ho sakte.
// APK na mile to build fail hota hai - chup-chaap purana feed nahi bachta.
const apkDir = path.join(root, 'public/app');  // ek hi jagah: /app/ canonical
// Sabse naya APK chuno, pehla file nahi: readdir ka tarteeb platform par badalta hai, aur purana
// APK jeet jaye to feed purana version batata rehta hai (aur app update nahi dekhta).
const apkFiles = fs.existsSync(apkDir)
  ? fs.readdirSync(apkDir).filter((f) => /^zama-studio-.*\.apk$/.test(f))
  : [];
const apkVer = (f) => {
  const m = f.match(/(\d+)\.(\d+)\.(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
};
const apkName = apkFiles.sort((a, b) => {
  const A = apkVer(a), B = apkVer(b);
  for (let i = 0; i < 3; i++) if (A[i] !== B[i]) return B[i] - A[i];
  return 0;
})[0] || null;
if (!apkName) {
  console.error('make-version: public/app/zama-studio-*.apk nahi mila - app/version.json nahi bana');
  process.exit(1);
}
const apkBuf = fs.readFileSync(path.join(apkDir, apkName));
const apkSha = crypto.createHash('sha256').update(apkBuf).digest('hex');
const apkVm = apkName.match(/zama-studio-(.+)\.apk$/);
// versionCode APK ke andar hota hai par yahan aapt nahi chalta, is liye ek chhoti map file me rakha hai
// (public/apk/versions.json). Na mile to 0 - jhoota number nahi.
let vcodes = {};
try { vcodes = JSON.parse(fs.readFileSync(path.join(apkDir, 'versions.json'), 'utf8')) || {}; } catch (e) {}
const versionName = apkVm ? apkVm[1] : 'unknown';
const versionCode = Number(vcodes[versionName] || 0);
const feed = {
  // purana shape (site ka apna): package, versionName, sizeBytes
  package: 'com.zama.studio',
  versionName: versionName,
  sizeBytes: apkBuf.length,
  // app ka shape (jo pehle app host deta tha): schema, applicationId, versionCode, bytes
  schema: 1,
  applicationId: 'com.zama.studio',
  versionCode: versionCode,
  bytes: apkBuf.length,
  sha256: apkSha,
  apkUrl: 'https://zama-studio.vercel.app/app/' + apkName,
  built_at: stamp
};
fs.mkdirSync(path.join(root, 'public/app'), { recursive: true });
fs.writeFileSync(path.join(root, 'public/app/version.json'), JSON.stringify(feed, null, 1) + '\n');
console.log('wrote public/app/version.json: ' + feed.versionName + ' sha ' + apkSha.slice(0, 12) + ' ' + apkBuf.length + ' bytes');
