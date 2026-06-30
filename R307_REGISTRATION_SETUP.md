# 🔐 R307 Fingerprint Sensor - Registration Setup Guide

## ✅ Your System is Already Configured!

The R307 hardware sensor integration is **already working** in your registration page. When you click "START R307 SCAN", it connects to your physical R307 sensor.

## 📋 Current Setup

### Hardware Connection (From Your Photo):
```
R307 Sensor → Arduino UNO → USB → Computer (COM Port)

Wiring:
- R307 Green Wire (TX) → Arduino Pin 2
- R307 White Wire (RX) → Arduino Pin 3  
- R307 Red Wire → Arduino 5V
- R307 Black Wire → Arduino GND
```

### Software Flow:
```
User clicks "START R307 SCAN"
  ↓
Frontend polls: GET /fingerprint/status
  ↓
arduino-bridge.js listens to Arduino on COM port
  ↓
User places finger on R307 sensor
  ↓
Arduino sketch detects fingerprint
  ↓
Arduino sends: "MATCH:5:131" (for verification) or "SUCCESS:5" (for enrollment)
  ↓
arduino-bridge.js POSTs to: http://localhost:5000/fingerprint
  ↓
Frontend receives fingerprint data
  ↓
Bio ID generated: BIO-107-113-1017
  ↓
User clicks "Enroll into TraceID"
  ↓
Data saved to MongoDB ✅
```

## 🚀 How to Use R307 for Registration

### Step 1: Upload Arduino Sketch

**For ENROLLMENT (Registration):**
```
Upload: Backend/arduino/fingerprint_enroll_FIXED.ino
```

1. Open Arduino IDE
2. Open file: `c:\Users\asus\Desktop\BioLink\Backend\arduino\fingerprint_enroll_FIXED.ino`
3. Select Board: **Arduino UNO**
4. Select Port: **COM3** (or your Arduino port)
5. Click **Upload** ⬆️
6. Wait for "Done uploading"

### Step 2: Find Your COM Port

**Windows:**
```bash
# List all COM ports
mode
```

Or check in **Device Manager** → **Ports (COM & LPT)**

Common ports:
- COM3
- COM4
- COM5
- COM6

### Step 3: Update arduino-bridge.js Port (if needed)

If your Arduino is NOT on COM3, update the port:

**File:** `Backend/arduino-bridge.js`

Find line:
```javascript
const bridge = new ArduinoBridge('COM3', 9600);
```

Change to your port:
```javascript
const bridge = new ArduinoBridge('COM6', 9600);  // Your actual port
```

### Step 4: Start the Arduino Bridge

**Terminal 1 - Start Backend:**
```bash
cd Backend
node server.js
```

**Terminal 2 - Start Arduino Bridge:**
```bash
cd Backend
node test-arduino.js
```

Or use the batch file:
```bash
start-backend.bat
```

### Step 5: Register a User

1. Go to Registration page: `http://localhost:5174`
2. Fill out the form (name, father's name, DOB, etc.)
3. Click **R307 Hardware** tab
4. Click **"START R307 SCAN"** button
5. **Place your finger on the R307 sensor** (the blue light one in your photo)
6. Wait for scan to complete
7. See: "✅ Complete! Bio ID: BIO-xxx-xxx-xxxx"
8. Click **"Enroll into TraceID"**
9. ✅ Registered!

## 🔧 Troubleshooting

### "No scan detected" / Timeout

**Check 1: Is Arduino Bridge Running?**
```bash
# You should see:
✅ Connected to Arduino on COM3
📨 Arduino: TraceID Fingerprint Enrollment
```

**Check 2: Is Arduino Sketch Uploaded?**
- Open Arduino IDE Serial Monitor (Ctrl+Shift+M)
- Baud rate: 9600
- You should see: "TraceID Fingerprint Enrollment"

**Check 3: Is R307 Sensor Working?**
- Blue light should be ON
- When you place finger, light should change
- Check wiring connections

**Check 4: Correct COM Port?**
```bash
# List ports
node -e "const {SerialPort} = require('serialport'); SerialPort.list().then(ports => console.log(ports))"
```

### "Arduino not connected"

1. Check USB cable is plugged in
2. Check Arduino shows up in Device Manager
3. Try different USB port
4. Restart Arduino (unplug/replug USB)
5. Update `arduino-bridge.js` with correct COM port

### "Fingerprint sensor not found"

1. Check R307 wiring:
   - Green (TX) → Pin 2
   - White (RX) → Pin 3
   - Red → 5V
   - Black → GND
2. R307 baud rate should be 57600 (default)
3. Try re-uploading Arduino sketch

## 📊 Testing the R307 Sensor

### Test 1: Arduino Serial Monitor
1. Upload `fingerprint_enroll_FIXED.ino`
2. Open Serial Monitor (9600 baud)
3. Type a number (1-127) and press Enter
4. Place finger on sensor
5. Should see: "Place finger... Image taken... SUCCESS:1"

### Test 2: Node.js Bridge
```bash
cd Backend
node test-arduino.js
```

Should see:
```
✅ Connected to Arduino on COM3
📨 Arduino: TraceID Fingerprint Enrollment
📨 Arduino: Ready for enrollment!
```

Place finger → Should see:
```
📨 Arduino: MATCH:1:131
✅ Match: FP#1 → BIO-107-113-1017 (confidence 131)
```

### Test 3: Full Registration Flow
1. Start backend: `node server.js`
2. Start bridge: `node test-arduino.js`
3. Open frontend: `http://localhost:5174`
4. Go to Registration
5. Click R307 tab
6. Click "START R307 SCAN"
7. Place finger
8. Should see Bio ID appear
9. Click "Enroll into TraceID"
10. Check MongoDB: `mongosh fingerprintDB --eval "db.users.find().pretty()"`

## 🎯 Quick Start Commands

**Start Everything:**
```bash
# Terminal 1 - MongoDB (if not running as service)
mongod

# Terminal 2 - Backend
cd Backend
node server.js

# Terminal 3 - Arduino Bridge
cd Backend
node test-arduino.js

# Terminal 4 - Frontend
cd Frontend
npm run dev
```

**Or use batch files:**
```bash
start-backend.bat
```

## 📝 Arduino Sketches Available

| Sketch | Purpose | When to Use |
|--------|---------|-------------|
| `fingerprint_enroll_FIXED.ino` | **Enrollment** | Registration page |
| `fingerprint_verify_CLEAN.ino` | **Verification** | Dashboard identification |
| `fingerprint_UNIFIED.ino` | Both | Switch modes dynamically |

**For Registration:** Use `fingerprint_enroll_FIXED.ino` ✅

## ✅ Verification Checklist

- [ ] R307 sensor connected to Arduino
- [ ] Arduino connected to computer via USB
- [ ] Arduino sketch uploaded (`fingerprint_enroll_FIXED.ino`)
- [ ] COM port identified (e.g., COM3)
- [ ] `arduino-bridge.js` updated with correct port
- [ ] Backend running (`node server.js`)
- [ ] Arduino bridge running (`node test-arduino.js`)
- [ ] Frontend running (`npm run dev`)
- [ ] MongoDB running
- [ ] Can see "✅ Connected to Arduino" in bridge terminal
- [ ] R307 blue light is ON

## 🎉 Success Indicators

When everything is working:

1. **Arduino Bridge Terminal:**
   ```
   ✅ Connected to Arduino on COM3
   📨 Arduino: TraceID Fingerprint Enrollment
   📨 Arduino: Ready for enrollment!
   ```

2. **Place Finger:**
   ```
   📨 Arduino: Place finger...
   📨 Arduino: Image taken
   📨 Arduino: SUCCESS:5
   ✅ Enrolled FP#5 → BIO-135-165-1085
   ```

3. **Frontend:**
   ```
   ✅ Complete! Bio ID: BIO-135-165-1085
   ```

4. **MongoDB:**
   ```javascript
   {
     name: "Your Name",
     bio_id: "BIO-135-165-1085",
     fingerprintId: 5,
     confidence: 131,
     ...
   }
   ```

Your R307 sensor is ready to use for registration! 🚀
