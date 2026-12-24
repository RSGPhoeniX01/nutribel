const { ANALYTICS_EVENTS } = require('../lib/analytics-events');

module.exports = function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const body = req.body;
  if (!body || Array.isArray(body) || Object.keys(body).length !== 1 ||
      typeof body.event !== 'string' || !ANALYTICS_EVENTS.has(body.event)) {
    return res.status(400).json({ error: 'Invalid analytics event.' });
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(204).end();
};
