// Public-safe filter: drops admin/dashboard/backup/contact links and masks emails and phone numbers.
const BAD = /(supabase\.com\/dashboard|vercel\.com\/[^/]*\/|console\.tencentcloud|drive\.google\.com|zama-backups|files\.instinct\.com|zama-work-hub|wa\.me\/|github\.com\/[^/]+\/[^/]+\/(settings|actions)|\/api\/)/i;
const mask = s => String(s == null ? '' : s)
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email hidden]')
  .replace(/(\+?\d[\d\s-]{9,}\d)/g, '[number hidden]');
module.exports = function sanitize(out) {
  const walk = v => Array.isArray(v) ? v.map(walk) : (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : typeof v === 'string' ? mask(v) : v;
  const o = walk(out);
  for (const w of o.works || []) w.links = (w.links || []).filter(l => l && l.href && !BAD.test(l.href));
  return o;
};
