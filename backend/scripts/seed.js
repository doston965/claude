'use strict';

/**
 * Programmatic seed script (alternative to database/seed.sql).
 *
 * Hashes the demo passwords at runtime with bcrypt so the hashes always match
 * the installed bcrypt version. Safe to re-run: it truncates the tables first.
 *
 * Usage:
 *   npm run seed        (from /backend, after configuring .env + schema.sql)
 */

require('dotenv').config();

const bcrypt = require('bcrypt');
const { pool } = require('../config/database');

const ROUNDS = Number(process.env.BCRYPT_ROUNDS) || 12;

const USERS = [
  { username: 'admin', password: 'admin1234', role: 'admin' },
  { username: 'clinician', password: 'clinician1234', role: 'clinician' },
  { username: 'receptionist', password: 'reception1234', role: 'receptionist' },
];

const DOCTORS = [
  ['Aziza', 'Karimova', 'Cardiology', 'Internal Medicine', '+998901112233', 'a.karimova@caretrack.example'],
  ['Bobur', 'Toshmatov', 'Pediatrics', 'Pediatrics', '+998901112244', 'b.toshmatov@caretrack.example'],
  ['Dilnoza', 'Yusupova', 'Dermatology', 'Outpatient', '+998901112255', 'd.yusupova@caretrack.example'],
];

const PATIENTS = [
  ['Jasur', 'Rakhimov', '1985-04-12', 'male', 'Yunusobod 12, Tashkent', '+998935550101', 1],
  ['Madina', 'Ergasheva', '1992-09-30', 'female', 'Chilonzor 5, Tashkent', '+998935550102', 1],
  ['Sardor', 'Aliyev', '2015-01-20', 'male', 'Mirzo Ulugbek 8, Tashkent', '+998935550103', 2],
  ['Laylo', 'Saidova', '2018-07-05', 'female', 'Sergeli 21, Tashkent', '+998935550104', 2],
  ['Otabek', 'Nazarov', '1978-11-11', 'male', 'Yakkasaray 3, Tashkent', '+998935550105', 3],
  ['Nigora', 'Qodirova', '1990-02-14', 'female', 'Shayxontohur 9, Tashkent', '+998935550106', 3],
  ['Rustam', 'Sobirov', '1965-06-23', 'male', 'Olmazor 17, Tashkent', '+998935550107', 1],
  ['Gulnora', 'Mirzaeva', '2000-12-01', 'female', 'Bektemir 4, Tashkent', '+998935550108', 2],
  ['Akmal', 'Juraev', '1995-08-19', 'male', 'Uchtepa 11, Tashkent', '+998935550109', 3],
  ['Sevara', 'Inoyatova', '1988-03-08', 'female', 'Mirobod 6, Tashkent', '+998935550110', 1],
];

const ILLNESSES = [
  ['I10', 'Essential (primary) hypertension', 'moderate', '2024-01-15', 1],
  ['E11.9', 'Type 2 diabetes mellitus without complications', 'moderate', '2024-02-02', 1],
  ['J45.9', 'Asthma, unspecified', 'mild', '2024-03-10', 2],
  ['B34.9', 'Viral infection, unspecified', 'mild', '2024-04-21', 3],
  ['J06.9', 'Acute upper respiratory infection', 'mild', '2024-05-05', 4],
  ['L20.9', 'Atopic dermatitis, unspecified', 'mild', '2024-05-18', 5],
  ['I50.9', 'Heart failure, unspecified', 'severe', '2024-06-01', 7],
  ['M54.5', 'Low back pain', 'moderate', '2024-06-12', 6],
  ['K21.9', 'Gastro-esophageal reflux disease', 'mild', '2024-07-03', 8],
  ['N39.0', 'Urinary tract infection, site not specified', 'moderate', '2024-07-19', 9],
  ['E66.9', 'Obesity, unspecified', 'moderate', '2024-08-04', 10],
  ['J18.9', 'Pneumonia, unspecified organism', 'severe', '2024-08-22', 7],
  ['G43.9', 'Migraine, unspecified', 'mild', '2024-09-09', 2],
  ['L40.0', 'Psoriasis vulgaris', 'moderate', '2024-09-27', 5],
  ['I21.9', 'Acute myocardial infarction, unspecified', 'severe', '2024-10-15', 1],
];

async function seed() {
  const conn = await pool.getConnection();
  try {
    console.log('[seed] Clearing existing data...');
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    await conn.query('TRUNCATE TABLE illnesses');
    await conn.query('TRUNCATE TABLE patients');
    await conn.query('TRUNCATE TABLE doctors');
    await conn.query('TRUNCATE TABLE users');
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log('[seed] Inserting users (bcrypt hashing)...');
    for (const u of USERS) {
      const hash = await bcrypt.hash(u.password, ROUNDS);
      await conn.execute(
        'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
        [u.username, hash, u.role]
      );
    }

    console.log('[seed] Inserting doctors...');
    for (const d of DOCTORS) {
      await conn.execute(
        `INSERT INTO doctors (first_name, last_name, specialization, department, phone, email)
         VALUES (?, ?, ?, ?, ?, ?)`,
        d
      );
    }

    console.log('[seed] Inserting patients...');
    for (const p of PATIENTS) {
      await conn.execute(
        `INSERT INTO patients (first_name, last_name, date_of_birth, gender, address, phone, doctor_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        p
      );
    }

    console.log('[seed] Inserting illnesses...');
    for (const i of ILLNESSES) {
      await conn.execute(
        `INSERT INTO illnesses (icd_code, description, severity, diagnosis_date, patient_id)
         VALUES (?, ?, ?, ?, ?)`,
        i
      );
    }

    console.log('[seed] Done.');
    console.log('[seed] Demo logins:');
    console.log('         admin        / admin1234');
    console.log('         clinician    / clinician1234');
    console.log('         receptionist / reception1234');
  } finally {
    conn.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
