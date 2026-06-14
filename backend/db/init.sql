-- =============================================================
--  Doctor-Truma — initial database schema and seed data
-- =============================================================

CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(190) NOT NULL,
  phone         VARCHAR(32)  NULL,
  role          ENUM('patient', 'admin') NOT NULL DEFAULT 'patient',
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS doctors (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  full_name      VARCHAR(190) NOT NULL,
  specialization VARCHAR(190) NOT NULL,
  photo_url      VARCHAR(500) NULL,
  bio            TEXT NULL,
  room_number    VARCHAR(16) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS doctor_slots (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id  INT NOT NULL,
  slot_at    DATETIME NOT NULL,
  UNIQUE KEY uniq_doctor_slot (doctor_id, slot_at),
  CONSTRAINT fk_slot_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS appointments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  doctor_id  INT NOT NULL,
  slot_id    INT NOT NULL,
  reason     TEXT NULL,
  status     ENUM('booked', 'cancelled', 'completed') NOT NULL DEFAULT 'booked',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_app_user   FOREIGN KEY (user_id)   REFERENCES users(id)        ON DELETE CASCADE,
  CONSTRAINT fk_app_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id)      ON DELETE CASCADE,
  CONSTRAINT fk_app_slot   FOREIGN KEY (slot_id)   REFERENCES doctor_slots(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO doctors (id, full_name, specialization, photo_url, bio, room_number)
VALUES (
  1,
  'Іваненко Олександр Петрович',
  'Лікар-травматолог',
  'https://i.pravatar.cc/300?img=11',
  'Травматолог-ортопед вищої категорії. Стаж роботи — 18 років. Спеціалізується на лікуванні переломів, вивихів та реабілітації після спортивних травм.',
  '204'
)
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

INSERT IGNORE INTO doctor_slots (doctor_id, slot_at)
SELECT 1, slot
FROM (
  SELECT DATE_ADD(DATE_ADD(CURDATE(), INTERVAL d DAY), INTERVAL h HOUR) AS slot
  FROM (SELECT 1 d UNION SELECT 2 UNION SELECT 3 UNION SELECT 4
        UNION SELECT 5 UNION SELECT 6 UNION SELECT 7) days
  CROSS JOIN (SELECT 10 h UNION SELECT 11 UNION SELECT 14 UNION SELECT 15) hours
) generated;
