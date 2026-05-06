// Quick test script to verify chat server setup
require('dotenv').config();

console.log('🔍 Testing Chat Server Configuration...\n');

// Check environment variables
console.log('📋 Environment Variables:');
console.log('   PORT:', process.env.PORT || '❌ NOT SET');
console.log('   MONGODB_URI:', process.env.MONGODB_URI ? '✅ SET' : '❌ NOT SET');
console.log('   JWT_SECRET:', process.env.JWT_SECRET ? '✅ SET' : '❌ NOT SET');
console.log('   CORS_ORIGIN:', process.env.CORS_ORIGIN || '❌ NOT SET');
console.log('');

// Test MongoDB connection
const mongoose = require('mongoose');

async function testMongoDB() {
  try {
    console.log('🔄 Testing MongoDB connection...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });
    console.log('✅ MongoDB connection successful!');
    console.log('   Host:', mongoose.connection.host);
    console.log('   Database:', mongoose.connection.name);
    await mongoose.disconnect();
    console.log('');
  } catch (error) {
    console.error('❌ MongoDB connection failed!');
    console.error('   Error:', error.message);
    console.error('');
    console.error('💡 Possible solutions:');
    console.error('   1. Check if MongoDB is running');
    console.error('   2. Verify MONGODB_URI in .env file');
    console.error('   3. Check network/firewall settings');
    console.error('   4. For MongoDB Atlas: Whitelist your IP');
    console.error('');
  }
}

// Test JWT
function testJWT() {
  try {
    console.log('🔄 Testing JWT...');
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ test: 'data' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ JWT working correctly!');
    console.log('');
  } catch (error) {
    console.error('❌ JWT test failed!');
    console.error('   Error:', error.message);
    console.error('');
  }
}

// Run tests
async function runTests() {
  await testMongoDB();
  testJWT();
  
  console.log('🎯 Test Summary:');
  console.log('   If all tests passed, your chat server should work!');
  console.log('   Run: npm start');
  console.log('');
  
  process.exit(0);
}

runTests();
