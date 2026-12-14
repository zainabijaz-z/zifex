// Run once on your computer:  node tools/setup.js "YourStrongPassword"
const c = require('crypto');
const pw = process.argv[2];
if (!pw || pw.length < 12) { console.log('Usage: node tools/setup.js "password (12+ characters)"'); process.exit(1); }
const salt = c.randomBytes(16);
const hash = 'scrypt$' + salt.toString('hex') + '$' + c.scryptSync(pw, salt, 64).toString('hex');
const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = '', sec = '';
c.randomBytes(20).forEach((x) => bits += x.toString(2).padStart(8, '0'));
for (let i = 0; i < bits.length; i += 5) sec += B[parseInt(bits.slice(i, i + 5), 2)];
console.log('\nAdd these in Vercel > Project > Settings > Environment Variables:\n');
console.log('ADMIN_PASSWORD_HASH=' + hash);
console.log('ADMIN_TOTP_SECRET=' + sec);
console.log('SESSION_SECRET=' + c.randomBytes(32).toString('hex'));
console.log('\nOpen this link/secret in Google Authenticator / Microsoft Authenticator (add key manually):');
console.log('Secret: ' + sec);
console.log('otpauth://totp/ZIFEX%20Admin?secret=' + sec + '&issuer=zifex.online\n');
