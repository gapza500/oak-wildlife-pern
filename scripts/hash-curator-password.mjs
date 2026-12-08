import { randomBytes, scryptSync } from 'node:crypto';

if (!process.env.CURATOR_PASSWORD) throw new Error('CURATOR_PASSWORD is required');
const salt = randomBytes(16);
const hash = scryptSync(process.env.CURATOR_PASSWORD, salt, 64);
console.log(`${salt.toString('hex')}:${hash.toString('hex')}`);

