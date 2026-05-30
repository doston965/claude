'use strict';

/**
 * Doctor model — data access for the `doctors` table.
 * Every query uses parameterized placeholders.
 */

const { pool } = require('../config/database');

const DoctorModel = {
  /**
   * List doctors with optional search (name/specialization/email) and
   * department filter.
   * @param {{ search?: string, dept?: string }} [filters]
   * @returns {Promise<object[]>}
   */
  async findAll({ search, dept } = {}) {
    const clauses = [];
    const params = [];

    if (search) {
      clauses.push(
        '(first_name LIKE ? OR last_name LIKE ? OR specialization LIKE ? OR email LIKE ?)'
      );
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    if (dept) {
      clauses.push('department = ?');
      params.push(dept);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const [rows] = await pool.execute(
      `SELECT id, first_name, last_name, specialization, department, phone, email,
              created_at, updated_at
         FROM doctors
         ${where}
         ORDER BY last_name, first_name`,
      params
    );
    return rows;
  },

  /**
   * @param {number} id
   * @returns {Promise<object|null>}
   */
  async findById(id) {
    const [rows] = await pool.execute(
      `SELECT id, first_name, last_name, specialization, department, phone, email,
              created_at, updated_at
         FROM doctors WHERE id = ? LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },

  /**
   * @param {object} data
   * @returns {Promise<object>} the created doctor
   */
  async create(data) {
    const { first_name, last_name, specialization, department, phone, email } = data;
    const [result] = await pool.execute(
      `INSERT INTO doctors (first_name, last_name, specialization, department, phone, email)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [first_name, last_name, specialization, department, phone ?? null, email ?? null]
    );
    return this.findById(result.insertId);
  },

  /**
   * @param {number} id
   * @param {object} data
   * @returns {Promise<object|null>} the updated doctor (or null if not found)
   */
  async update(id, data) {
    const { first_name, last_name, specialization, department, phone, email } = data;
    await pool.execute(
      `UPDATE doctors
          SET first_name = ?, last_name = ?, specialization = ?, department = ?,
              phone = ?, email = ?
        WHERE id = ?`,
      [first_name, last_name, specialization, department, phone ?? null, email ?? null, id]
    );
    return this.findById(id);
  },

  /**
   * @param {number} id
   * @returns {Promise<boolean>} true if a row was deleted
   */
  async remove(id) {
    const [result] = await pool.execute('DELETE FROM doctors WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  /** @returns {Promise<number>} total doctor count */
  async count() {
    const [rows] = await pool.execute('SELECT COUNT(*) AS total FROM doctors');
    return rows[0].total;
  },
};

module.exports = DoctorModel;
