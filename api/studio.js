const data = require('../lib/studio-data.json');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (req.method !== 'GET' && req.method !== 'POST') { res.status(405).json({ ok: false }); return; }
  res.status(200).json(data);
};
