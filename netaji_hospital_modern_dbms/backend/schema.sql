CREATE DATABASE IF NOT EXISTS netaji_hospital;
USE netaji_hospital;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash CHAR(64) NOT NULL,
  role ENUM('admin','doctor','patient') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS doctors (
  id INT PRIMARY KEY,
  specialty VARCHAR(120) NOT NULL,
  gender ENUM('Male','Female','Other') DEFAULT 'Other',
  FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS patients (
  id INT PRIMARY KEY,
  address VARCHAR(255),
  gender ENUM('Male','Female','Other') DEFAULT 'Other',
  FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  appt_date DATETIME NOT NULL,
  status ENUM('scheduled','completed','cancelled') DEFAULT 'scheduled',
  reason VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_appt_patient FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_appt_doctor FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT uniq_slot UNIQUE (doctor_id, appt_date)
);

CREATE TABLE IF NOT EXISTS medical_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  visit_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diagnosis TEXT,
  prescription TEXT,
  notes TEXT,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE OR REPLACE VIEW doctors_view AS
  SELECT u.id, u.name, u.email, d.specialty, d.gender FROM users u JOIN doctors d ON u.id=d.id;
CREATE OR REPLACE VIEW patients_view AS
  SELECT u.id, u.name, u.email, p.address, p.gender FROM users u JOIN patients p ON u.id=p.id;

INSERT INTO users (name,email,password_hash,role) VALUES
  ('Admin User','admin@netaji.com',SHA2('admin123',256),'admin'),
  ('Dr. Sharma','dr.sharma@netaji.com',SHA2('doc123',256),'doctor'),
  ('Rahul Verma','rahul@netaji.com',SHA2('raj123',256),'patient')
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT IGNORE INTO doctors (id, specialty, gender)
  SELECT id, 'Cardiology','Male' FROM users WHERE email='dr.sharma@netaji.com';
INSERT IGNORE INTO patients (id, address, gender)
  SELECT id, 'Delhi','Male' FROM users WHERE email='rahul@netaji.com';

INSERT INTO appointments (patient_id, doctor_id, appt_date, status, reason)
SELECT p.id, d.id, DATE_ADD(NOW(), INTERVAL 1 DAY), 'scheduled','General Checkup'
FROM users p, users d
WHERE p.email='rahul@netaji.com' AND d.email='dr.sharma@netaji.com'
ON DUPLICATE KEY UPDATE reason=VALUES(reason);
