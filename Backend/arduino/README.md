# Arduino Sketches for R307 Fingerprint Scanner

This folder contains Arduino sketches for the R307 fingerprint sensor integration.

## 📁 Files

### 1. `fingerprint_enroll.ino`
**Purpose:** Enroll new fingerprints into the R307 sensor  
**Use When:** During user registration  
**Upload This:** When you want to register new users

**Features:**
- Accepts fingerprint ID (1-127) via Serial
- Captures fingerprint twice for verification
- Stores template in sensor's internal memory
- Sends success/error messages to Node.js

### 2. `fingerprint_verify.ino`
**Purpose:** Continuously scan and identify fingerprints  
**Use When:** During user verification/identification  
**Upload This:** When you want to identify existing users

**Features:**
- Continuously scans for fingerprints
- Searches sensor's database (1-127)
- Returns fingerprint ID and confidence score
- Sends match results to Node.js

## 🔄 Which Sketch to Use?

### For Registration Flow:
1. Upload `fingerprint_enroll.ino`
2. User fills registration form
3. User scans fingerprint
4. Fingerprint stored with unique ID
5. Bio ID generated and saved to database

### For Verification Flow:
1. Upload `fingerprint_verify.ino`
2. User goes to Dashboard
3. User scans fingerprint
4. System identifies user
5. User details displayed

## 🚀 Quick Start

### Step 1: Install Library
```
Arduino IDE → Sketch → Include Library → Manage Libraries
Search: "Adafruit Fingerprint"
Install: Adafruit Fingerprint Sensor Library
```

### Step 2: Connect Hardware
```
R307 Red    → Arduino 5V
R307 Black  → Arduino GND
R307 Green  → Arduino Pin 2
R307 White  → Arduino Pin 3
```

### Step 3: Upload Sketch
```
1. Open .ino file in Arduino IDE
2. Select Board: Arduino Uno
3. Select Port: COM3 (or your port)
4. Click Upload
5. Wait for "Done uploading"
```

### Step 4: Test
```
1. Open Serial Monitor (Ctrl+Shift+M)
2. Set baud rate: 9600
3. Check for success messages
```

## 📊 Serial Communication Protocol

### Enrollment Mode

**Arduino → Node.js:**
```
READY                           // Ready for new enrollment
Enrolling ID #42                // Starting enrollment
Place finger on sensor...       // Waiting for finger
Image taken                     // First scan complete
Remove finger                   // Remove finger
Place same finger again         // Waiting for second scan
Image taken                     // Second scan complete
Prints matched!                 // Fingerprints match
Stored!                         // Saved to sensor
SUCCESS:42                      // Enrollment complete
```

**Node.js → Arduino:**
```
42\n                            // Send fingerprint ID
```

### Verification Mode

**Arduino → Node.js:**
```
Image taken                     // Finger detected
Image converted                 // Template created
Found a print match!            // Match found
Found ID #42 with confidence of 98  // Match details
MATCH:42:98                     // Structured data
```

## 🔧 Customization

### Change Baud Rate
```cpp
// In setup()
Serial.begin(9600);      // USB Serial (keep at 9600)
finger.begin(57600);     // Sensor Serial (default 57600)
```

### Change Security Level
```cpp
// In setup() - after finger.begin()
finger.setSecurityLevel(3);  // 1-5 (1=lenient, 5=strict)
```

### Change Pins
```cpp
// At top of file
SoftwareSerial mySerial(2, 3);  // (RX, TX)
// Change to your preferred pins
```

## 🐛 Troubleshooting

### "Sensor not found"
- Check wiring connections
- Verify 5V power supply
- Check TX/RX pins (Green→2, White→3)

### "Communication error"
- Check baud rate (57600)
- Verify TX/RX not swapped
- Check for loose connections

### "Image too messy"
- Clean sensor surface
- Clean finger
- Press firmly but gently
- Center finger on sensor

### "Fingerprints did not match"
- Use same finger both times
- Place finger consistently
- Ensure finger is dry
- Try again with better placement

## 📚 Resources

- **Adafruit Library:** https://github.com/adafruit/Adafruit-Fingerprint-Sensor-Library
- **R307 Datasheet:** Contact manufacturer
- **Arduino Reference:** https://www.arduino.cc/reference/en/

## 💡 Tips

1. **Clean Sensor Regularly:** Wipe with soft cloth
2. **Consistent Placement:** Same position, same pressure
3. **Dry Fingers:** Moisture affects accuracy
4. **Test After Upload:** Use Serial Monitor to verify
5. **Keep Track of IDs:** Document which ID belongs to which user

## 🔐 Security Notes

- Fingerprint templates are stored in R307's internal memory
- Templates cannot be reverse-engineered to recreate fingerprint
- Sensor memory is non-volatile (survives power loss)
- Maximum 127 fingerprints can be stored
- Use `finger.emptyDatabase()` to clear all templates (use with caution!)

## 📝 Example Usage

### Enroll Fingerprint
```
1. Upload fingerprint_enroll.ino
2. Open Serial Monitor
3. Type: 42 (fingerprint ID)
4. Press Enter
5. Follow prompts to scan finger twice
6. Wait for "Stored!" message
```

### Verify Fingerprint
```
1. Upload fingerprint_verify.ino
2. Open Serial Monitor
3. Place enrolled finger on sensor
4. Check for "Found ID #42" message
```

---

**Need Help?** Check the main HARDWARE_INTEGRATION_GUIDE.md for detailed setup instructions.
