require('dotenv').config();
const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'grabtask';

async function initializeTaskConfig() {
  let client;
  
  try {
    console.log('🔄 Connecting to MongoDB...');
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    
    const db = client.db(DB_NAME);
    console.log('✅ Connected to MongoDB');
    
    // Check if config already exists
    const existingConfig = await db.collection('taskConfig').findOne({ type: 'global' });
    
    if (existingConfig) {
      console.log('⚠️  Task configuration already exists');
      console.log('Current VIP Rates:', existingConfig.vipRates);
      
      const readline = require('readline').createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      readline.question('Do you want to reset it? (yes/no): ', async (answer) => {
        if (answer.toLowerCase() === 'yes') {
          await createConfig(db);
        } else {
          console.log('❌ Initialization cancelled');
        }
        readline.close();
        await client.close();
        process.exit(0);
      });
    } else {
      await createConfig(db);
      await client.close();
      process.exit(0);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (client) {
      await client.close();
    }
    process.exit(1);
  }
}

async function createConfig(db) {
  const config = {
    type: 'global',
    vipRates: {
      'VIP 1': 4.0,
      'VIP 2': 4.5,
      'VIP 3': 5.0,
      'VIP 4': 5.5,
      'VIP 5': 6.0,
      'VIP 6': 6.5,
      'VIP 7': 7.0,
      'VIP 8': 7.5
    },
    taskRules: {
      tasks_1_6: {
        description: 'Tasks 1-6: Single Orders',
        formula: '(Deposit × 60%) / 6',
        type: 'single',
        rechargeRequired: false
      },
      task_7: {
        description: 'Task 7: Combo Order',
        formula: '(Balance + Commission) × 130%',
        type: 'combo',
        rechargeRequired: true
      },
      tasks_8_16: {
        description: 'Tasks 8-16: Single Orders',
        formula: '50% of current balance (each)',
        type: 'single',
        rechargeRequired: false
      },
      task_17: {
        description: 'Task 17: Combo Order',
        formula: 'Current balance × 140%',
        type: 'combo',
        rechargeRequired: true
      },
      tasks_18_22: {
        description: 'Tasks 18-22: Single Orders',
        formula: '20% of current balance (each)',
        type: 'single',
        rechargeRequired: false
      },
      task_23: {
        description: 'Task 23: Combo Order',
        formula: 'Current balance × 150%',
        type: 'combo',
        rechargeRequired: true
      },
      task_24: {
        description: 'Task 24: Combo Order',
        formula: 'Current balance × 130%',
        type: 'combo',
        rechargeRequired: true
      },
      task_25: {
        description: 'Task 25: Final Task',
        formula: 'Running balance',
        type: 'single',
        rechargeRequired: false
      }
    },
    createdAt: new Date(),
    updatedAt: new Date()
  };
  
  await db.collection('taskConfig').deleteMany({ type: 'global' });
  await db.collection('taskConfig').insertOne(config);
  
  console.log('✅ Task configuration initialized successfully!');
  console.log('\nVIP Rates:');
  Object.entries(config.vipRates).forEach(([tier, rate]) => {
    console.log(`  ${tier}: ${rate}%`);
  });
  console.log('\n📝 You can now modify these rates from the Admin Dashboard');
}

// Run the initialization
initializeTaskConfig();
