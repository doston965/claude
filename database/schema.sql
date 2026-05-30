-- =====================================================================
-- TYBT — CareTrack Clinic Medical Records Management System
-- Database Schema (MySQL 8.0+)
--
-- Normalized relational schema with foreign-key constraints.
-- Relationships:
--   doctors  (1) ──< (N) patients
--   patients (1) ──< (N) illnesses
--
-- Usage:
--   mysql -u root -p < database/schema.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS tybt
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tybt;

-- Drop in dependency-safe order so the script is idempotent ------------
DROP TABLE IF EXISTS illnesses;
DROP TABLE IF EXISTS patients;
DROP TABLE IF EXISTS doctors;
DROP TABLE IF EXISTS users;

-- ---------------------------------------------------------------------
-- users — application accounts (auth + RBAC)
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  username    VARCHAR(50) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,            -- bcrypt hashed, rounds: 12
  role        ENUM('admin','clinician','receptionist') NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- doctors — clinical staff
-- ---------------------------------------------------------------------
CREATE TABLE doctors (
  id             INT PRIMARY KEY AUTO_INCREMENT,
  first_name     VARCHAR(100) NOT NULL,
  last_name      VARCHAR(100) NOT NULL,
  specialization VARCHAR(100) NOT NULL,
  department     VARCHAR(100) NOT NULL,
  phone          VARCHAR(20),
  email          VARCHAR(150) UNIQUE,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- patients — registered patients, each assigned to one doctor
-- ---------------------------------------------------------------------
CREATE TABLE patients (
  id            INT PRIMARY KEY AUTO_INCREMENT,
  first_name    VARCHAR(100) NOT NULL,
  last_name     VARCHAR(100) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender        ENUM('male','female','other') NOT NULL,
  address       TEXT,
  phone         VARCHAR(20),
  doctor_id     INT NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_patient_doctor
    FOREIGN KEY (doctor_id) REFERENCES doctors(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ---------------------------------------------------------------------
-- illnesses — diagnoses tied to a patient
-- ---------------------------------------------------------------------
CREATE TABLE illnesses (
  id             INT PRIMARY KEY AUTO_INCREMENT,
  icd_code       VARCHAR(10) NOT NULL,
  description    TEXT NOT NULL,
  severity       ENUM('mild','moderate','severe') NOT NULL,
  diagnosis_date DATE NOT NULL,
  patient_id     INT NOT NULL,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_illness_patient
    FOREIGN KEY (patient_id) REFERENCES patients(id)
    ON DELETE CASCADE ON UPDATE CASCADE
);

-- Helpful indexes for the common filter/search columns ----------------
CREATE INDEX idx_patients_doctor_id   ON patients(doctor_id);
CREATE INDEX idx_illnesses_patient_id ON illnesses(patient_id);
CREATE INDEX idx_illnesses_severity   ON illnesses(severity);
CREATE INDEX idx_doctors_department   ON doctors(department);
