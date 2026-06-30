/**
 * Create Test User for Fingerprint ID #1
 * This creates a user that matches the fingerprint we detected
 */

const fetch = globalThis.fetch || require('node-fetch');

async function createTestUser() {
  console.log('🧪 Creating test user for Fingerprint ID #1...\n');

  // Generate Bio ID for fingerprint ID #1 (same algorithm as Arduino)
  const fingerprintId = 1;
  const g1 = 100 + (fingerprintId * 7) % 900;
  const g2 = 100 + (fingerprintId * 13) % 900;
  const g3 = 1000 + (fingerprintId * 17) % 9000;
  const bioId = `BIO-${g1}-${g2}-${g3}`;

  console.log(`🆔 Generated Bio ID: ${bioId}`);
  console.log(`🔗 For Fingerprint ID: ${fingerprintId}\n`);

  const testUser = {
    name: 'Aryan Mehta',
    fathers_name: 'Vikram Mehta',
    dob: '2008-04-15',
    age: 16,
    gender: 'Male',
    gender_prefix: 'S/O',
    phone: '+91-8754223456',
    address: 'Andheri West, Mumbai, Maharashtra, 400058',
    photo: 'https://api.dicebear.com/7.x/initials/svg?seed=Aryan',
    fingerprint_template: `R307:FP${fingerprintId}:${Date.now()}`,
    bio_id: bioId,
    status: 'active'
  };

  try {
    const response = await fetch('http://localhost:5000/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser)
    });

    const data = await response.json();

    if (data.success) {
      console.log('✅ Test user created successfully!');
      console.log(`👤 Name: ${data.user.name}`);
      console.log(`🆔 Bio ID: ${data.user.bio_id}`);
      console.log(`📞 Phone: ${data.user.phone}`);
      console.log(`📍 Location: Mumbai, Maharashtra`);
      console.log('\n🎉 Now when you scan fingerprint ID #1:');
      console.log('   - Dashboard will show this user');
      console.log('   - Details will appear in Missing Persons Intelligence');
      console.log('   - Contact information will be accessible');
    } else if (data.message.includes('already exists')) {
      console.log('✅ Test user already exists in database');
      console.log('🔍 Fingerprint scanning should work now!');
    } else {
      console.log(`⚠️ Registration response: ${data.message}`);
    }

  } catch (error) {
    console.error('❌ Failed to create test user:', error.message);
    console.log('\n🔧 Make sure backend is running:');
    console.log('   cd Backend && node server.js');
  }
}

// Run the test
createTestUser();