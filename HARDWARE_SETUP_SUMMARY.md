# 🚀 Quick Start: R307 Hardware Integration

## ⚡ 5-Minute Setup

### 1️⃣ Hardware Connection (2 minutes)

```
R307 Sensor          Arduino Uno
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Red Wire    →  5V
Black Wire  →  GND
Green Wire  →  Pin 2
White Wire  →  Pin 3
```

### 2️⃣ Install Dependencies (1 minute)

**Windows:**
```bash
install-hardware.bat
```

**Linux/Mac:**
```bash
chmod +x install-hardware.sh
./install-hardware.sh
```

**Or manually:**
```bash
cd Backend
npm install serialport @serialport/parser-readline
```

### 3️⃣ Upload Arduino Code (1 minute)

1. Open Arduino IDE
2. Install library: **Adafruit Fingerprint Sensor Library**
3. Open: `Backend/arduino/fingerprint_verify.ino`
4. Select: **Board → Arduino Uno**
5. Select: **Port → COM3** (your port)
6. Click: **Upload** ⬆️

### 4️⃣ Configure Port (30 seconds)

Edit `Backend/server.js`:
```javascript
const ARDUINO_PORT = 'COM3'; // Change to your port
```

Or create `.env`:
```
ARDUINO_PORT=COM3
```

### 5️⃣ Test Connection (30 seconds)

```bash
cd Backend
node test-arduino.js
```

Expected output:
```
✅ Connected to Arduino successfully!
📋 Listening for sensor messages...
```

---

## 🎯 Usage

### Register New User

1. **Upload enrollment sketch:**
   - `Backend/arduino/fingerprint_enroll.ino`

2. **Start servers:**
   ```bash
   # Terminal 1 - Backend
   cd Backend
   npm start
   
   # Terminal 2 - Frontend
   cd Frontend
   npm run dev
   ```

3. **Register user:**
   - Go to Registration page
   - Fill form
   - Click "Initialize Scan"
   - Place finger twice when prompted
   - Submit form

### Verify User

1. **Upload verification sketch:**
   - `Backend/arduino/fingerprint_verify.ino`

2. **Identify user:**
   - Go to Dashboard
   - Click "Initialize Scan" in Biometric Search
   - Place finger on sensor
   - User details displayed

---

## 📋 Checklist

Before starting:

- [ ] R307 sensor connected to Arduino
- [ ] Arduino connected to PC via USB
- [ ] Adafruit library installed in Arduino IDE
- [ ] Correct sketch uploaded to Arduino
- [ ] Serial port configured in server.js
- [ ] Backend dependencies installed
- [ ] MongoDB running
- [ ] Test connection successful

---

## 🔧 Common Issues

| Problem | Solution |
|---------|----------|
| "Arduino not connected" | Check USB cable, verify COM port |
| "Sensor not found" | Check wiring, verify power (5V) |
| "Communication error" | Check TX/RX wiring, baud rate |
| "Image too messy" | Clean sensor, dry finger |

---

## 📚 Documentation

- **Full Guide:** `HARDWARE_INTEGRATION_GUIDE.md`
- **Arduino README:** `Backend/arduino/README.md`
- **API Docs:** See HARDWARE_INTEGRATION_GUIDE.md

---

## 🎓 How It Works

```
┌─────────────┐
│   R307      │  Optical fingerprint sensor
│   Sensor    │  Stores 127 fingerprints
└──────┬──────┘
       │ UART (Serial)
       ↓
┌─────────────┐
│  Arduino    │  Reads sensor data
│  Uno        │  Sends to Node.js
└──────┬──────┘
       │ USB Serial
       ↓
┌─────────────┐
│  Node.js    │  Arduino Bridge
│  Backend    │  REST API
└──────┬──────┘
       │ HTTP
       ↓
┌─────────────┐
│  React      │  User Interface
│  Frontend   │  Registration/Verification
└─────────────┘
```

---

## 💡 Pro Tips

1. **Keep Arduino connected** during operation
2. **Clean sensor regularly** for best accuracy
3. **Use consistent finger placement** when scanning
4. **Test with Serial Monitor** before integration
5. **Document fingerprint IDs** for each user

---

## 🆘 Need Help?

1. **Test Arduino:** `node test-arduino.js`
2. **Check logs:** Backend console shows all messages
3. **Serial Monitor:** Arduino IDE → Tools → Serial Monitor
4. **Read full guide:** HARDWARE_INTEGRATION_GUIDE.md

---

## ✨ Features

✅ Real hardware biometric scanning  
✅ 127 fingerprint storage capacity  
✅ < 0.001% false accept rate  
✅ 1-2 second verification time  
✅ Automatic Bio ID generation  
✅ Seamless frontend integration  
✅ Fallback to WebAuthn if hardware unavailable  

---

**Ready to go!** 🚀

Start with: `node test-arduino.js`
