'use strict';

/**
 * Lightweight server-side validation helpers.
 *
 * The backend is the source of truth for data integrity, so every controller
 * validates its input here (independent of any client-side Zod validation).
 * On the first failure an `ApiError(400, ...)` is thrown.
 */

const { ApiError } = require('./errorHandler');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const GENDERS = ['male', 'female', 'other'];
const SEVERITIES = ['mild', 'moderate', 'severe'];

function fail(message) {
  throw new ApiError(400, message);
}

/** @returns {boolean} */
function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

/** @returns {boolean} true when the string is a real, past (or today) date */
function isValidPastDate(value) {
  if (!ISO_DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return false;
  // Compare against end of today (UTC) so "today" counts as valid/past.
  const now = new Date();
  const endOfToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59);
  return d.getTime() <= endOfToday;
}

/**
 * Validate login credentials.
 * username: 3-50 chars, password: min 8 chars.
 */
function validateLogin(body) {
  const { username, password } = body || {};
  if (!isNonEmptyString(username) || username.trim().length < 3 || username.trim().length > 50) {
    fail('Username is required and must be 3-50 characters');
  }
  if (!isNonEmptyString(password) || password.length < 8) {
    fail('Password is required and must be at least 8 characters');
  }
  return { username: username.trim(), password };
}

/** Validate + normalize a doctor payload. */
function validateDoctor(body) {
  const b = body || {};
  if (!isNonEmptyString(b.first_name) || b.first_name.trim().length < 2) fail('first_name must be at least 2 characters');
  if (!isNonEmptyString(b.last_name) || b.last_name.trim().length < 2) fail('last_name must be at least 2 characters');
  if (!isNonEmptyString(b.specialization)) fail('specialization is required');
  if (!isNonEmptyString(b.department)) fail('department is required');
  if (b.email != null && b.email !== '' && !EMAIL_RE.test(b.email)) fail('email must be a valid email address');

  return {
    first_name: b.first_name.trim(),
    last_name: b.last_name.trim(),
    specialization: b.specialization.trim(),
    department: b.department.trim(),
    phone: isNonEmptyString(b.phone) ? b.phone.trim() : null,
    email: isNonEmptyString(b.email) ? b.email.trim() : null,
  };
}

/** Validate + normalize a patient payload. */
function validatePatient(body) {
  const b = body || {};
  if (!isNonEmptyString(b.first_name) || b.first_name.trim().length < 2) fail('first_name must be at least 2 characters');
  if (!isNonEmptyString(b.last_name) || b.last_name.trim().length < 2) fail('last_name must be at least 2 characters');
  if (!isNonEmptyString(b.date_of_birth) || !isValidPastDate(b.date_of_birth)) fail('date_of_birth must be a valid date in the past (YYYY-MM-DD)');
  if (!GENDERS.includes(b.gender)) fail(`gender must be one of: ${GENDERS.join(', ')}`);

  const doctorId = Number(b.doctor_id);
  if (!Number.isInteger(doctorId) || doctorId <= 0) fail('doctor_id is required and must reference an existing doctor');

  return {
    first_name: b.first_name.trim(),
    last_name: b.last_name.trim(),
    date_of_birth: b.date_of_birth,
    gender: b.gender,
    address: isNonEmptyString(b.address) ? b.address.trim() : null,
    phone: isNonEmptyString(b.phone) ? b.phone.trim() : null,
    doctor_id: doctorId,
  };
}

/** Validate + normalize an illness payload. */
function validateIllness(body) {
  const b = body || {};
  if (!isNonEmptyString(b.icd_code) || b.icd_code.trim().length < 2 || b.icd_code.trim().length > 10) {
    fail('icd_code is required and must be 2-10 characters');
  }
  if (!isNonEmptyString(b.description)) fail('description is required');
  if (!SEVERITIES.includes(b.severity)) fail(`severity must be one of: ${SEVERITIES.join(', ')}`);
  if (!isNonEmptyString(b.diagnosis_date) || !isValidPastDate(b.diagnosis_date)) fail('diagnosis_date must be a valid date in the past (YYYY-MM-DD)');

  const patientId = Number(b.patient_id);
  if (!Number.isInteger(patientId) || patientId <= 0) fail('patient_id is required and must reference an existing patient');

  return {
    icd_code: b.icd_code.trim(),
    description: b.description.trim(),
    severity: b.severity,
    diagnosis_date: b.diagnosis_date,
    patient_id: patientId,
  };
}

/**
 * Parse a route :id param into a positive integer or throw 400.
 * @param {string} raw
 * @returns {number}
 */
function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) fail('Invalid id parameter');
  return id;
}

module.exports = {
  validateLogin,
  validateDoctor,
  validatePatient,
  validateIllness,
  parseId,
  GENDERS,
  SEVERITIES,
};
