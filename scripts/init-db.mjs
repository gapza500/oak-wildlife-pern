import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Client } = pg;
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const sqlFiles = [
  'db/schema.sql',
  'db/seed.sql',
  'db/002_dark_beach_source.sql',
  'db/003_macaque_food.sql',
  'db/004_c6_exhibit_facts.sql',
];
const additiveMigrations = ['db/005_support_venues.sql'];

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required');
}

const client = new Client({ connectionString: process.env.DATABASE_URL });

try {
  await client.connect();
  const { rows: [status] } = await client.query(`
    SELECT to_regclass('public.exhibits') AS exhibits_table,
           to_regclass('public.exhibit_sources') AS sources_table
  `);

  if (status.exhibits_table || status.sources_table) {
    if (!status.exhibits_table || !status.sources_table) {
      throw new Error('Database is partially initialized; refusing to overwrite it');
    }
    const { rows: [{ count }] } = await client.query('SELECT count(*)::int AS count FROM exhibits');
    if (count !== 6) {
      throw new Error(`Expected 6 existing exhibits, found ${count}; refusing to overwrite`);
    }
    console.log('Database already contains 6 exhibits; base seed skipped.');
  } else {
    await client.query('BEGIN');
    for (const relativePath of sqlFiles) {
      const sql = await fs.readFile(path.join(root, relativePath), 'utf8');
      await client.query(sql);
      console.log(`Applied ${relativePath}`);
    }
    const { rows: [{ count }] } = await client.query('SELECT count(*)::int AS count FROM exhibits');
    if (count !== 6) throw new Error(`Seed validation failed: expected 6 exhibits, found ${count}`);
    await client.query('COMMIT');
    console.log('Database initialized with 6 exhibits.');
  }
  for (const relativePath of additiveMigrations) {
    const sql = await fs.readFile(path.join(root, relativePath), 'utf8');
    await client.query(sql);
    console.log(`Applied additive migration ${relativePath}`);
  }
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  throw error;
} finally {
  await client.end().catch(() => {});
}

