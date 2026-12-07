'use strict';
const crypto = require('node:crypto');
// This is a single-instance private preview gate, not production identity or RBAC.
// Codes must be generated randomly (at least 32 characters) and provided via the
// environment; never commit them. Sessions are lost when the server restarts.
function createPreviewAuth(rawCodes, options = {}) {
  const codes = (rawCodes || '').split(',').map(x=>x.trim()).filter(Boolean);
  const configured = codes.length > 0 && codes.every(x => x.length >= 32) && new Set(codes).size === codes.length;
  const hashes = configured ? codes.map(x=>crypto.createHash('sha256').update(x).digest()) : [];
  const sessions = new Map(), attempts = new Map();
  const now = options.now || Date.now;
  const sessionLifetime = 8 * 60 * 60 * 1000, windowMs = 15 * 60 * 1000;
  function allowed(ip) {
    const t=now(); let entry=attempts.get(ip);
    if (!entry || entry.until <= t) {entry={count:0,until:t+windowMs}; attempts.set(ip,entry);}
    return entry.count < 10;
  }
  function authenticate(ip, code) {
    if (!configured || !allowed(ip)) return false;
    const candidate=crypto.createHash('sha256').update(typeof code === 'string' ? code : '').digest();
    // Compare all hashes to avoid identifying which code matched by early return.
    let match=0; for (const hash of hashes) match |= Number(crypto.timingSafeEqual(hash,candidate));
    if (!match) {attempts.get(ip).count++; return false;}
    attempts.delete(ip);
    const token=crypto.randomBytes(32).toString('base64url');
    sessions.set(token,now()+sessionLifetime); return token;
  }
  function verify(token) {const expires=sessions.get(token); if (!expires || expires<=now()) {if(token) sessions.delete(token); return false;} return true;}
  function logout(token){sessions.delete(token);}
  function cleanup(){const t=now();for(const [k,v] of sessions) if(v<=t)sessions.delete(k);for(const [k,v] of attempts) if(v.until<=t)attempts.delete(k);}
  return {configured,allowed,authenticate,verify,logout,cleanup};
}
module.exports={createPreviewAuth};
