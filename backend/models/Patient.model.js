'use strict';

/**
 * Patient model — data access for the `patients` table.
 * Every query uses parameterized placeholders.
 */

const { pool } = require('../config/database');

// Columns returned by list/detail queries, joined with the assigned doctor.
const SELECT_WITH_DOCTOR = `
  SELECT p.id, p.first_name, p.last_name, p.date_of_birth, p.gender, p.address,
         p.phone, p.doctor_id, p.created_at, p.updated_at,
         CONCAT(d.first_name, ' ', d.last_name) AS doctor_name,
         d.specialization AS doctor_specialization,
         d.department     AS doctor_department
    FROM patients p
    JOIN doctors d ON d.id = p.doctor_id
`;

const PatientModel = {
  /**
   * List patients with optional name search and doctor filter.
   * @param {{ search?: string, doctor_id?: number|string }} [filters]
   * @returns {Promise<object[]>}
   */
  async findAll({ search, doctor_id } = {}) {
    const clauses = [];
    const params = [];

    if (search) {
      clauses.push('(p.first_name LIKE ? OR p.last_name LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like);
    }
    if (doctor_id) {
      clauses.push('p.doctor_id = ?');
      params.push(doctor_id);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const [rows] = await pool.execute(
      `${SELECT_WITH_DOCTOR} ${where} ORDER BY p.last_name, p.first_name`,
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
      `${SELECT_WITH_DOCTOR} WHERE p.id = ? LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },

  /**
   * Full profile: patient + assigned doctor object + illness history.
   * @param {number} id
   * @returns {Promise<object|null>}
   */
  async findProfile(id) {
    const patient = await this.findById(id);
    if (!patient) return null;

    const [doctorRows] = await pool.execute(
      `SELECT id, first_name, last_name, specialization, department, phone, email
         FROM doctors WHERE id = ? LIMIT 1`,
      [patient.doctor_id]
    );

    const [illnesses] = await pool.execute(
      `SELECT id, icd_code, description, severity, diagnosis_date, patient_id,
              created_at, updated_at
         FROM illnesses
        WHERE patient_id = ?
        ORDER BY diagnosis_date DESC`,
      [id]
    );

    return {
      patient,
      doctor: doctorRows[0] || null,
      illnesses,
    };
  },

  /**
   * @param {object} data
   * @returns {Promise<object>} the created patient
   */
  async create(data) {
    const { first_name, last_name, date_of_birth, gender, address, phone, doctor_id } = data;
    const [result] = await pool.execute(
      `INSERT INTO patients
         (first_name, last_name, date_of_birth, gender, address, phone, doctor_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [first_name, last_name, date_of_birth, gender, address ?? null, phone ?? null, doctor_id]
    );
    return this.findById(result.insertId);
  },

  /**
   * @param {number} id
   * @param {object} data
   * @returns {Promise<object|null>}
   */
  async update(id, data) {
    const { first_name, last_name, date_of_birth, gender, address, phone, doctor_id } = data;
    await pool.execute(
      `UPDATE patients
          SET first_name = ?, last_name = ?, date_of_birth = ?, gender = ?,
              address = ?, phone = ?, doctor_id = ?
        WHERE id = ?`,
      [first_name, last_name, date_of_birth, gender, address ?? null, phone ?? null, doctor_id, id]
    );
    return this.findById(id);
  },

  /**
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async remove(id) {
    const [result] = await pool.execute('DELETE FROM patients WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  /**
   * Latest N patients for the dashboard.
   * @param {number} [limit=5]
   * @returns {Promise<object[]>}
   */
  async findRecent(limit = 5) {
    // LIMIT cannot be bound as a placeholder in some MySQL configs, so coerce
    // to a safe integer and interpolate.
    const safeLimit = Number.isInteger(limit) && limit > 0 ? limit : 5;
    const [rows] = await pool.execute(
      `${SELECT_WITH_DOCTOR} ORDER BY p.created_at DESC LIMIT ${safeLimit}`
    );
    return rows;
  },

  /** @returns {Promise<number>} total patient count */
  async count() {
    const [rows] = await pool.execute('SELECT COUNT(*) AS total FROM patients');
    return rows[0].total;
  },
};

module.exports = PatientModel;
