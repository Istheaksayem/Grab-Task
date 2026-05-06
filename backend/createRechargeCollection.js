require('dotenv').config();
const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'grabtask';

async function createRechargeCollection() {
  let client;
  
  try {
    console.log('🔄 Connecting to MongoDB...');
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    
    const db = client.db(DB_NAME);
    console.log(`✅ Connected to database: ${DB_NAME}`);
    
    // Create recharges collection with validation
    try {
      await db.createCollection('recharges', {
        validator: {
          $jsonSchema: {
            bsonType: 'object',
            required: ['userId', 'userEmail', 'amount', 'status', 'requestedAt'],
            properties: {
              userId: {
                bsonType: 'objectId',
                description: 'User ID reference - required'
              },
              userEmail: {
                bsonType: 'string',
                description: 'User email - required'
              },
              userName: {
                bsonType: 'string',
                description: 'User name'
              },
              amount: {
                bsonType: 'double',
                minimum: 0,
                description: 'Recharge amount - required and must be positive'
              },
              paymentMethod: {
                bsonType: 'string',
                description: 'Payment method used'
              },
              status: {
                enum: ['pending', 'approved', 'rejected'],
                description: 'Request status - required'
              },
              requestedAt: {
                bsonType: 'date',
                description: 'Request timestamp - required'
              },
              approvedAt: {
                bsonType: ['date', 'null'],
                description: 'Approval timestamp'
              },
              approvedBy: {
                bsonType: ['string', 'null'],
                description: 'Admin who approved'
              },
              rejectedAt: {
                bsonType: ['date', 'null'],
                description: 'Rejection timestamp'
              },
              rejectedBy: {
                bsonType: ['string', 'null'],
                description: 'Admin who rejected'
              },
              rejectionReason: {
                bsonType: ['string', 'null'],
                description: 'Reason for rejection'
              }
            }
          }
        }
      });
      console.log('✅ Created "recharges" collection with validation');
    } catch (error) {
      if (error.code === 48) {
        console.log('ℹ️  Collection "recharges" already exists');
      } else {
        throw error;
      }
    }
    
    // Create indexes for better performance
    await db.collection('recharges').createIndex({ userId: 1 });
    await db.collection('recharges').createIndex({ status: 1 });
    await db.collection('recharges').createIndex({ requestedAt: -1 });
    await db.collection('recharges').createIndex({ userEmail: 1 });
    console.log('✅ Created indexes on recharges collection');
    
    console.log('\n🎉 Recharge collection setup complete!');
    console.log('ℹ️  No sample data inserted - collection is ready for real recharge requests');
    console.log('\n📊 Collection Structure:');
    console.log('   - userId: ObjectId (reference to users)');
    console.log('   - userEmail: String');
    console.log('   - userName: String');
    console.log('   - amount: Number (positive)');
    console.log('   - paymentMethod: String');
    console.log('   - status: "pending" | "approved" | "rejected"');
    console.log('   - requestedAt: Date');
    console.log('   - approvedAt: Date | null');
    console.log('   - approvedBy: String | null');
    console.log('   - rejectedAt: Date | null');
    console.log('   - rejectedBy: String | null');
    console.log('   - rejectionReason: String | null');
    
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

createRechargeCollection();
