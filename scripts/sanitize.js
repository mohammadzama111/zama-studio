// Public-safe filter: drops admin/dashboard/backup/contact links and masks emails and phone numbers.
const BAD = /(supabase\.com\/dashboard|vercel\.com\/[^/]*\/|console\.tencentcloud|drive\.google\.com|zama-backups|files\.instinct\.com|zama-work-hub|wa\.me\/|github\.com\/[^/]+\/[^/]+\/(settings|actions)|\/api\/)/i;
const mask = s => {
  const t = String(s == null ? '' : s);
  // A link is a link: masking digits inside a URL turns it into a dead address.
  if (/^https?:\/\//i.test(t)) return t;
  return t
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email hidden]')
    // Only a standalone phone-like number is masked. Digits inside a version, branch or date
    // (site55-2026-12-11) are not a phone number, and masking them prints a broken name.
    .replace(/(?<![\w-])\+?\d[\d\s-]{8,}\d(?![\w-])/g, m => (/\d{4}-\d{2}-\d{2}/.test(m) ? m : '[number hidden]'));
};
module.exports = function sanitize(out) {
  const walk = v => Array.isArray(v) ? v.map(walk) : (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : typeof v === 'string' ? mask(v) : v;
  const o = walk(out);
  for (const w of o.works || []) w.links = (w.links || []).filter(l => l && l.href && !BAD.test(l.href));
  return o;
};
