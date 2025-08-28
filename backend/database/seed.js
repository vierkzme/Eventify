import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const seedUsers = async () => {
  try {
    console.log("🌱 Seeding demo users...");

    // Hash password for demo users
    const hashedPassword = await bcrypt.hash("password123", 10);

    // Demo users (only admin, organizer, and customer as requested)
    const demoUsers = [
      {
        id: "1",
        name: "Admin User",
        email: "admin@example.com",
        password: hashedPassword,
        role: "Administrator",
        status: "Aktif",
      },
      {
        id: "2",
        name: "Promotor Konser",
        email: "organizer@example.com",
        password: hashedPassword,
        role: "Promotor Konser",
        status: "Aktif",
      },
      {
        id: "3",
        name: "Customer User",
        email: "customer@example.com",
        password: hashedPassword,
        role: "Pelanggan",
        status: "Aktif",
        age: 25,
        gender: "Laki-laki",
        city: "Jakarta Selatan",
        province: "DKI Jakarta",
        country: "Indonesia",
      },
    ];

    const config = {
      host: process.env.DB_HOST || "localhost",
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: "eventify_db",
    };

    const connection = await mysql.createConnection(config);

    // Clear existing users
    await connection.execute("DELETE FROM users");

    // Insert demo users
    for (const user of demoUsers) {
      const query = `
        INSERT INTO users (id, name, email, password, role, status, age, gender, city, province, country)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      await connection.execute(query, [
        user.id,
        user.name,
        user.email,
        user.password,
        user.role,
        user.status,
        user.age || null,
        user.gender || null,
        user.city || null,
        user.province || null,
        user.country || null,
      ]);
    }

    await connection.end();

    console.log("✅ Demo users seeded successfully!");
    console.log("📋 Demo accounts:");
    console.log("   Admin: admin@example.com / password123");
    console.log("   Organizer: organizer@example.com / password123");
    console.log("   Customer: customer@example.com / password123");
  } catch (error) {
    console.error("❌ Error seeding users:", error);
    throw error;
  }
};

export { seedUsers };

// Run seeding if this file is executed directly
const isMainModule =
  process.argv[1] && import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  console.log("🚀 Starting user seeding...");
  seedUsers()
    .then(() => {
      console.log("🎉 Seeding completed!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Seeding failed:", error);
      process.exit(1);
    });
}
