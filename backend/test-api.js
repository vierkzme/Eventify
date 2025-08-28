import { authAPI, usersAPI, eventsAPI, transactionsAPI, healthAPI } from '../services/api.js';

const testAPI = async () => {
  console.log('🧪 Testing Eventify API...\n');

  try {
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const health = await healthAPI.check();
    console.log('✅ Health check:', health.message);

    // Test login
    console.log('\n2. Testing login...');
    const loginResponse = await authAPI.login('admin@example.com', 'password123');
    console.log('✅ Login successful:', loginResponse.user.name);

    // Test get users (admin only)
    console.log('\n3. Testing get users...');
    const users = await usersAPI.getAll();
    console.log('✅ Users fetched:', users.length, 'users');

    // Test get events
    console.log('\n4. Testing get events...');
    const events = await eventsAPI.getAll();
    console.log('✅ Events fetched:', events.length, 'events');

    // Test get transactions
    console.log('\n5. Testing get transactions...');
    const transactions = await transactionsAPI.getAll();
    console.log('✅ Transactions fetched:', transactions.length, 'transactions');

    console.log('\n🎉 All API tests passed!');

  } catch (error) {
    console.error('❌ API test failed:', error.message);
  }
};

testAPI();
