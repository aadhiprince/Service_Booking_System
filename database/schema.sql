-- ============================================================
-- SERVICE BOOKING SYSTEM — MySQL Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS service_booking_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE service_booking_db;

-- ─────────────────────────────────────────────
-- TABLE: categories
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id          CHAR(36)      NOT NULL,
  name        VARCHAR(100)  NOT NULL,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_category_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────
-- TABLE: users
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          CHAR(36)      NOT NULL,
  name        VARCHAR(150)  NOT NULL,
  email       VARCHAR(200)  NOT NULL,
  password    VARCHAR(255)  NOT NULL,
  role        ENUM('CUSTOMER','VENDOR','ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  status      ENUM('ACTIVE','SUSPENDED','PENDING')  NOT NULL DEFAULT 'ACTIVE',
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_email (email),
  INDEX idx_users_role   (role),
  INDEX idx_users_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────
-- TABLE: services
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS services (
  id           CHAR(36)        NOT NULL,
  vendor_id    CHAR(36)        NOT NULL,
  category_id  CHAR(36)        NOT NULL,
  title        VARCHAR(200)    NOT NULL,
  description  TEXT,
  price        DECIMAL(10,2)   NOT NULL,
  is_active    TINYINT(1)      NOT NULL DEFAULT 1,
  created_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_service_vendor   FOREIGN KEY (vendor_id)   REFERENCES users(id)       ON DELETE CASCADE,
  CONSTRAINT fk_service_category FOREIGN KEY (category_id) REFERENCES categories(id)  ON DELETE RESTRICT,
  INDEX idx_services_vendor    (vendor_id),
  INDEX idx_services_category  (category_id),
  INDEX idx_services_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────
-- TABLE: bookings
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
  id                CHAR(36)      NOT NULL,
  customer_id       CHAR(36)      NOT NULL,
  vendor_id         CHAR(36)      NOT NULL,
  service_id        CHAR(36)      NOT NULL,
  booking_date      DATE          NOT NULL,
  time_slot         VARCHAR(20)   NOT NULL,
  status            ENUM('PENDING','ACCEPTED','REJECTED','COMPLETED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  booking_amount    DECIMAL(10,2) NOT NULL,
  commission_amount DECIMAL(10,2) NOT NULL,
  vendor_earning    DECIMAL(10,2) NOT NULL,
  created_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_booking_customer FOREIGN KEY (customer_id) REFERENCES users(id)     ON DELETE CASCADE,
  CONSTRAINT fk_booking_vendor   FOREIGN KEY (vendor_id)   REFERENCES users(id)     ON DELETE CASCADE,
  CONSTRAINT fk_booking_service  FOREIGN KEY (service_id)  REFERENCES services(id)  ON DELETE CASCADE,
  INDEX idx_booking_customer     (customer_id),
  INDEX idx_booking_vendor       (vendor_id),
  INDEX idx_booking_service      (service_id),
  INDEX idx_booking_status       (status),
  INDEX idx_booking_date_slot    (booking_date, time_slot, vendor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────
-- TABLE: payments
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS payments (
  id              CHAR(36)      NOT NULL,
  booking_id      CHAR(36)      NOT NULL,
  amount          DECIMAL(10,2) NOT NULL,
  payment_status  ENUM('INITIATED','SUCCESS','FAILED') NOT NULL DEFAULT 'INITIATED',
  payment_method  VARCHAR(50)   NOT NULL DEFAULT 'ONLINE',
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_payment_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  INDEX idx_payment_booking (booking_id),
  INDEX idx_payment_status  (payment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────
-- TABLE: reviews
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
  id          CHAR(36)    NOT NULL,
  booking_id  CHAR(36)    NOT NULL,
  rating      TINYINT     NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  created_at  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_review_booking (booking_id),
  CONSTRAINT fk_review_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────
-- SEED: Default Admin + Categories
-- ─────────────────────────────────────────────
INSERT IGNORE INTO users (id, name, email, password, role, status) VALUES
  ('00000000-0000-0000-0000-000000000001',
   'Super Admin',
   'admin@servicebooking.com',
   '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password
   'ADMIN',
   'ACTIVE');

INSERT IGNORE INTO categories (id, name) VALUES
  ('cat-0000-0001', 'Plumbing'),
  ('cat-0000-0002', 'Electrical'),
  ('cat-0000-0003', 'Cleaning'),
  ('cat-0000-0004', 'Carpentry'),
  ('cat-0000-0005', 'Painting'),
  ('cat-0000-0006', 'AC Repair'),
  ('cat-0000-0007', 'Appliance Repair'),
  ('cat-0000-0008', 'Pest Control');
