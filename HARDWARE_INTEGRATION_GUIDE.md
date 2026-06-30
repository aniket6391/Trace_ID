# 🔐 R307 Fingerprint Scanner Integration Guide

Complete guide to integrate R307 fingerprint scanner with Arduino Uno into your TraceID project.

---

## 📋 Table of Contents

1. [Hardware Requirements](#hardware-requirements)
2. [Hardware Setup](#hardware-setup)
3. [Arduino Setup](#arduino-setup)
4. [Backend Setup](#backend-setup)
5. [Testing](#testing)
6. [Troubleshooting](#troubleshooting)
7. [API Documentation](#api-documentation)

---

## 🛠️ Hardware Requirements

### Required Components

| Component | Quantity | Notes |
|-----------|----------|-------|
| R307 Fingerprint Scanner | 1 | Optical fingerprint sensor |
| Arduino Uno | 1 | Or compatible board |
| USB Cable (Type A to B) | 1 | For Arduino connection |
| Jumper Wires | 4 | Female-to-Male recommended |

### R307 Specifications

- **Sensor Type:** Optical
- **Storage Capacity:** 127 fingerprints
- **False Accept Rate (FAR):** < 0.001%
- **False Reject Rate (FRR):** < 1.0%
- **Voltage:** DC 3.6V - 6.0V
- **Interface:** UART (TTL Serial)
- **Baud Rate:** 57600 (default)

---

## 🔌 Hardware Setup

### Step 1: Wiring Connections

Connect the R307 sensor to Arduino Uno:

```
R307 Sensor          Arduino Uno
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Red Wire    (VCC) →  5V
Black Wire  (GND) →  GND
Green Wire  (TX)  →  Pin 2 (RX)
White Wire  (RX)  →  Pin 3 (TX)
```

### Wiring Diagram

```
┌─────────────────┐
│   R307 Sensor   │
│                 │
│  ┌───────────┐  │
│  │           │  │
│  │  Scanner  │  │
│  │           │  │
│  └───────────┘  │
│                 │
│  Red  Black     │
│  Grn  White     │
└───┬────┬────────┘
    │    │
    │    │  ┌──────────────────┐
    │    │  │   Arduino Uno    │
    │    │  │                  │
    │    └──┤ GND              │
    │       │                  │
    └───────┤ 5V               │
            │                  │
    ┌───────┤ Pin 2 (RX)       │
    │       │                  │
    └───────┤ Pin 3 (TX)       │
            │                  │
            │ USB ──────────── PC
            └──────────────────┘
```

### Important Notes

⚠️ **Power Supply:**
- R307 requires stable 5V power
- Arduino Uno's 5V pin can provide sufficient current
- For multiple sensors, use external 5V power supply

⚠️ **Serial Communication:**
- Green wire (TX from sensor) → Arduino Pin 2 (RX)
- White wire (RX to sensor) → Arduino Pin 3 (TX)
- **Do NOT connect to Arduino's hardware serial pins (0, 1)** - they're used for USB communication

---

## 💻 Arduino Setup

### Step 1: Install Arduino IDE

1. Download Arduino IDE from: https://www.arduino.cc/en/software
2. Install the IDE on your computer
3. Connect Arduino Uno via USB

### Step 2: Install Adafruit Fingerprint Library

1. Open Arduino IDE
2. Go to **Sketch → Include Library → Manage Libraries**
3. Search for "Adafruit Fingerprint"
4. Install **Adafruit Fingerprint Sensor Library**

### Step 3: Upload Enrollment Sketch

For **REGISTRATION** mode (enrolling new fingerprints):

1. Open `Backend/arduino/fingerprint_enroll.ino`
2. Select **Tools → Board → Arduino Uno**
3. Select **Tools → Port → COM3** (or your Arduino port)
4. Click **Upload** button
5. Wait for "Done uploading" message

### Step 4: Upload Verification Sketch

For **VERIFICATION** mode (identifying fingerprints):

1. Open `Backend/arduino/fingerprint_verify.ino`
2. Select **Tools → Board → Arduino Uno**
3. Select **Tools → Port → COM3** (or your Arduino port)
4. Click **Upload** button
5. Wait for "Done uploading" message

### Step 5: Test Arduino Connection

1. Open **Tools → Serial Monitor**
2. Set baud rate to **9600**
3. You should see:
   ```
   TraceID Fingerprint Verification
   =================================
   ✓ Fingerprint sensor connected
   Capacity: 127
   Security Level: 5
   ✓ Sensor contains X fingerprints
   
   Waiting for fingerprint...
   ```

---

## 🖥️ Backend Setup

### Step 1: Install Dependencies

```bash
cd Backend
npm install serialport @serialport/parser-readline
```

### Step 2: Find Arduino COM Port

**Windows:**
```bash
# List all COM ports
mode
```

**Linux/Mac:**
```bash
# List all serial ports
ls /dev/tty*
```

Common ports:
- Windows: `COM3`, `COM4`, `COM5`
- Linux: `/dev/ttyUSB0`, `/dev/ttyACM0`
- Mac: `/dev/tty.usbserial-*`, `/dev/tty.usbmodem*`

### Step 3: Configure Arduino Port

Edit `Backend/server.js` or create `.env` file:

```javascript
// Option 1: Edit server.js
const ARDUINO_PORT = 'COM3'; // Change to your port

// Option 2: Create .env file
ARDUINO_PORT=COM3
```

### Step 4: Start Backend Server

```bash
cd Backend
npm start
```

You should see:
```
✅ Connected to MongoDB successfully
✅ Connected to Arduino on COM3
🔗 Arduino fingerprint scanner ready
🚀 TraceID API Server is running
📡 Port: 5000
```

---

## 🧪 Testing

### Test 1: Check Arduino Status

```bash
curl http://localhost:5000/api/arduino/status
```

Expected response:
```json
{
  "success": true,
  "connected": true,
  "port": "COM3",
  "currentOperation": null
}
```

### Test 2: List Available Ports

```bash
curl http://localhost:5000/api/arduino/ports
```

### Test 3: Enroll Fingerprint

1. **Start Frontend:**
   ```bash
   cd Frontend
   npm run dev
   ```

2. **Go to Registration Page**

3. **Fill in user details**

4. **Click "Initialize Scan" in Biometric Capture section**

5. **Follow Arduino prompts:**
   - Place finger on sensor
   - Remove finger
   - Place same finger again
   - Wait for "Stored!" message

6. **Bio ID will be generated automatically**

### Test 4: Verify Fingerprint

1. **Go to Dashboard**

2. **Click "Initialize Scan" in Biometric Search panel**

3. **Place enrolled finger on sensor**

4. **System will identify the user and display:**
   - Name
   - Bio ID
   - Confidence score
   - User details

---

## 🔧 Troubleshooting

### Problem: "Arduino not connected"

**Symptoms:**
```
⚠️ Arduino not connected. Hardware fingerprint scanning disabled.
```

**Solutions:**

1. **Check USB Connection**
   - Ensure Arduino is plugged in
   - Try different USB port
   - Check USB cable (data cable, not charge-only)

2. **Verify COM Port**
   - Open Device Manager (Windows)
   - Check "Ports (COM & LPT)"
   - Note the COM port number
   - Update `ARDUINO_PORT` in server.js

3. **Check Port Permissions (Linux/Mac)**
   ```bash
   sudo chmod 666 /dev/ttyUSB0
   # Or add user to dialout group
   sudo usermod -a -G dialout $USER
   ```

4. **Close Other Serial Connections**
   - Close Arduino IDE Serial Monitor
   - Close other serial terminal programs

### Problem: "Sensor not found"

**Symptoms:**
```
✗ Sensor not found!
```

**Solutions:**

1. **Check Wiring**
   - Verify all 4 wires are connected
   - Check wire colors match diagram
   - Ensure firm connections

2. **Check Power**
   - R307 LED should be blue/red when powered
   - Measure voltage at VCC pin (should be ~5V)

3. **Test Sensor Separately**
   - Upload Adafruit example sketch
   - Open Serial Monitor
   - Check for sensor response

### Problem: "Communication error"

**Symptoms:**
```
Communication error
Packet receive error
```

**Solutions:**

1. **Check Baud Rate**
   - Sensor default: 57600
   - Arduino code: `finger.begin(57600);`
   - Match both rates

2. **Check TX/RX Wiring**
   - Green (TX) → Pin 2
   - White (RX) → Pin 3
   - Swap if reversed

3. **Check Software Serial**
   - Ensure `SoftwareSerial mySerial(2, 3);`
   - Pin 2 = RX, Pin 3 = TX

### Problem: "Image too messy"

**Symptoms:**
```
Image too messy
Could not find fingerprint features
```

**Solutions:**

1. **Clean Sensor**
   - Wipe sensor surface with soft cloth
   - Remove dust and fingerprints

2. **Improve Finger Placement**
   - Press firmly but not too hard
   - Center finger on sensor
   - Ensure finger is dry

3. **Adjust Security Level**
   ```cpp
   finger.setSecurityLevel(3); // Lower = more lenient
   ```

### Problem: "Fingerprints did not match"

**Symptoms:**
```
Fingerprints did not match
ENROLLMISMATCH
```

**Solutions:**

1. **Use Same Finger**
   - Ensure you place the SAME finger twice
   - Wait for "Remove finger" prompt

2. **Consistent Placement**
   - Place finger in same position
   - Same pressure both times

3. **Clean Finger**
   - Wash and dry hands
   - Remove dirt/oil from finger

---

## 📚 API Documentation

### POST /api/enroll-fingerprint

Enroll a new fingerprint into the R307 sensor.

**Request:**
```json
{
  "fingerprintId": 42  // Optional: 1-127, auto-generated if omitted
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Fingerprint enrolled successfully",
  "fingerprintId": "42",
  "bioId": "BIO-394-646-8314",
  "template": "R307:FP42:1714567890123"
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Arduino fingerprint scanner not connected"
}
```

### POST /api/verify-fingerprint

Verify/identify a fingerprint.

**Request:**
```json
{}
```

**Response (Match Found):**
```json
{
  "success": true,
  "match": true,
  "confidence": 98,
  "fingerprintId": "42",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Aryan Mehta",
    "bio_id": "BIO-394-646-8314",
    "photo": "data:image/jpeg;base64,...",
    "phone": "+91-9876543210",
    "address": "Mumbai, Maharashtra",
    "age": 35
  }
}
```

**Response (No Match):**
```json
{
  "success": false,
  "match": false,
  "message": "No matching fingerprint found"
}
```

### GET /api/arduino/status

Check Arduino connection status.

**Response:**
```json
{
  "success": true,
  "connected": true,
  "port": "COM3",
  "currentOperation": "enrollment" | "verification" | null
}
```

### GET /api/arduino/ports

List all available serial ports.

**Response:**
```json
{
  "success": true,
  "ports": [
    {
      "path": "COM3",
      "manufacturer": "Arduino LLC",
      "serialNumber": "85439303532351F0A121",
      "vendorId": "2341",
      "productId": "0043"
    }
  ]
}
```

---

## 🔄 Workflow

### Registration Flow

```
1. User fills registration form
   ↓
2. User clicks "Initialize Scan"
   ↓
3. Frontend calls POST /api/enroll-fingerprint
   ↓
4. Backend sends ID to Arduino
   ↓
5. Arduino prompts: "Place finger"
   ↓
6. User places finger (1st scan)
   ↓
7. Arduino prompts: "Remove finger"
   ↓
8. User removes finger
   ↓
9. Arduino prompts: "Place same finger again"
   ↓
10. User places finger (2nd scan)
    ↓
11. Arduino matches and stores fingerprint
    ↓
12. Backend receives Bio ID
    ↓
13. Frontend displays success + Bio ID
    ↓
14. User submits form
    ↓
15. Data saved to MongoDB
```

### Verification Flow

```
1. User goes to Dashboard
   ↓
2. User clicks "Initialize Scan" in Biometric Search
   ↓
3. Frontend calls POST /api/verify-fingerprint
   ↓
4. Arduino continuously scans for fingerprint
   ↓
5. User places finger on sensor
   ↓
6. Arduino searches internal database (1-127)
   ↓
7. Match found → Returns fingerprint ID + confidence
   ↓
8. Backend converts fingerprint ID to Bio ID
   ↓
9. Backend queries MongoDB for user with Bio ID
   ↓
10. Frontend displays user details + match result
```

---

## 🎯 Best Practices

### 1. Fingerprint Enrollment

✅ **DO:**
- Clean sensor before enrollment
- Use consistent finger placement
- Enroll multiple fingers per person
- Test enrolled fingerprint immediately

❌ **DON'T:**
- Enroll wet or dirty fingers
- Press too hard or too soft
- Move finger during scan
- Enroll same finger multiple times

### 2. System Operation

✅ **DO:**
- Keep Arduino connected during operation
- Monitor serial connection status
- Handle connection errors gracefully
- Log all fingerprint operations

❌ **DON'T:**
- Disconnect Arduino during scan
- Run multiple serial connections
- Ignore error messages
- Skip sensor cleaning

### 3. Security

✅ **DO:**
- Store fingerprint templates securely
- Use HTTPS in production
- Implement rate limiting
- Log access attempts

❌ **DON'T:**
- Expose raw fingerprint data
- Allow unlimited scan attempts
- Store templates in plain text
- Skip authentication

---

## 📊 Performance Metrics

| Metric | Value |
|--------|-------|
| Enrollment Time | 5-10 seconds |
| Verification Time | 1-2 seconds |
| False Accept Rate | < 0.001% |
| False Reject Rate | < 1.0% |
| Storage Capacity | 127 fingerprints |
| Sensor Lifespan | 1,000,000+ scans |

---

## 🆘 Support

### Common Issues

1. **Sensor not responding** → Check power and wiring
2. **Poor scan quality** → Clean sensor and finger
3. **Connection drops** → Use quality USB cable
4. **Slow performance** → Check baud rate settings

### Resources

- **Adafruit Library:** https://github.com/adafruit/Adafruit-Fingerprint-Sensor-Library
- **R307 Datasheet:** Available from manufacturer
- **Arduino Forum:** https://forum.arduino.cc/
- **TraceID Documentation:** See project README

---

## ✅ Checklist

Before going live, verify:

- [ ] R307 sensor properly wired
- [ ] Arduino sketch uploaded
- [ ] Serial port configured correctly
- [ ] Backend dependencies installed
- [ ] Arduino connection successful
- [ ] Test enrollment works
- [ ] Test verification works
- [ ] Error handling tested
- [ ] Frontend integration complete
- [ ] MongoDB storing data correctly

---

**Version:** 1.0  
**Last Updated:** May 11, 2026  
**Author:** TraceID Development Team

---

*For additional support, check the project documentation or open an issue on GitHub.*
