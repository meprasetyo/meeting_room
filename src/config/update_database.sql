-- ============================================
-- UPDATE DATABASE MEETING ROOM (WITH PASSWORD)
-- ============================================

USE meeting_room;

-- Disable foreign key check sementara
SET FOREIGN_KEY_CHECKS = 0;

-- Drop tabel lama jika ada
DROP TABLE IF EXISTS meeting_participants;
DROP TABLE IF EXISTS meetings;

-- Enable kembali foreign key check
SET FOREIGN_KEY_CHECKS = 1;


-- =========================
-- CREATE TABLE: meetings
-- =========================
CREATE TABLE meetings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_code VARCHAR(50) UNIQUE NOT NULL,
  room_password VARCHAR(255) NULL,
  host_name VARCHAR(255) NOT NULL,
  start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  end_time TIMESTAMP NULL,
  status VARCHAR(20) DEFAULT 'ONGOING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_room_code (room_code),
  INDEX idx_status (status)
) ENGINE=InnoDB 
DEFAULT CHARSET=utf8mb4 
COLLATE=utf8mb4_unicode_ci;


-- =========================
-- CREATE TABLE: meeting_participants
-- =========================
CREATE TABLE meeting_participants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  meeting_id INT NOT NULL,
  participant_name VARCHAR(255) NOT NULL,
  socket_id VARCHAR(255) NULL,
  join_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  leave_time TIMESTAMP NULL,
  duration INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (meeting_id) 
    REFERENCES meetings(id) 
    ON DELETE CASCADE,
  INDEX idx_meeting_id (meeting_id)
) ENGINE=InnoDB 
DEFAULT CHARSET=utf8mb4 
COLLATE=utf8mb4_unicode_ci;


-- =========================
-- INSERT SAMPLE DATA
-- =========================
INSERT INTO meetings (room_code, room_password, host_name, status) VALUES
('TEST123', 'password123', 'Test User', 'ONGOING'),
('DEMO456', NULL, 'Demo User', 'ONGOING'),
('OLD789', 'secret', 'Old User', 'ENDED');


-- =========================
-- SUCCESS MESSAGE
-- =========================
SELECT 'Database updated successfully!' AS message;