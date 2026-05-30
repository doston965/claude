'use strict';

/**
 * User model — data access for the `users` table.
 * All queries are parameterized (mysql2 placeholders) to prevent SQL injection.
 */

const { pool } = require('../config/database');

const UserModel = {
  /**
   * Find a user by username (includes the password hash for verification).
   * @param {string} username
   * @returns {Promise<object|null>}
   */
  async findByUsername(username) {
    const [rows] = await pool.execute(
      'SELECT id, username, password, role, created_at FROM users WHERE username = ? LIMIT 1',
      [username]
    );
    return rows[0] || null;
  },

  /**
   * Find a user by id (no password hash returned).
   * @param {number} id
   * @returns {Promise<object|null>}
   */
  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, username, role, created_at FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  },
};

module.exports = UserModel;
