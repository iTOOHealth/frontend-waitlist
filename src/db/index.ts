import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

const connectionString = process.env.POSTGRES_DATABASE_URL || '';

if (!connectionString) {
  console.warn('Warning: POSTGRES_DATABASE_URL environment variable is missing.');
}

const sql = neon(connectionString);
export const db = drizzle(sql, { schema });
