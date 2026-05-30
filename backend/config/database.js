'use strict';

/**
 * MySQL connection pool (mysql2/promise).
 *
 * A pool is created once and reused across the app. All models import the
 * exported `pool` and run parameterized queries through it, which keeps the
 * app safe from SQL injection and avoids per-request connection overhead.
 */

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'tybt',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
  // Return DATE columns as 'YYYY-MM-DD' strings instead of JS Date objects so
  // timezone shifts never corrupt date_of_birth / diagnosis_date values.
  dateStrings: true,
});

/**
 * Verify the database is reachable on startup. Throws on failure so the
 * server can fail fast with a clear message.
 */
async function assertConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
  } finally {
    conn.release();
  }
}

module.exports = { pool, assertConnection };
