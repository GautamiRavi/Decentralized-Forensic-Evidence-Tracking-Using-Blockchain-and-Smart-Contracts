import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { pool } from './pool';

async function initDb() {
  console.log('Connecting to PostgreSQL database...');
  try {
    const timeRes = await pool.query('SELECT NOW()');
    console.log(`Connected to PostgreSQL. Server time: ${timeRes.rows[0].now}`);

   const schemaPath = path.resolve(process.cwd(), '../../database/schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found at: ${schemaPath}`);
    }

    console.log(`Reading SQL schema from ${schemaPath}...`);
    const sql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Applying schema and seed data...');
    await pool.query(sql);

    console.log('Database initialized successfully with all tables and seed data!');
    process.exit(0);
  } catch (err: any) {
    console.error('Failed to initialize database:', err.message);
    process.exit(1);
  }
}

initDb();
