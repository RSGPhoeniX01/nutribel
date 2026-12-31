const { extractBrandLabelFromImages } = require('../lib/gemini-brand-extract');
const { checkRateLimit } = require('../lib/rate-limit');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const rl = checkRateLimit(req);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      error: 'Too many scan requests. Please wait a few minutes and try again.',
      retryAfterSec: rl.retryAfterSec
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const data = await extractBrandLabelFromImages(body.images);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ ok: true, data });
  } catch (err) {
    const status = err.statusCode || 500;
    console.error('[brand-extract error]', status, err.message);
    return res.status(status).json({ ok: false, error: err.message || 'Brand extraction failed.' });
  }
};
