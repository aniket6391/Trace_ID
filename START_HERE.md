# 🚀 START HERE - R307 Integration Quick Guide

## 👋 Welcome!

Your TraceID project now has **complete R307 fingerprint scanner integration**!

This guide will get you up and running in **15 minutes**.

---

## ⚡ Super Quick Start (15 minutes)

### Step 1: Hardware (5 min)

Connect R307 to Arduino Uno:

```
R307 Red    →  Arduino 5V
R307 Black  →  Arduino GND
R307 Green  →  Arduino Pin 2
R307 White  →  Arduino Pin 3
```

Then connect Arduino to PC via USB.

**Need help?** See `WIRING_DIAGRAM.txt`

### Step 2: Software (5 min)

**Install dependencies:**
```bash
# Windows
install-hardware.bat

# Linux/Mac
chmod +x install-hardware.sh
./install-hardware.sh
```

**Upload Arduino code:**
1. Open Arduino IDE
2. Install: **Adafruit Fingerprint Sensor Library**
3. Open: `Backend/arduino/fingerprint_verify.ino`
4. Select: Board → Arduino Uno, Port → COM3
5. Click Upload

**Configure port:**
Edit `Backend/server.js`:
```javascript
const ARDUINO_PORT = 'COM3'; // Your Arduino port
```

### Step 3: Test (5 min)

```bash
# Test connection
cd Backend
node test-arduino.js

# Should show: ✅ Connected to Arduino successfully!
```

**Start system:**
```bash
# Terminal 1
cd Backend && npm start

# Terminal 2
cd Frontend && npm run dev
```

**Visit:** http://localhost:5174

---

## 📚 Documentation

| Document | When to Read |
|----------|--------------|
| **[HARDWARE_SETUP_SUMMARY.md](HARDWARE_SETUP_SUMMARY.md)** | Quick reference (5 min) |
| **[HARDWARE_INTEGRATION_GUIDE.md](HARDWARE_INTEGRATION_GUIDE.md)** | Complete guide (30 min) |
| **[TROUBLESHOOTING_FLOWCHART.md](TROUBLESHOOTING_FLOWCHART.md)** | When you have issues |
| **[WIRING_DIAGRAM.txt](WIRING_DIAGRAM.txt)** | Visual wiring guide |
| **[INTEGRATION_COMPLETE.md](INTEGRATION_COMPLETE.md)** | Full integration summary |

---

## 🎮 Usage

### Register User
1. Upload `Backend/arduino/fingerprint_enroll.ino`
2. Go to Registration page
3. Fill form + scan finger
4. Submit

### Verify User
1. Upload `Backend/arduino/fingerprint_verify.ino`
2. Go to Dashboard
3. Click "Initialize Scan"
4. Place finger

---

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| Arduino not connected | Check USB, verify COM port |
| Sensor not found | Check wiring (see WIRING_DIAGRAM.txt) |
| Can't enroll | Clean sensor and finger |
| Can't verify | Enroll fingerprint first |

**Full guide:** TROUBLESHOOTING_FLOWCHART.md

---

## ✅ What You Have

✅ R307 optical fingerprint sensor integration  
✅ Arduino Bridge for serial communication  
✅ 127 fingerprint storage capacity  
✅ < 0.001% false accept rate  
✅ 1-2 second verification  
✅ Complete documentation  
✅ Test utilities  

---

## 🆘 Need Help?

1. Run: `node Backend/test-arduino.js`
2. Check: TROUBLESHOOTING_FLOWCHART.md
3. Read: HARDWARE_INTEGRATION_GUIDE.md

---

## 🎉 You're Ready!

Start with: `node Backend/test-arduino.js`

**Happy scanning!** 👆🔐
