const buckets = new Map();

function getClientIp(req) {
  const xff = req.headers && req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) return xff.split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || req.ip || 'unknown';
}

function checkRateLimit(req) {
  const maxReq = parseInt(process.env.RATE_LIMIT_MAX || '15', 10);
  const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10);
  const ip = getClientIp(req);
  const now = Date.now();

  let timestamps = (buckets.get(ip) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxReq) {
    const retryAfterSec = Math.ceil((timestamps[0] + windowMs - now) / 1000);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  timestamps.push(now);
  buckets.set(ip, timestamps);
  if (buckets.size > 5000) buckets.delete(buckets.keys().next().value);
  return { allowed: true, remaining: maxReq - timestamps.length, retryAfterSec: 0 };
}

module.exports = { checkRateLimit, getClientIp };