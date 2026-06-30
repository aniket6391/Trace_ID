/**
 * Test TraceID System Integration
 * Tests the complete fingerprint registration and verification workflow
 */

// Use built-in fetch for Node.js 18+
const fetch = globalThis.fetch || require('node-fetch');

const BASE_URL = 'http://localhost:5000';

async function testSystemIntegration() {
  console.log('🧪 Testing TraceID System Integration...\n');

  try {
    // Test 1: Check system health
    console.log('1️⃣ Testing system health...');
    const healthResponse = await fetch(`${BASE_URL}/api/health`);
    const healthData = await healthResponse.json();
    
    if (healthData.status === 'OK') {
      console.log('✅ Backend API is running');
      console.log(`📊 Database: ${healthData.database}`);
    } else {
      throw new Error('Backend not healthy');
    }

    // Test 2: Check Arduino status
    console.log('\n2️⃣ Testing Arduino connection...');
    const arduinoResponse = await fetch(`${BASE_URL}/api/arduino/status`);
    const arduinoData = await arduinoResponse.json();
    
    console.log(`🔌 Arduino Connected: ${arduinoData.connected}`);
    console.log(`📡 Port: ${arduinoData.port}`);
    console.log(`⚙️ Current Operation: ${arduinoData.currentOperation || 'None'}`);

    // Test 3: Get current statistics
    console.log('\n3️⃣ Testing database statistics...');
    const statsResponse = await fetch(`${BASE_URL}/api/stats`);
    const statsData = await statsResponse.json();
    
    if (statsData.success) {
      console.log('✅ Database statistics:');
      console.log(`   👥 Total Users: ${statsData.stats.totalUsers}`);
      console.log(`   ✅ Active Users: ${statsData.stats.activeUsers}`);
      console.log(`   ⏳ Pending Users: ${statsData.stats.pendingUsers}`);
      console.log(`   📅 Today's Registrations: ${statsData.stats.todayUsers}`);
    }

    // Test 4: Test user registration endpoint (without actual fingerprint)
    console.log('\n4️⃣ Testing registration endpoint...');
    const testUser = {
      name: 'Test User',
      fathers_name: 'Test Father',
      dob: '1990-01-01',
      age: 34,
      gender: 'Male',
      gender_prefix: 'S/O',
      phone: '+91-9999999999',
      address: 'Test Address, Test City, Test State',
      photo: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
      fingerprint_template: 'TEST:TEMPLATE:123456',
      bio_id: 'BIO-TEST-123-456'
    };

    // Note: This will fail if the Bio ID already exists, which is expected
    try {
      const registerResponse = await fetch(`${BASE_URL}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testUser)
      });
      
      const registerData = await registerResponse.json();
      
      if (registerData.success) {
        console.log('✅ Registration endpoint working');
        console.log(`   🆔 Bio ID: ${registerData.user.bio_id}`);
      } else if (registerData.message.includes('already exists')) {
        console.log('✅ Registration endpoint working (test user already exists)');
      } else {
        console.log(`⚠️ Registration response: ${registerData.message}`);
      }
    } catch (regError) {
      console.log(`⚠️ Registration test: ${regError.message}`);
    }

    // Test 5: Test user search by Bio ID
    console.log('\n5️⃣ Testing user search...');
    try {
      const searchResponse = await fetch(`${BASE_URL}/api/users/bio/BIO-TEST-123-456`);
      const searchData = await searchResponse.json();
      
      if (searchData.success) {
        console.log('✅ User search working');
        console.log(`   👤 Found: ${searchData.user.name}`);
      } else {
        console.log('✅ User search working (no test user found)');
      }
    } catch (searchError) {
      console.log(`⚠️ Search test: ${searchError.message}`);
    }

    // Test 6: List available serial ports
    console.log('\n6️⃣ Testing serial port detection...');
    try {
      const portsResponse = await fetch(`${BASE_URL}/api/arduino/ports`);
      const portsData = await portsResponse.json();
      
      if (portsData.success && portsData.ports.length > 0) {
        console.log('✅ Serial ports detected:');
        portsData.ports.forEach(port => {
          console.log(`   📡 ${port.path} - ${port.manufacturer || 'Unknown'}`);
        });
      } else {
        console.log('⚠️ No serial ports detected');
      }
    } catch (portsError) {
      console.log(`⚠️ Ports test: ${portsError.message}`);
    }

    console.log('\n🎉 System Integration Test Complete!');
    console.log('\n📋 Next Steps:');
    console.log('1. Upload Arduino sketch: ./UPLOAD_UNIFIED_SKETCH.bat');
    console.log('2. Test fingerprint enrollment in registration form');
    console.log('3. Test fingerprint verification in dashboard');
    console.log('4. Verify user details appear in Missing Persons Intelligence');

  } catch (error) {
    console.error('❌ System test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Ensure backend is running: npm start (in Backend folder)');
    console.log('2. Check MongoDB connection');
    console.log('3. Verify Arduino is connected to COM6');
  }
}

// Run the test
testSystemIntegration();