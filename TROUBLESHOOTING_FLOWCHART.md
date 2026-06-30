# 🔧 Troubleshooting Flowchart

## Quick Diagnostic Tool

### Step 1: Is Arduino Connected?

```
Run: node Backend/test-arduino.js

┌─────────────────────────────────┐
│ Does it show "Connected"?       │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   YES   │ → Go to Step 2
    └─────────┘
         │
    ┌────┴────┐
    │   NO    │ → See "Arduino Connection Issues"
    └─────────┘
```

### Step 2: Is Sensor Detected?

```
Check Arduino Serial Monitor

┌─────────────────────────────────┐
│ Does it show "Sensor found"?    │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   YES   │ → Go to Step 3
    └─────────┘
         │
    ┌────┴────┐
    │   NO    │ → See "Sensor Detection Issues"
    └─────────┘
```

### Step 3: Can You Enroll?

```
Try enrolling a fingerprint

┌─────────────────────────────────┐
│ Does enrollment complete?        │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   YES   │ → Go to Step 4
    └─────────┘
         │
    ┌────┴────┐
    │   NO    │ → See "Enrollment Issues"
    └─────────┘
```

### Step 4: Can You Verify?

```
Try verifying enrolled fingerprint

┌─────────────────────────────────┐
│ Does verification work?          │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   YES   │ → ✅ System Working!
    └─────────┘
         │
    ┌────┴────┐
    │   NO    │ → See "Verification Issues"
    └─────────┘
```

---

## Arduino Connection Issues

```
Problem: "Arduino not connected"

┌─────────────────────────────────┐
│ Is Arduino plugged in via USB?  │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   NO    │ → Plug in Arduino
    └─────────┘
         │
    ┌────┴────┐
    │   YES   │
    └────┬────┘
         │
┌────────┴────────────────────────┐
│ Is correct COM port configured? │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   NO    │ → Find port:
    └─────────┘   Windows: Device Manager
         │        Linux: ls /dev/tty*
    ┌────┴────┐   Mac: ls /dev/tty.*
    │   YES   │
    └────┬────┘
         │
┌────────┴────────────────────────┐
│ Is port in use by another app?  │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   YES   │ → Close:
    └─────────┘   • Arduino IDE Serial Monitor
         │        • Other serial terminals
    ┌────┴────┐   • Other Node.js processes
    │   NO    │
    └────┬────┘
         │
┌────────┴────────────────────────┐
│ Is USB cable a data cable?      │
│ (Not charge-only)                │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   NO    │ → Use data cable
    └─────────┘
         │
    ┌────┴────┐
    │   YES   │
    └────┬────┘
         │
┌────────┴────────────────────────┐
│ Linux/Mac: Port permissions?    │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │  ISSUE  │ → Run:
    └─────────┘   sudo chmod 666 /dev/ttyUSB0
         │        Or add to dialout group
    ┌────┴────┐
    │   OK    │
    └────┬────┘
         │
    ✅ Try connecting again
```

---

## Sensor Detection Issues

```
Problem: "Sensor not found"

┌─────────────────────────────────┐
│ Are all 4 wires connected?      │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   NO    │ → Connect:
    └─────────┘   Red → 5V
         │        Black → GND
    ┌────┴────┐   Green → Pin 2
    │   YES   │   White → Pin 3
    └────┬────┘
         │
┌────────┴────────────────────────┐
│ Is sensor LED on (blue/red)?    │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   NO    │ → Check power:
    └─────────┘   • Measure 5V at VCC
         │        • Check GND connection
    ┌────┴────┐   • Try external 5V supply
    │   YES   │
    └────┬────┘
         │
┌────────┴────────────────────────┐
│ Are TX/RX wires correct?         │
│ Green (TX) → Pin 2               │
│ White (RX) → Pin 3               │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   NO    │ → Swap wires
    └─────────┘
         │
    ┌────┴────┐
    │   YES   │
    └────┬────┘
         │
┌────────┴────────────────────────┐
│ Is baud rate correct (57600)?   │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   NO    │ → Check:
    └─────────┘   finger.begin(57600);
         │
    ┌────┴────┐
    │   YES   │
    └────┬────┘
         │
┌────────┴────────────────────────┐
│ Is Adafruit library installed?  │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   NO    │ → Install:
    └─────────┘   Sketch → Manage Libraries
         │        Search "Adafruit Fingerprint"
    ┌────┴────┐
    │   YES   │
    └────┬────┘
         │
┌────────┴────────────────────────┐
│ Try different R307 sensor        │
│ (sensor may be faulty)           │
└──────────────────────────────────┘
```

---

## Enrollment Issues

```
Problem: Enrollment fails

┌─────────────────────────────────┐
│ What error message?              │
└────────┬────────────────────────┘
         │
    ┌────┴────────────────────────┐
    │                             │
┌───┴───┐  ┌──────────┐  ┌───────┴────┐
│"Image │  │"Prints   │  │"Could not  │
│ too   │  │ did not  │  │ store"     │
│messy" │  │ match"   │  │            │
└───┬───┘  └────┬─────┘  └───────┬────┘
    │           │                 │
    ↓           ↓                 ↓

┌───────────┐ ┌──────────┐ ┌────────────┐
│Clean:     │ │Use same  │ │Check:      │
│• Sensor   │ │finger    │ │• ID 1-127  │
│• Finger   │ │twice     │ │• Memory    │
│           │ │          │ │  not full  │
│Press:     │ │Place:    │ │            │
│• Firmly   │ │• Same    │ │Clear DB:   │
│• Center   │ │  position│ │finger.     │
│           │ │• Same    │ │emptyDB()   │
│Dry:       │ │  pressure│ │            │
│• Wash &   │ │          │ │            │
│  dry hands│ │Wait for  │ │            │
│           │ │prompts   │ │            │
└───────────┘ └──────────┘ └────────────┘
```

---

## Verification Issues

```
Problem: Verification fails

┌─────────────────────────────────┐
│ What happens?                    │
└────────┬────────────────────────┘
         │
    ┌────┴────────────────────────┐
    │                             │
┌───┴───┐  ┌──────────┐  ┌───────┴────┐
│"No    │  │"No finger│  │"Communi-   │
│match  │  │detected" │  │cation      │
│found" │  │          │  │error"      │
└───┬───┘  └────┬─────┘  └───────┬────┘
    │           │                 │
    ↓           ↓                 ↓

┌───────────┐ ┌──────────┐ ┌────────────┐
│Check:     │ │Check:    │ │Check:      │
│• Finger   │ │• Finger  │ │• Wiring    │
│  enrolled?│ │  on      │ │• Baud rate │
│           │ │  sensor  │ │• Power     │
│• Using    │ │          │ │            │
│  correct  │ │• Press   │ │Restart:    │
│  finger?  │ │  firmly  │ │• Arduino   │
│           │ │          │ │• Backend   │
│• Sensor   │ │• Sensor  │ │            │
│  clean?   │ │  clean   │ │Re-upload:  │
│           │ │          │ │• Sketch    │
│Re-enroll  │ │• LED on  │ │            │
│if needed  │ │          │ │            │
└───────────┘ └──────────┘ └────────────┘
```

---

## Frontend Integration Issues

```
Problem: Frontend not working

┌─────────────────────────────────┐
│ Is backend running?              │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │   NO    │ → Run: npm start
    └─────────┘   in Backend folder
         │
    ┌────┴────┐
    │   YES   │
    └────┬────┘
         │
┌────────┴────────────────────────┐
│ Check browser console for errors│
└────────┬────────────────────────┘
         │
    ┌────┴────────────────────────┐
    │                             │
┌───┴───┐  ┌──────────┐  ┌───────┴────┐
│"Failed│  │"Arduino  │  │"Network    │
│ to    │  │ not      │  │ error"     │
│fetch" │  │connected"│  │            │
└───┬───┘  └────┬─────┘  └───────┬────┘
    │           │                 │
    ↓           ↓                 ↓

┌───────────┐ ┌──────────┐ ┌────────────┐
│Check:     │ │Check:    │ │Check:      │
│• Backend  │ │• Arduino │ │• CORS      │
│  URL      │ │  USB     │ │  enabled   │
│  correct  │ │  plugged │ │            │
│           │ │  in      │ │• Firewall  │
│• Port     │ │          │ │  not       │
│  5000     │ │• test-   │ │  blocking  │
│  open     │ │  arduino │ │            │
│           │ │  .js     │ │• Both on   │
│• MongoDB  │ │  passes  │ │  localhost │
│  running  │ │          │ │            │
└───────────┘ └──────────┘ └────────────┘
```

---

## System Health Check

Run this checklist:

```
┌─────────────────────────────────────────┐
│         System Health Checklist         │
├─────────────────────────────────────────┤
│                                         │
│ [ ] MongoDB running                     │
│     → mongosh (should connect)          │
│                                         │
│ [ ] Arduino connected                   │
│     → Device Manager shows COM port     │
│                                         │
│ [ ] Correct sketch uploaded             │
│     → Check Arduino IDE                 │
│                                         │
│ [ ] Sensor detected                     │
│     → Serial Monitor shows "Found"      │
│                                         │
│ [ ] Backend running                     │
│     → http://localhost:5000/api/health  │
│                                         │
│ [ ] Arduino bridge connected            │
│     → node test-arduino.js              │
│                                         │
│ [ ] Frontend running                    │
│     → http://localhost:5174             │
│                                         │
│ [ ] Can enroll fingerprint              │
│     → Test in Registration page         │
│                                         │
│ [ ] Can verify fingerprint              │
│     → Test in Dashboard                 │
│                                         │
│ [ ] Data saves to MongoDB               │
│     → Check database after registration │
│                                         │
└─────────────────────────────────────────┘
```

---

## Error Code Reference

| Error Message | Cause | Solution |
|---------------|-------|----------|
| `FINGERPRINT_NOFINGER` | No finger detected | Place finger on sensor |
| `FINGERPRINT_IMAGEFAIL` | Failed to capture | Clean sensor, retry |
| `FINGERPRINT_IMAGEMESS` | Image quality poor | Clean finger and sensor |
| `FINGERPRINT_FEATUREFAIL` | Can't extract features | Better finger placement |
| `FINGERPRINT_NOMATCH` | No match found | Enroll fingerprint first |
| `FINGERPRINT_NOTFOUND` | Not in database | Check enrollment |
| `FINGERPRINT_ENROLLMISMATCH` | Scans don't match | Use same finger twice |
| `FINGERPRINT_BADLOCATION` | Invalid ID | Use ID 1-127 |
| `FINGERPRINT_FLASHERR` | Storage error | Sensor memory issue |
| `FINGERPRINT_PACKETRECIEVEERR` | Communication error | Check wiring, baud rate |

---

## Quick Fixes

### Reset Everything

```bash
# 1. Stop all processes
Ctrl+C in all terminals

# 2. Disconnect Arduino
Unplug USB cable

# 3. Restart MongoDB
mongod --dbpath /path/to/data

# 4. Reconnect Arduino
Plug in USB cable

# 5. Re-upload sketch
Arduino IDE → Upload

# 6. Test connection
node Backend/test-arduino.js

# 7. Start backend
cd Backend && npm start

# 8. Start frontend
cd Frontend && npm run dev
```

### Clear Sensor Memory

```cpp
// Add to Arduino setup()
finger.emptyDatabase();
Serial.println("Database cleared!");
```

⚠️ **Warning:** This deletes ALL enrolled fingerprints!

### Check Serial Communication

```bash
# Windows
mode COM3

# Linux
stty -F /dev/ttyUSB0

# Mac
stty -f /dev/tty.usbserial
```

---

## Getting Help

If issues persist:

1. **Check logs:**
   - Backend console
   - Arduino Serial Monitor
   - Browser console

2. **Run diagnostics:**
   ```bash
   node Backend/test-arduino.js
   ```

3. **Verify hardware:**
   - Test sensor with Adafruit examples
   - Try different USB port/cable
   - Check voltage at sensor (5V)

4. **Read documentation:**
   - HARDWARE_INTEGRATION_GUIDE.md
   - Backend/arduino/README.md
   - HARDWARE_ARCHITECTURE.md

5. **Common solutions:**
   - Restart everything
   - Re-upload Arduino sketch
   - Reinstall dependencies
   - Check wiring again

---

**Still stuck?** Create an issue with:
- Error messages
- Console logs
- Hardware setup photos
- Steps to reproduce

---

**Document Version:** 1.0  
**Last Updated:** May 11, 2026
