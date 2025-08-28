import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const setupDatabase = async () => {
  console.log("🚀 Starting database setup...");

  const config = {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
  };

  let connection;

  try {
    console.log("🔄 Connecting to MySQL...");
    connection = await mysql.createConnection(config);
    console.log("✅ Connected to MySQL");

    // Step 1: Create database
    console.log("🏗️  Creating database...");
    await connection.execute(
      "CREATE DATABASE IF NOT EXISTS eventify_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
    );
    console.log("✅ Database created");

    // Step 2: Switch to the database
    await connection.query("USE eventify_db");
    console.log("✅ Using eventify_db");

    // Step 3: Create tables
    console.log("📋 Creating tables...");

    // Users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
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
      )
    `);
    console.log("✅ Users table created");

    // Events table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS events (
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
      )
    `);
    console.log("✅ Events table created");

    // Ticket tiers table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS ticket_tiers (
        id VARCHAR(50) PRIMARY KEY,
        event_id VARCHAR(50) NOT NULL,
        name VARCHAR(100) NOT NULL,
        price DECIMAL(12,2) NOT NULL,
        total_tickets INT NOT NULL,
        tickets_sold INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        INDEX idx_event_id (event_id),
        INDEX idx_price (price),
        CONSTRAINT chk_tickets_sold CHECK (tickets_sold >= 0),
        CONSTRAINT chk_tickets_sold_not_exceed CHECK (tickets_sold <= total_tickets)
      )
    `);
    console.log("✅ Ticket tiers table created");

    // Transactions table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS transactions (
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
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (tier_id) REFERENCES ticket_tiers(id) ON DELETE CASCADE,
        INDEX idx_event_id (event_id),
        INDEX idx_user_id (user_id),
        INDEX idx_tier_id (tier_id),
        INDEX idx_status (status),
        INDEX idx_purchase_date (purchase_date),
        CONSTRAINT chk_quantity CHECK (quantity > 0),
        CONSTRAINT chk_total_price CHECK (total_price > 0)
      )
    `);
    console.log("✅ Transactions table created");

    console.log("🎉 Database setup completed successfully!");
  } catch (error) {
    console.error("❌ Setup failed:", error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log("🔌 Connection closed");
    }
  }
};

setupDatabase()
  .then(() => {
    console.log("✨ All done!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Setup error:", error);
    process.exit(1);
  });
