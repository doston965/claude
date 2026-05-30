-- =====================================================================
-- TYBT — CareTrack Clinic — Seed Data (MySQL 8.0+)
--
-- Loads:
--   3  users   (one per role)
--   3  doctors
--   10 patients
--   15 illnesses
--
-- Run AFTER schema.sql:
--   mysql -u root -p < database/seed.sql
--
-- Demo credentials (passwords are bcrypt-hashed, cost 12):
--   admin        / admin1234
--   clinician    / clinician1234
--   receptionist / reception1234
--
-- NOTE: For a runtime-hashed alternative use `npm run seed` in /backend.
-- =====================================================================

USE tybt;

-- Clean existing rows (FK-safe order) ---------------------------------
DELETE FROM illnesses;
DELETE FROM patients;
DELETE FROM doctors;
DELETE FROM users;
ALTER TABLE illnesses AUTO_INCREMENT = 1;
ALTER TABLE patients  AUTO_INCREMENT = 1;
ALTER TABLE doctors   AUTO_INCREMENT = 1;
ALTER TABLE users     AUTO_INCREMENT = 1;

-- ---------------------------------------------------------------------
-- users — bcrypt hashes (cost 12)
-- ---------------------------------------------------------------------
INSERT INTO users (username, password, role) VALUES
  ('admin',        '$2b$12$Wao1XKDkkBXOwhXmQb//L.F/4cXw9GYCp.3zw3j1zzx.wmI/hdmWC', 'admin'),
  ('clinician',    '$2b$12$w.xtou5Am3hqcR6y86UH0upPdmShx15m3wYC08RUhdWaG6Oe8hYE.', 'clinician'),
  ('receptionist', '$2b$12$xj0onMRM4b/9CLMQMImJ4e2oarqO5gjN8Zx/BoGGOYOP7yn336apq', 'receptionist');

-- ---------------------------------------------------------------------
-- doctors
-- ---------------------------------------------------------------------
INSERT INTO doctors (first_name, last_name, specialization, department, phone, email) VALUES
  ('Aziza',  'Karimova', 'Cardiology',   'Internal Medicine', '+998901112233', 'a.karimova@caretrack.example'),
  ('Bobur',  'Toshmatov','Pediatrics',   'Pediatrics',        '+998901112244', 'b.toshmatov@caretrack.example'),
  ('Dilnoza','Yusupova', 'Dermatology',  'Outpatient',        '+998901112255', 'd.yusupova@caretrack.example');

-- ---------------------------------------------------------------------
-- patients  (doctor_id maps to the 3 doctors above: 1, 2, 3)
-- ---------------------------------------------------------------------
INSERT INTO patients (first_name, last_name, date_of_birth, gender, address, phone, doctor_id) VALUES
  ('Jasur',   'Rakhimov',  '1985-04-12', 'male',   'Yunusobod 12, Tashkent',   '+998935550101', 1),
  ('Madina',  'Ergasheva', '1992-09-30', 'female', 'Chilonzor 5, Tashkent',    '+998935550102', 1),
  ('Sardor',  'Aliyev',    '2015-01-20', 'male',   'Mirzo Ulugbek 8, Tashkent','+998935550103', 2),
  ('Laylo',   'Saidova',   '2018-07-05', 'female', 'Sergeli 21, Tashkent',     '+998935550104', 2),
  ('Otabek',  'Nazarov',   '1978-11-11', 'male',   'Yakkasaray 3, Tashkent',   '+998935550105', 3),
  ('Nigora',  'Qodirova',  '1990-02-14', 'female', 'Shayxontohur 9, Tashkent', '+998935550106', 3),
  ('Rustam',  'Sobirov',   '1965-06-23', 'male',   'Olmazor 17, Tashkent',     '+998935550107', 1),
  ('Gulnora', 'Mirzaeva',  '2000-12-01', 'female', 'Bektemir 4, Tashkent',     '+998935550108', 2),
  ('Akmal',   'Juraev',    '1995-08-19', 'male',   'Uchtepa 11, Tashkent',     '+998935550109', 3),
  ('Sevara',  'Inoyatova', '1988-03-08', 'female', 'Mirobod 6, Tashkent',      '+998935550110', 1);

-- ---------------------------------------------------------------------
-- illnesses  (15 records spread across the patients above)
-- ---------------------------------------------------------------------
INSERT INTO illnesses (icd_code, description, severity, diagnosis_date, patient_id) VALUES
  ('I10',   'Essential (primary) hypertension',                 'moderate', '2024-01-15', 1),
  ('E11.9', 'Type 2 diabetes mellitus without complications',   'moderate', '2024-02-02', 1),
  ('J45.9', 'Asthma, unspecified',                              'mild',     '2024-03-10', 2),
  ('B34.9', 'Viral infection, unspecified',                     'mild',     '2024-04-21', 3),
  ('J06.9', 'Acute upper respiratory infection',                'mild',     '2024-05-05', 4),
  ('L20.9', 'Atopic dermatitis, unspecified',                   'mild',     '2024-05-18', 5),
  ('I50.9', 'Heart failure, unspecified',                       'severe',   '2024-06-01', 7),
  ('M54.5', 'Low back pain',                                    'moderate', '2024-06-12', 6),
  ('K21.9', 'Gastro-esophageal reflux disease',                 'mild',     '2024-07-03', 8),
  ('N39.0', 'Urinary tract infection, site not specified',      'moderate', '2024-07-19', 9),
  ('E66.9', 'Obesity, unspecified',                             'moderate', '2024-08-04', 10),
  ('J18.9', 'Pneumonia, unspecified organism',                  'severe',   '2024-08-22', 7),
  ('G43.9', 'Migraine, unspecified',                            'mild',     '2024-09-09', 2),
  ('L40.0', 'Psoriasis vulgaris',                               'moderate', '2024-09-27', 5),
  ('I21.9', 'Acute myocardial infarction, unspecified',         'severe',   '2024-10-15', 1);
