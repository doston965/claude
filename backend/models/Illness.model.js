'use strict';

/**
 * Illness model — data access for the `illnesses` table.
 * Every query uses parameterized placeholders.
 */

const { pool } = require('../config/database');

const SELECT_WITH_PATIENT = `
  SELECT i.id, i.icd_code, i.description, i.severity, i.diagnosis_date,
         i.patient_id, i.created_at, i.updated_at,
         CONCAT(p.first_name, ' ', p.last_name) AS patient_name
    FROM illnesses i
    JOIN patients p ON p.id = i.patient_id
`;

const IllnessModel = {
  /**
   * List illnesses with optional patient filter, severity filter, and
   * patient-name search.
   * @param {{ patient_id?: number|string, severity?: string, search?: string }} [filters]
   * @returns {Promise<object[]>}
   */
  async findAll({ patient_id, severity, search } = {}) {
    const clauses = [];
    const params = [];

    if (patient_id) {
      clauses.push('i.patient_id = ?');
      params.push(patient_id);
    }
    if (severity) {
      clauses.push('i.severity = ?');
      params.push(severity);
    }
    if (search) {
      clauses.push('(p.first_name LIKE ? OR p.last_name LIKE ? OR i.icd_code LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const [rows] = await pool.execute(
      `${SELECT_WITH_PATIENT} ${where} ORDER BY i.diagnosis_date DESC`,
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
      `${SELECT_WITH_PATIENT} WHERE i.id = ? LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },

  /**
   * @param {object} data
   * @returns {Promise<object>}
   */
  async create(data) {
    const { icd_code, description, severity, diagnosis_date, patient_id } = data;
    const [result] = await pool.execute(
      `INSERT INTO illnesses (icd_code, description, severity, diagnosis_date, patient_id)
       VALUES (?, ?, ?, ?, ?)`,
      [icd_code, description, severity, diagnosis_date, patient_id]
    );
    return this.findById(result.insertId);
  },

  /**
   * @param {number} id
   * @param {object} data
   * @returns {Promise<object|null>}
   */
  async update(id, data) {
    const { icd_code, description, severity, diagnosis_date, patient_id } = data;
    await pool.execute(
      `UPDATE illnesses
          SET icd_code = ?, description = ?, severity = ?, diagnosis_date = ?, patient_id = ?
        WHERE id = ?`,
      [icd_code, description, severity, diagnosis_date, patient_id, id]
    );
    return this.findById(id);
  },

  /**
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async remove(id) {
    const [result] = await pool.execute('DELETE FROM illnesses WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  /** @returns {Promise<number>} total illness count */
  async count() {
    const [rows] = await pool.execute('SELECT COUNT(*) AS total FROM illnesses');
    return rows[0].total;
  },
};

module.exports = IllnessModel;
