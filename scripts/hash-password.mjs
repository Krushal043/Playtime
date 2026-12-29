import crypto from 'node:crypto';

const password = process.argv[2];

if (!password) {
  console.error('Usage: node scripts/hash-password.mjs "<your-password>"');
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString('hex');
const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
const hash = `scrypt$16384$8$1$${salt}$${derived.toString('hex')}`;

console.log('\nPaste this into your .env file as ADMIN_PASSWORD_HASH:\n');
console.log(`ADMIN_PASSWORD_HASH=${hash}\n`);
console.log('Then remove plaintext ADMIN_PASSWORD from .env.\n');
