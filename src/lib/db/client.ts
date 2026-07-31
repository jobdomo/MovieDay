import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

// Create a connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Initialize Drizzle with the pool
export const db = drizzle(pool, { schema });

// For server-side operations only
export async function getDb() {
  return db;
}

// Connection test (use in healthcheck endpoints)
export async function testDbConnection(): Promise<boolean> {
  try {
    const result = await pool.query("SELECT 1");
    return result.rows.length > 0;
  } catch (error) {
    console.error("Database connection error:", error);
    return false;
  }
}

// Gracefully close connection
export async function closeDbConnection(): Promise<void> {
  await pool.end();
}

export default db;
