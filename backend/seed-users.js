import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const seedUsers = async () => {
  console.log('🚀 Starting user seeding...');
  
  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: 'eventify_db'
  };
  
  let connection;
  
  try {
    console.log('🔄 Connecting to database...');
    connection = await mysql.createConnection(config);
    console.log('✅ Connected to database');
    
    // Hash password for demo users
    console.log('🔐 Hashing passwords...');
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // Demo users (only admin, organizer, and customer as requested)
    const demoUsers = [
      {
        id: '1',
        name: 'Admin User',
        email: 'admin@example.com',
        password: hashedPassword,
        role: 'Administrator',
        status: 'Aktif'
      },
      {
        id: '2',
        name: 'Promotor Konser',
        email: 'organizer@example.com',
        password: hashedPassword,
        role: 'Promotor Konser',
        status: 'Aktif'
      },
      {
        id: '3',
        name: 'Customer User',
        email: 'customer@example.com',
        password: hashedPassword,
        role: 'Pelanggan',
        status: 'Aktif',
        age: 25,
        gender: 'Laki-laki',
        city: 'Jakarta Selatan',
        province: 'DKI Jakarta',
        country: 'Indonesia'
      }
    ];
    
    // Clear existing users
    console.log('🗑️  Clearing existing users...');
    await connection.execute('DELETE FROM users');
    
    // Insert demo users
    console.log('👥 Inserting demo users...');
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
        user.country || null
      ]);
      console.log(`✅ Created user: ${user.email}`);
    }
    
    console.log('✅ Demo users seeded successfully!');
    console.log('📋 Demo accounts:');
    console.log('   Admin: admin@example.com / password123');
    console.log('   Organizer: organizer@example.com / password123');
    console.log('   Customer: customer@example.com / password123');
    
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Connection closed');
    }
  }
};

seedUsers()
  .then(() => {
    console.log('🎉 Seeding completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seeding failed:', error);
    process.exit(1);
  });
