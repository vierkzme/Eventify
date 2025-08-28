import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  multipleStatements: true,
};

export const initializeDatabase = async () => {
  let connection;

  try {
    console.log("🔄 Connecting to MySQL server...");
    console.log("Database config:", {
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password ? "***" : "empty",
    });

    connection = await mysql.createConnection(dbConfig);
    console.log("✅ Connected to MySQL server");

    console.log("📖 Reading schema file...");
    const schemaPath = path.join(__dirname, "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf8");
    console.log("✅ Schema file read successfully");

    console.log("🏗️  Creating database and tables...");
    await connection.execute(schema);
    console.log("✅ Database and tables created");

    console.log("✅ Database initialized successfully!");
    return true;
  } catch (error) {
    console.error("❌ Database initialization failed:", error.message);
    console.error("Full error:", error);
    return false;
  } finally {
    if (connection) {
      await connection.end();
      console.log("🔌 Database connection closed");
    }
  }
};

// Run initialization if this file is executed directly
const isMainModule =
  process.argv[1] && import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  console.log("🚀 Starting database initialization...");
  initializeDatabase()
    .then((success) => {
      console.log(
        success
          ? "🎉 Initialization completed successfully!"
          : "❌ Initialization failed!"
      );
      process.exit(success ? 0 : 1);
    })
    .catch((error) => {
      console.error("Initialization error:", error);
      process.exit(1);
    });
}
