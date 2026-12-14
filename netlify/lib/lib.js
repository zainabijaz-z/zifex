const crypto = require('crypto');
const COOKIE = 'zi_sess';
const TTL = 8 * 3600; // session lifetime: 8 hours
const fails = new Map(); // best-effort brute-force limiter (per server instance)

function eq(a, b) {
  const h = (x) => crypto.createHash('sha256').update(String(x)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
}
function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET missing or too short');
  return s;
}
function sign(p) { return crypto.createHmac('sha256', secret()).update(p).digest('base64url'); }
function makeSession() {
  const p = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + TTL })).toString('base64url');
  return p + '.' + sign(p);
}
function hasSession(req) {
  const m = (req.headers.cookie || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  if (!m) return false;
  const [p, s] = m[1].split('.');
  if (!p || !s || !eq(sign(p), s)) return false;
  try { return JSON.parse(Buffer.from(p, 'base64url').toString()).exp > Date.now() / 1000; } catch (e) { return false; }
}
function cookie(v, age) {
  return COOKIE + '=' + v + '; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=' + age;
}
function verifyPassword(pw) {
  const parts = String(process.env.ADMIN_PASSWORD_HASH || '').split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const want = Buffer.from(parts[2], 'hex');
  const got = crypto.scryptSync(String(pw), Buffer.from(parts[1], 'hex'), want.length);
  return crypto.timingSafeEqual(got, want);
}
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32dec(s) {
  let bits = '';
  for (const c of s.replace(/=+$/, '').replace(/\s/g, '').toUpperCase()) {
    const v = B32.indexOf(c); if (v >= 0) bits += v.toString(2).padStart(5, '0');
  }
  const o = []; for (let i = 0; i + 8 <= bits.length; i += 8) o.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(o);
}
function hotp(key, n) {
  const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(n));
  const h = crypto.createHmac('sha1', key).update(b).digest(), o = h[19] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, '0');
}
function totpOk(sec, code) {
  const k = b32dec(sec), t = Math.floor(Date.now() / 30000); code = String(code || '').replace(/\s/g, '');
  let ok = false; for (let d = -1; d <= 1; d++) if (eq(hotp(k, t + d), code)) ok = true;
  return ok;
}
function ip(req) { return String((req.headers['x-nf-client-connection-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket.remoteAddress || 'x').trim(); }
function blocked(req) { const f = fails.get(ip(req)); return !!f && f.n >= 5 && Date.now() < f.until; }
function fail(req) { const k = ip(req), f = fails.get(k) || { n: 0 }; f.n++; f.until = Date.now() + 15 * 60000; fails.set(k, f); }
function clear(req) { fails.delete(ip(req)); }
// CSRF guard: custom header (cannot be sent cross-site without CORS) + same-origin check
function sameSite(req) {
  if (req.headers['x-admin'] !== '1') return false;
  const o = req.headers.origin; if (!o) return true;
  try { return new URL(o).host === req.headers.host; } catch (e) { return false; }
}
function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}
module.exports = { makeSession, hasSession, cookie, verifyPassword, totpOk, blocked, fail, clear, sameSite, send, TTL };
