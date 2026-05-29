import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

const STORE_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(STORE_DIR, 'store.json');

async function ensureStore() {
  try {
    await fs.mkdir(STORE_DIR, { recursive: true });
    await fs.access(STORE_FILE);
  } catch (e) {
    const initial = { users: [], presences: [], sessions: [] };
    await fs.writeFile(STORE_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

export async function readStore() {
  await ensureStore();
  const raw = await fs.readFile(STORE_FILE, 'utf8');
  return JSON.parse(raw);
}

export async function writeStore(store) {
  await ensureStore();
  await fs.writeFile(STORE_FILE, JSON.stringify(store, null, 2), 'utf8');
}

export function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export function makeId(prefix = '') {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 10000).toString(36);
}
