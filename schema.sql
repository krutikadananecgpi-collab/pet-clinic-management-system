-- =====================================================================
--  PET CLINIC APPOINTMENT SYSTEM  -  MySQL 8 schema
--  Matches the JPA entities in backend/src/main/java/com/petclinic/entity
--
--  Usage (optional - Hibernate also creates these tables automatically
--  because spring.jpa.hibernate.ddl-auto=update):
--      mysql -u root -p < database/schema.sql
--  Sample/demo data is inserted by the backend (DataSeeder) on first start,
--  so that passwords are stored as real BCrypt hashes.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS pet_clinic_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pet_clinic_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS notifications, payments, vaccinations, prescriptions, medical_records,
    appointment_status_history, appointments, pets, doctor_schedules, veterinarians,
    specializations, pet_owners, users;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------
-- 1. users : every login (owner, vet, receptionist, admin)
-- ---------------------------------------------------------------------
CREATE TABLE users (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name   VARCHAR(100) NOT NULL,
    email       VARCHAR(120) NOT NULL,
    password    VARCHAR(255) NOT NULL COMMENT 'BCrypt hash - never returned by the API',
    phone       VARCHAR(15),
    role        VARCHAR(20)  NOT NULL,
    active      BIT(1)       NOT NULL DEFAULT 1,
    created_at  DATETIME(6)  NOT NULL,
    updated_at  DATETIME(6),
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT chk_users_role CHECK (role IN ('OWNER', 'VETERINARIAN', 'RECEPTIONIST', 'ADMIN')),
    INDEX idx_users_role (role)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 2. pet_owners : 1-1 with users (role OWNER)
-- ---------------------------------------------------------------------
CREATE TABLE pet_owners (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id           BIGINT NOT NULL,
    address           VARCHAR(255),
    city              VARCHAR(60),
    emergency_contact VARCHAR(15),
    created_at        DATETIME(6) NOT NULL,
    updated_at        DATETIME(6),
    CONSTRAINT uk_owner_user UNIQUE (user_id),
    CONSTRAINT fk_owner_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 3. specializations
-- ---------------------------------------------------------------------
CREATE TABLE specializations (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(80) NOT NULL,
    description VARCHAR(255),
    created_at  DATETIME(6) NOT NULL,
    updated_at  DATETIME(6),
    CONSTRAINT uk_specialization_name UNIQUE (name)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 4. veterinarians : 1-1 with users (role VETERINARIAN), N-1 specialization
-- ---------------------------------------------------------------------
CREATE TABLE veterinarians (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id           BIGINT NOT NULL,
    specialization_id BIGINT,
    qualification     VARCHAR(120),
    experience_years  INT,
    consultation_fee  DECIMAL(10, 2) NOT NULL,
    bio               VARCHAR(500),
    available         BIT(1) NOT NULL DEFAULT 1,
    created_at        DATETIME(6) NOT NULL,
    updated_at        DATETIME(6),
    CONSTRAINT uk_vet_user UNIQUE (user_id),
    CONSTRAINT fk_vet_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_vet_specialization FOREIGN KEY (specialization_id) REFERENCES specializations (id),
    CONSTRAINT chk_vet_fee CHECK (consultation_fee >= 0),
    INDEX idx_vet_specialization (specialization_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 5. doctor_schedules : weekly working blocks (1 vet -> many blocks)
-- ---------------------------------------------------------------------
CREATE TABLE doctor_schedules (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    veterinarian_id BIGINT NOT NULL,
    day_of_week     VARCHAR(10) NOT NULL,
    start_time      TIME NOT NULL,
    end_time        TIME NOT NULL,
    slot_minutes    INT  NOT NULL DEFAULT 30,
    created_at      DATETIME(6) NOT NULL,
    updated_at      DATETIME(6),
    CONSTRAINT fk_schedule_vet FOREIGN KEY (veterinarian_id) REFERENCES veterinarians (id),
    CONSTRAINT chk_schedule_range CHECK (start_time < end_time),
    INDEX idx_schedule_vet_day (veterinarian_id, day_of_week)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 6. pets : 1 owner -> many pets
-- ---------------------------------------------------------------------
CREATE TABLE pets (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_id   BIGINT NOT NULL,
    name       VARCHAR(60) NOT NULL,
    species    VARCHAR(40) NOT NULL,
    breed      VARCHAR(60),
    age        INT NOT NULL,
    gender     VARCHAR(10) NOT NULL,
    weight_kg  DOUBLE,
    color      VARCHAR(40),
    allergies  VARCHAR(255),
    photo_url  VARCHAR(255),
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6),
    CONSTRAINT fk_pet_owner FOREIGN KEY (owner_id) REFERENCES pet_owners (id),
    CONSTRAINT chk_pet_age CHECK (age BETWEEN 0 AND 40),
    CONSTRAINT chk_pet_gender CHECK (gender IN ('MALE', 'FEMALE')),
    INDEX idx_pets_owner (owner_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 7. appointments : pet + vet + date + time slot
--    Double booking is prevented in AppointmentService (row lock on the vet
--    + check of PENDING/CONFIRMED/CHECKED_IN/COMPLETED appointments in the slot).
-- ---------------------------------------------------------------------
CREATE TABLE appointments (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    pet_id           BIGINT NOT NULL,
    veterinarian_id  BIGINT NOT NULL,
    appointment_date DATE   NOT NULL,
    appointment_time TIME   NOT NULL,
    reason           VARCHAR(255) NOT NULL,
    status           VARCHAR(20)  NOT NULL,
    fee              DECIMAL(10, 2) NOT NULL COMMENT 'copied from vet at booking time',
    remarks          VARCHAR(255),
    is_follow_up     BIT(1) NOT NULL DEFAULT 0,
    checked_in_at    DATETIME(6),
    created_at       DATETIME(6) NOT NULL,
    updated_at       DATETIME(6),
    CONSTRAINT fk_appt_pet FOREIGN KEY (pet_id) REFERENCES pets (id),
    CONSTRAINT fk_appt_vet FOREIGN KEY (veterinarian_id) REFERENCES veterinarians (id),
    CONSTRAINT chk_appt_status CHECK (status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED', 'REJECTED')),
    INDEX idx_appt_vet_date_time (veterinarian_id, appointment_date, appointment_time),
    INDEX idx_appt_pet (pet_id),
    INDEX idx_appt_status (status),
    INDEX idx_appt_date (appointment_date)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 8. appointment_status_history : audit trail of every status change
-- ---------------------------------------------------------------------
CREATE TABLE appointment_status_history (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    appointment_id BIGINT NOT NULL,
    from_status    VARCHAR(20),
    to_status      VARCHAR(20) NOT NULL,
    changed_by     VARCHAR(120),
    note           VARCHAR(255),
    created_at     DATETIME(6) NOT NULL,
    updated_at     DATETIME(6),
    CONSTRAINT fk_history_appt FOREIGN KEY (appointment_id) REFERENCES appointments (id),
    INDEX idx_history_appt (appointment_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 9. medical_records : 1-1 with appointment (one consultation per visit)
-- ---------------------------------------------------------------------
CREATE TABLE medical_records (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    appointment_id  BIGINT NOT NULL,
    pet_id          BIGINT NOT NULL,
    veterinarian_id BIGINT NOT NULL,
    symptoms        VARCHAR(500),
    diagnosis       VARCHAR(500) NOT NULL,
    treatment_notes VARCHAR(1000),
    weight_kg       DOUBLE,
    temperature_c   DOUBLE,
    follow_up_date  DATE,
    created_at      DATETIME(6) NOT NULL,
    updated_at      DATETIME(6),
    CONSTRAINT uk_record_appointment UNIQUE (appointment_id),
    CONSTRAINT fk_record_appt FOREIGN KEY (appointment_id) REFERENCES appointments (id),
    CONSTRAINT fk_record_pet FOREIGN KEY (pet_id) REFERENCES pets (id),
    CONSTRAINT fk_record_vet FOREIGN KEY (veterinarian_id) REFERENCES veterinarians (id),
    INDEX idx_record_pet (pet_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 10. prescriptions : 1 medical record -> many medicines
-- ---------------------------------------------------------------------
CREATE TABLE prescriptions (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    medical_record_id BIGINT NOT NULL,
    medicine_name     VARCHAR(100) NOT NULL,
    dosage            VARCHAR(60)  NOT NULL,
    frequency         VARCHAR(60)  NOT NULL,
    duration_days     INT NOT NULL,
    instructions      VARCHAR(255),
    created_at        DATETIME(6) NOT NULL,
    updated_at        DATETIME(6),
    CONSTRAINT fk_prescription_record FOREIGN KEY (medical_record_id) REFERENCES medical_records (id) ON DELETE CASCADE,
    CONSTRAINT chk_prescription_days CHECK (duration_days BETWEEN 1 AND 365),
    INDEX idx_prescription_record (medical_record_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 11. vaccinations : 1 pet -> many doses
-- ---------------------------------------------------------------------
CREATE TABLE vaccinations (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    pet_id          BIGINT NOT NULL,
    veterinarian_id BIGINT,
    appointment_id  BIGINT,
    vaccine_name    VARCHAR(100) NOT NULL,
    dose_number     INT  NOT NULL,
    date_given      DATE NOT NULL,
    next_due_date   DATE,
    batch_number    VARCHAR(40),
    notes           VARCHAR(255),
    created_at      DATETIME(6) NOT NULL,
    updated_at      DATETIME(6),
    CONSTRAINT fk_vacc_pet FOREIGN KEY (pet_id) REFERENCES pets (id),
    CONSTRAINT fk_vacc_vet FOREIGN KEY (veterinarian_id) REFERENCES veterinarians (id),
    CONSTRAINT fk_vacc_appt FOREIGN KEY (appointment_id) REFERENCES appointments (id),
    INDEX idx_vacc_pet (pet_id),
    INDEX idx_vacc_next_due (next_due_date)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 12. payments : invoice + payment, 1-1 with a COMPLETED appointment
-- ---------------------------------------------------------------------
CREATE TABLE payments (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    appointment_id      BIGINT NOT NULL,
    invoice_number      VARCHAR(30) NOT NULL,
    consultation_fee    DECIMAL(10, 2) NOT NULL,
    additional_charges  DECIMAL(10, 2) NOT NULL DEFAULT 0,
    charges_description VARCHAR(255),
    discount            DECIMAL(10, 2) NOT NULL DEFAULT 0,
    tax_amount          DECIMAL(10, 2) NOT NULL,
    total_amount        DECIMAL(10, 2) NOT NULL,
    status              VARCHAR(10) NOT NULL,
    method              VARCHAR(15),
    transaction_ref     VARCHAR(60),
    generated_by        VARCHAR(120),
    received_by         VARCHAR(120),
    paid_at             DATETIME(6),
    created_at          DATETIME(6) NOT NULL,
    updated_at          DATETIME(6),
    CONSTRAINT uk_payment_appointment UNIQUE (appointment_id),
    CONSTRAINT uk_payment_invoice UNIQUE (invoice_number),
    CONSTRAINT fk_payment_appt FOREIGN KEY (appointment_id) REFERENCES appointments (id),
    CONSTRAINT chk_payment_status CHECK (status IN ('UNPAID', 'PAID')),
    CONSTRAINT chk_payment_total CHECK (total_amount >= 0),
    INDEX idx_payment_status (status),
    INDEX idx_payment_created (created_at)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 13. notifications : in-app notifications per user
-- ---------------------------------------------------------------------
CREATE TABLE notifications (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT NOT NULL,
    title      VARCHAR(120) NOT NULL,
    message    VARCHAR(500) NOT NULL,
    is_read    BIT(1) NOT NULL DEFAULT 0,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6),
    CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users (id),
    INDEX idx_notif_user (user_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- Useful report queries (for viva / demo)
-- ---------------------------------------------------------------------
-- Today's appointments per vet:
--   SELECT u.full_name, COUNT(*) FROM appointments a JOIN veterinarians v ON v.id = a.veterinarian_id
--   JOIN users u ON u.id = v.user_id WHERE a.appointment_date = CURDATE() GROUP BY u.full_name;
-- Revenue collected this month:
--   SELECT SUM(total_amount) FROM payments WHERE status = 'PAID' AND MONTH(paid_at) = MONTH(CURDATE());
-- Vaccinations due in next 30 days:
--   SELECT p.name, v.vaccine_name, v.next_due_date FROM vaccinations v JOIN pets p ON p.id = v.pet_id
--   WHERE v.next_due_date BETWEEN CURDATE() AND CURDATE() + INTERVAL 30 DAY;
