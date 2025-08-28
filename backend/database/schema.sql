-- Eventify Database Schema
-- Create database if not exists
CREATE DATABASE IF NOT EXISTS eventify_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Users table
CREATE TABLE IF NOT EXISTS eventify_db.users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('Administrator', 'Promotor Konser', 'Pelanggan') NOT NULL,
    status ENUM('Aktif', 'Tidak Aktif') DEFAULT 'Aktif',
    age INT NULL,
    gender ENUM('Laki-laki', 'Perempuan', 'Lainnya') NULL,
    city VARCHAR(255) NULL,
    province VARCHAR(255) NULL,
    country VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_status (status)
);

-- Events table
CREATE TABLE IF NOT EXISTS eventify_db.events (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    artist VARCHAR(255) NOT NULL,
    organizer VARCHAR(255) NOT NULL,
    date DATETIME NOT NULL,
    location VARCHAR(500) NOT NULL,
    description TEXT,
    status ENUM('Akan Datang', 'Penjualan Aktif', 'Selesai', 'Dibatalkan') DEFAULT 'Akan Datang',
    genre ENUM('Pop', 'Rock', 'Jazz', 'Hip-hop', 'Elektronik', 'Lainnya') NOT NULL,
    image_url TEXT NULL,
    seat_map_url TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_organizer (organizer),
    INDEX idx_date (date),
    INDEX idx_status (status),
    INDEX idx_genre (genre)
);

-- Ticket tiers table
CREATE TABLE IF NOT EXISTS eventify_db.ticket_tiers (
    id VARCHAR(50) PRIMARY KEY,
    event_id VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(12,2) NOT NULL,
    total_tickets INT NOT NULL,
    tickets_sold INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES eventify_db.events(id) ON DELETE CASCADE,
    INDEX idx_event_id (event_id),
    INDEX idx_price (price),
    CONSTRAINT chk_tickets_sold CHECK (tickets_sold >= 0),
    CONSTRAINT chk_tickets_sold_not_exceed CHECK (tickets_sold <= total_tickets)
);

-- Transactions table
CREATE TABLE IF NOT EXISTS eventify_db.transactions (
    id VARCHAR(50) PRIMARY KEY,
    event_id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    tier_id VARCHAR(50) NOT NULL,
    quantity INT NOT NULL,
    total_price DECIMAL(12,2) NOT NULL,
    purchase_date DATETIME NOT NULL,
    status ENUM('Berhasil', 'Tertunda', 'Gagal', 'Dibatalkan', 'Telah Digunakan') NOT NULL,
    expiry_date DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES eventify_db.events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES eventify_db.users(id) ON DELETE CASCADE,
    FOREIGN KEY (tier_id) REFERENCES eventify_db.ticket_tiers(id) ON DELETE CASCADE,
    INDEX idx_event_id (event_id),
    INDEX idx_user_id (user_id),
    INDEX idx_tier_id (tier_id),
    INDEX idx_status (status),
    INDEX idx_purchase_date (purchase_date),
    CONSTRAINT chk_quantity CHECK (quantity > 0),
    CONSTRAINT chk_total_price CHECK (total_price > 0)
);
