// Quick test script to check if product API is working

const API_URL = 'http://localhost:5000';

async function testProductAPI() {
  console.log('🧪 Testing Product API...\n');
  
  try {
    // Test 1: GET all products
    console.log('1️⃣ Testing GET /api/admin/products');
    const response = await fetch(`${API_URL}/api/admin/products`);
    console.log('   Status:', response.status);
    
    const data = await response.json();
    console.log('   Response:', JSON.stringify(data, null, 2));
    
    if (data.success) {
      console.log('   ✅ GET products working!');
      console.log(`   📦 Found ${data.count} products\n`);
    } else {
      console.log('   ❌ GET products failed\n');
    }
    
    // Test 2: POST new product
    console.log('2️⃣ Testing POST /api/admin/products');
    const testProduct = {
      name: 'Test Product',
      image: 'https://via.placeholder.com/400',
      orderAmount: 99.99,
      commission: 5.00,
      vipTier: 'Regular'
    };
    
    const postResponse = await fetch(`${API_URL}/api/admin/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testProduct)
    });
    
    console.log('   Status:', postResponse.status);
    const postData = await postResponse.json();
    console.log('   Response:', JSON.stringify(postData, null, 2));
    
    if (postData.success) {
      console.log('   ✅ POST product working!');
      console.log(`   🆔 Created product ID: ${postData.data._id}\n`);
    } else {
      console.log('   ❌ POST product failed\n');
    }
    
    console.log('✨ All tests completed!');
    
  } catch (error) {
    console.error('❌ Error testing API:', error.message);
    console.error('\n💡 Make sure:');
    console.error('   1. Backend server is running (node server.js)');
    console.error('   2. Server is on port 5000');
    console.error('   3. MongoDB is connected');
  }
}

// Run tests
testProductAPI();
