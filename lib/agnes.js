// Agnes AI (apihub.agnes-ai.com) for the Studio.
//
// One value authenticates it, not a pair: Authorization: Bearer <token> from AGNES_API_KEY.
// Free of charge, but inference runs on a shared queue that can answer 503 at peak, so every
// caller here must treat a failure as "try later", never as "this feature is broken".
//
// Images come back as a URL on Agnes's CDN, synchronously, in about 12 seconds.
// Video does NOT belong in a serverless request: a 4-12s clip takes 90s-15min upstream, so it
// needs a submit + poll job store before it can be offered here.

const BASE = (process.env.AGNES_BASE || 'https://apihub.agnes-ai.com/v1').replace(/\/+$/, '');

function withTimeout(p, ms) {
  return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
}

async function agnesImage(prompt, size) {
  const key = process.env.AGNES_API_KEY;
  if (!key) throw new Error('no_key');
  const model = process.env.AGNES_IMAGE_MODEL || 'agnes-image-2.5-flash';
  const r = await withTimeout(fetch(BASE + '/images/generations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({ model, prompt: String(prompt).slice(0, 900), n: 1, size: size || '1024x1024' })
  }), 25000);
  if (!r.ok) throw new Error('status_' + r.status);
  const j = await r.json().catch(() => null);
  const item = j && j.data && j.data[0];
  const url = item && item.url;
  if (!url) throw new Error('empty');
  return { url, model };
}

module.exports = { agnesImage };
