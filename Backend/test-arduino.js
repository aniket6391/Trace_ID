/**
 * Arduino Connection Test Script
 * Run this to verify your Arduino and R307 sensor are working
 */

const ArduinoBridge = require('./arduino-bridge');

// Change this to your Arduino port
const ARDUINO_PORT = process.env.ARDUINO_PORT || 'COM6';

console.log('╔════════════════════════════════════════╗');
console.log('║  TraceID Arduino Connection Test      ║');
console.log('╚════════════════════════════════════════╝\n');

async function testConnection() {
  console.log('📋 Step 1: Listing available serial ports...\n');
  
  try {
    const ports = await ArduinoBridge.listPorts();
    
    if (ports.length === 0) {
      console.log('❌ No serial ports found!');
      console.log('   Make sure Arduino is connected via USB.\n');
      return;
    }
    
    console.log('✅ Found serial ports:\n');
    ports.forEach((port, index) => {
      console.log(`   ${index + 1}. ${port.path}`);
      if (port.manufacturer) {
        console.log(`      Manufacturer: ${port.manufacturer}`);
      }
      if (port.serialNumber) {
        console.log(`      Serial: ${port.serialNumber}`);
      }
      console.log('');
    });
    
    // Check if configured port exists
    const portExists = ports.some(p => p.path === ARDUINO_PORT);
    
    if (!portExists) {
      console.log(`⚠️  Configured port "${ARDUINO_PORT}" not found!`);
      console.log('   Update ARDUINO_PORT in server.js or .env file\n');
      return;
    }
    
    console.log(`✅ Configured port "${ARDUINO_PORT}" found!\n`);
    
  } catch (error) {
    console.error('❌ Error listing ports:', error.message);
    return;
  }
  
  console.log('📋 Step 2: Connecting to Arduino...\n');
  
  const bridge = new ArduinoBridge(ARDUINO_PORT, 9600);
  
  bridge.on('connected', () => {
    console.log('✅ Connected to Arduino successfully!');
    console.log(`   Port: ${ARDUINO_PORT}`);
    console.log(`   Baud Rate: 9600\n`);
    
    console.log('📋 Step 3: Listening for sensor messages...');
    console.log('   (Place finger on sensor to test)\n');
  });
  
  bridge.on('error', (err) => {
    console.error('❌ Connection error:', err.message);
    console.log('\n💡 Troubleshooting tips:');
    console.log('   1. Check USB cable connection');
    console.log('   2. Verify Arduino sketch is uploaded');
    console.log('   3. Close Arduino IDE Serial Monitor');
    console.log('   4. Try different USB port');
    console.log('   5. Check port permissions (Linux/Mac)\n');
    process.exit(1);
  });
  
  bridge.on('disconnected', () => {
    console.log('🔌 Arduino disconnected\n');
    process.exit(0);
  });
  
  // Listen for verification events
  bridge.on('verification:match', (data) => {
    console.log('✅ FINGERPRINT MATCH DETECTED!');
    console.log(`   Fingerprint ID: ${data.fingerprintId}`);
    console.log(`   Confidence: ${data.confidence}%`);
    console.log(`   Bio ID: ${data.bioId}\n`);
  });
  
  bridge.on('verification:no-match', () => {
    console.log('❌ No matching fingerprint found\n');
  });
  
  bridge.on('verification:no-finger', () => {
    // Silent - too many messages
  });
  
  // Listen for enrollment events
  bridge.on('enrollment:started', (data) => {
    console.log(`📝 Enrollment started for ID: ${data.id}`);
  });
  
  bridge.on('enrollment:image-captured', () => {
    console.log('📸 Image captured');
  });
  
  bridge.on('enrollment:remove-finger', () => {
    console.log('👆 Remove finger');
  });
  
  bridge.on('enrollment:place-again', () => {
    console.log('👆 Place same finger again');
  });
  
  bridge.on('enrollment:matched', () => {
    console.log('✅ Fingerprints matched!');
  });
  
  bridge.on('enrollment:success', (data) => {
    console.log('✅ ENROLLMENT SUCCESSFUL!');
    console.log(`   Fingerprint ID: ${data.fingerprintId}`);
    console.log(`   Bio ID: ${data.bioId}\n`);
  });
  
  bridge.on('enrollment:error', (error) => {
    console.log('❌ Enrollment error:', error.message, '\n');
  });
  
  try {
    await bridge.connect();
    
    // Keep script running
    console.log('Press Ctrl+C to exit\n');
    
  } catch (error) {
    console.error('❌ Failed to connect:', error.message);
    console.log('\n💡 Make sure:');
    console.log('   1. Arduino is connected');
    console.log('   2. Correct sketch is uploaded');
    console.log('   3. Port is not in use by another program\n');
    process.exit(1);
  }
}

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n\n👋 Test completed. Goodbye!\n');
  process.exit(0);
});

// Run test
testConnection();
