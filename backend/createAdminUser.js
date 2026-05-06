require('dotenv').config();
const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'grabtask';

async function createAdminUser() {
  let client;
  
  try {
    console.log('🔄 Connecting to MongoDB...');
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    
    const db = client.db(DB_NAME);
    console.log(`✅ Connected to database: ${DB_NAME}`);
    
    // Admin user details
    const adminEmail = 'admin@grabtask.com';
    const adminPassword = 'admin123456'; // Change this to a secure password
    
    // Check if admin already exists
    const existingAdmin = await db.collection('users').findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log('ℹ️  Admin user already exists');
      console.log(`   Email: ${adminEmail}`);
      console.log(`   Role: ${existingAdmin.role}`);
      
      // Update role to admin if not already
      if (existingAdmin.role !== 'admin') {
        await db.collection('users').updateOne(
          { email: adminEmail },
          { $set: { role: 'admin', updatedAt: new Date() } }
        );
        console.log('✅ Updated existing user to admin role');
      }
      
      return;
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    
    // Create admin user
    const adminUser = {
      email: adminEmail,
      password: hashedPassword,
      name: 'Admin',
      phone: '',
      balance: 0,
      vipTier: 'Regular',
      kycStatus: 'approved',
      status: 'active',
      role: 'admin', // Important: Set role as admin
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await db.collection('users').insertOne(adminUser);
    
    console.log('\n🎉 Admin user created successfully!');
    console.log('\n📝 Admin Credentials:');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
    console.log(`   Role: admin`);
    console.log(`\n⚠️  IMPORTANT: Change the password after first login!`);
    console.log(`\n✅ You can now login at: http://localhost:3000/login`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('\n✅ Database connection closed');
    }
  }
}

createAdminUser();
