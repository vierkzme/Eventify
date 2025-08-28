import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const testMySQL = async () => {
  console.log('🔍 Testing MySQL connection...');
  
  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  };
  
  console.log('Config:', {
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password ? '***' : 'empty'
  });
  
  try {
    const connection = await mysql.createConnection(config);
    console.log('✅ MySQL connection successful!');
    
    const [rows] = await connection.execute('SELECT VERSION() as version');
    console.log('📊 MySQL version:', rows[0].version);
    
    await connection.end();
    console.log('🔌 Connection closed');
    
  } catch (error) {
    console.error('❌ MySQL connection failed:');
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Possible solutions:');
      console.log('1. Make sure MySQL server is running');
      console.log('2. Check if the port 3306 is correct');
      console.log('3. Verify MySQL is installed');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 Possible solutions:');
      console.log('1. Check username and password in .env file');
      console.log('2. Make sure the user has proper permissions');
    }
  }
};

testMySQL();
