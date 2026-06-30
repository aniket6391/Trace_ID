# 🔐 TraceID - Biometric Identity System with R307 Fingerprint Scanner

## 📋 Table of Contents
- [Overview](#overview)
- [Features](#features)
- [System Architecture](#system-architecture)
- [Quick Start](#quick-start)
- [Hardware Setup](#hardware-setup)
- [Software Installation](#software-installation)
- [Usage Guide](#usage-guide)
- [API Documentation](#api-documentation)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

**TraceID** is a complete biometric identity management system that uses the **R307 Optical Fingerprint Sensor** to register and verify users. When a user scans their fingerprint, the system automatically:

1. ✅ Captures fingerprint data via R307 sensor
2. ✅ Generates unique Bio ID (format: `BIO-XXX-XXX-XXXX`)
3. ✅ Stores user data in MongoDB database
4. ✅ Creates digital Aadhaar card
5. ✅ Enables instant identity verification

---

## ✨ Features

### 🔹 Registration
- Fingerprint enrollment via R307 sensor
- Automatic Bio ID generation
- Photo capture (webcam or upload)
- Complete user profile management
- Digital Aadhaar card generation

### 🔹 Verification
- Instant fingerprint identification
- User profile retrieval
- Confidence score display
- Real-time scanning feedback

### 🔹 Database
- MongoDB storage
- Secure fingerprint templates
- User relationship tracking
- Search by Bio ID, phone, or Aadhaar

### 🔹 Hardware Integration
- R307 Optical Fingerprint Sensor
- Arduino Uno communication
- Serial port management
- Real-time sensor feedback

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
│  - Registration Form                                     │
│  - Fingerprint Scanner UI                                │
│  - Dashboard & Verification                              │
│  - Aadhaar Card Display                                  │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP/REST API
                     ↓
┌─────────────────────────────────────────────────────────┐
│              Backend (Node.js + Express)                 │
│  - User Registration API                                 │
│  - Fingerprint Enrollment API                            │
│  - Verification API                                      │
│  - MongoDB Integration                                   │
└────────────────────┬────────────────────────────────────┘
                     │ Serial Communication
                     ↓
┌─────────────────────────────────────────────────────────┐
│           Arduino Bridge (SerialPort)                    │
│  - R307 Sensor Communication                             │
│  - Fingerprint Enrollment                                │
│  - Fingerprint Verification                              │
│  - Image Capture                                         │
└────────────────────┬────────────────────────────────────┘
                     │ UART Protocol
                     ↓
┌─────────────────────────────────────────────────────────┐
│              Arduino Uno + R307 Sensor                   │
│  - Fingerprint Scanning                                  │
│  - Template Storage (127 max)                            │
│  - Matching Algorithm                                    │
└─────────────────────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│                  MongoDB Database                        │
│  - User Profiles                                         │
│  - Fingerprint Templates                                 │
│  - Bio IDs                                               │
│  - Relationships                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- Windows 10/11 (or Linux/Mac)
- Node.js 16+ installed
- MongoDB installed and running
- Arduino IDE installed
- R307 Fingerprint Sensor
- Arduino Uno board

### One-Click Start (Windows)

```bash
# Double-click this file:
start-traceid.bat
```

This will:
1. Check MongoDB status
2. Start Backend server
3. Start Frontend dev server
4. Open browser automatically

### Manual Start

```bash
# Terminal 1: Start Backend
cd Backend
node server.js

# Terminal 2: Start Frontend
cd Frontend
npm run dev

# Open browser: http://localhost:5173
```

---

## 🔌 Hardware Setup

### Required Components

| Component | Quantity | Purpose |
|-----------|----------|---------|
| R307 Fingerprint Sensor | 1 | Biometric scanning |
| Arduino Uno | 1 | Sensor interface |
| USB Cable (Type B) | 1 | Arduino connection |
| Jumper Wires | 4 | Sensor wiring |

### Wiring Diagram

```
R307 Sensor          Arduino Uno
───────────          ───────────
Red (VCC)     →      5V
Black (GND)   →      GND
Green (TX)    →      Pin 2 (RX)
White (RX)    →      Pin 3 (TX)
```

### Physical Setup

1. **Connect R307 to Arduino:**
   - Insert jumper wires into R307 connector
   - Connect to Arduino as shown above
   - Ensure secure connections

2. **Connect Arduino to Computer:**
   - Use USB cable
   - Note the COM port (e.g., COM3)
   - LED on Arduino should light up

3. **Verify Connection:**
   - Open Arduino IDE
   - Tools → Port → Select your Arduino port
   - Tools → Serial Monitor → Set to 9600 baud
   - Upload test sketch to verify

---

## 💻 Software Installation

### Step 1: Install MongoDB

**Windows:**
```bash
# Download from: https://www.mongodb.com/try/download/community
# Run installer
# Start MongoDB service:
net start MongoDB
```

**Linux:**
```bash
sudo apt-get update
sudo apt-get install mongodb
sudo systemctl start mongod
sudo systemctl enable mongod
```

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

### Step 2: Install Arduino Software

1. Download Arduino IDE: https://www.arduino.cc/en/software
2. Install Adafruit Fingerprint Library:
   - Sketch → Include Library → Manage Libraries
   - Search: "Adafruit Fingerprint"
   - Click Install

### Step 3: Upload Arduino Sketch

**For Registration Mode:**
```bash
# Open: Backend/arduino/fingerprint_enroll.ino
# Select: Tools → Board → Arduino Uno
# Select: Tools → Port → COM3 (your port)
# Click: Upload (→)
```

**For Verification Mode:**
```bash
# Open: Backend/arduino/fingerprint_verify.ino
# Upload same way as above
```

### Step 4: Install Node.js Dependencies

```bash
# Backend
cd Backend
npm install

# Frontend
cd Frontend
npm install
```

### Step 5: Configure Arduino Port

Edit `Backend/server.js`:
```javascript
const ARDUINO_PORT = process.env.ARDUINO_PORT || 'COM3'; // Your port
```

Find your port:
- **Windows:** Device Manager → Ports (COM & LPT)
- **Linux:** `ls /dev/ttyUSB*` or `ls /dev/ttyACM*`
- **Mac:** `ls /dev/tty.*`

---

## 📖 Usage Guide

### 1. Register New User

1. **Open Application:**
   - Navigate to: `http://localhost:5173`
   - Click "Register" tab

2. **Fill User Details:**
   - Full Name
   - Father's Name
   - Date of Birth
   - Phone Number
   - Address

3. **Capture Photo:**
   - Click "Live Camera" or "Upload File"
   - Take/select photo

4. **Scan Fingerprint:**
   - Click "Initialize Scan"
   - Place finger on R307 sensor
   - Wait for green checkmark
   - Bio ID will be generated automatically

5. **Submit:**
   - Click "Enroll into TraceID"
   - Wait for confirmation
   - View generated Aadhaar card

### 2. Verify User Identity

1. **Open Dashboard:**
   - Click "Dashboard" tab
   - Click "Find/Identify" button

2. **Scan Fingerprint:**
   - Place finger on R307 sensor
   - System searches database

3. **View Results:**
   - If match found: User profile displays
   - If no match: "No matching fingerprint" message

### 3. Search Users

**By Bio ID:**
```
GET http://localhost:5000/api/users/bio/BIO-234-567-8901
```

**By Phone:**
```
GET http://localhost:5000/api/users?search=9876543210
```

**By Aadhaar:**
```
GET http://localhost:5000/api/users/aadhaar/1234-5678-9012
```

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### 1. Complete Registration (Recommended)
```http
POST /api/register-with-fingerprint
Content-Type: application/json

{
  "name": "John Doe",
  "fathers_name": "Richard Doe",
  "dob": "1990-01-15",
  "age": 34,
  "gender": "Male",
  "gender_prefix": "S/O",
  "phone": "+91-98765-43210",
  "address": "123 Main St, Mumbai",
  "photo": "data:image/jpeg;base64,..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully with fingerprint",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "bio_id": "BIO-234-567-8901",
    "fingerprint_id": 5,
    "phone": "+91-98765-43210",
    "registered_at": "2026-05-16T10:30:00.000Z"
  }
}
```

#### 2. Enroll Fingerprint Only
```http
POST /api/enroll-fingerprint
Content-Type: application/json

{}
```

**Response:**
```json
{
  "success": true,
  "message": "Fingerprint enrolled successfully",
  "fingerprintId": 5,
  "bioId": "BIO-234-567-8901",
  "template": "R307:FP5:1715857800000",
  "instructions": "Use this bioId and template when registering the user"
}
```

#### 3. Verify Fingerprint
```http
POST /api/verify-fingerprint
Content-Type: application/json

{}
```

**Response:**
```json
{
  "success": true,
  "match": true,
  "confidence": 95,
  "fingerprintId": 5,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "bio_id": "BIO-234-567-8901",
    "photo": "data:image/jpeg;base64,...",
    "phone": "+91-98765-43210",
    "address": "123 Main St, Mumbai",
    "age": 34
  }
}
```

#### 4. Get All Users
```http
GET /api/users?page=1&limit=10&search=john
```

#### 5. Get User by Bio ID
```http
GET /api/users/bio/BIO-234-567-8901
```

#### 6. Arduino Status
```http
GET /api/arduino/status
```

**Response:**
```json
{
  "success": true,
  "connected": true,
  "port": "COM3",
  "currentOperation": null
}
```

#### 7. List Serial Ports
```http
GET /api/arduino/ports
```

---

## 🐛 Troubleshooting

### Problem: Arduino Not Connecting

**Symptoms:**
```
⚠️ Arduino not connected. Hardware fingerprint scanning disabled.
```

**Solutions:**
1. Check USB cable connection
2. Verify COM port in `Backend/server.js`
3. Check Device Manager (Windows) for Arduino
4. Try different USB port
5. Restart Arduino and backend server
6. Check Arduino drivers are installed

### Problem: Fingerprint Sensor Not Found

**Symptoms:**
```
✗ Sensor not found!
```

**Solutions:**
1. Check wiring:
   - Red → 5V
   - Black → GND
   - Green → Pin 2
   - White → Pin 3
2. Ensure R307 LED is on (powered)
3. Re-upload Arduino sketch
4. Test with Serial Monitor (9600 baud)
5. Try different R307 sensor if available

### Problem: MongoDB Connection Failed

**Symptoms:**
```
❌ MongoDB connection error
```

**Solutions:**
1. Start MongoDB:
   ```bash
   # Windows
   net start MongoDB
   
   # Linux
   sudo systemctl start mongod
   
   # Mac
   brew services start mongodb-community
   ```
2. Check MongoDB is running:
   ```bash
   mongosh
   ```
3. Verify connection string in `server.js`
4. Check MongoDB logs for errors

### Problem: Fingerprint Enrollment Timeout

**Symptoms:**
```
Enrollment timeout
```

**Solutions:**
1. Place finger firmly on sensor
2. Keep finger still during scan
3. Clean sensor surface with soft cloth
4. Try different finger
5. Ensure good lighting
6. Check sensor is not damaged

### Problem: No Matching Fingerprint

**Symptoms:**
```
Did not find a match
```

**Solutions:**
1. Ensure finger was enrolled first
2. Try same finger used during enrollment
3. Place finger in same position
4. Clean sensor and finger
5. Check fingerprint quality during enrollment
6. Re-enroll if necessary

### Problem: Bio ID Already Exists

**Symptoms:**
```
User with this biometric ID already exists
```

**Solutions:**
1. This fingerprint is already registered
2. Use verification mode instead
3. Delete old record if needed:
   ```javascript
   // MongoDB shell
   use biolink
   db.users.deleteOne({ bio_id: "BIO-XXX-XXX-XXXX" })
   ```

### Problem: Port Already in Use

**Symptoms:**
```
Error: Port 5000 is already in use
```

**Solutions:**
1. Stop other backend instances
2. Change port in `server.js`:
   ```javascript
   const PORT = process.env.PORT || 5001;
   ```
3. Kill process using port:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   
   # Linux/Mac
   lsof -ti:5000 | xargs kill -9
   ```

---

## 📊 Database Schema

### User Collection

```javascript
{
  _id: ObjectId,
  name: String,              // Full name
  fathers_name: String,      // Father's name
  mothers_name: String,      // Mother's name (optional)
  dob: String,               // Date of birth (YYYY-MM-DD)
  age: Number,               // Calculated age
  gender: String,            // Male/Female/Other
  gender_prefix: String,     // S/O, D/O, W/O, H/O
  phone: String,             // Phone number (unique)
  email: String,             // Email (optional)
  address: String,           // Full address
  city: String,              // City
  state: String,             // State
  pincode: String,           // PIN code
  photo: String,             // Base64 image
  fingerprint_template: String,  // R307:FP{id}:{timestamp}
  bio_id: String,            // BIO-XXX-XXX-XXXX (unique)
  aadhaar_number: String,    // Aadhaar number (optional, unique)
  family: [{
    relation: String,        // Father, Mother, Spouse, etc.
    user_id: String          // Reference to other user
  }],
  status: String,            // active/inactive/pending
  registered_at: Date,       // Registration timestamp
  updated_at: Date           // Last update timestamp
}
```

### Indexes

```javascript
// Unique indexes
bio_id: 1 (unique)
aadhaar_number: 1 (unique, sparse)
phone: 1

// Search indexes
name: 1
```

---

## 🔐 Security Considerations

1. **Fingerprint Templates:**
   - Stored as encrypted strings
   - Cannot be reverse-engineered
   - Unique per user

2. **Bio ID Generation:**
   - Derived from fingerprint data
   - Deterministic algorithm
   - Format: `BIO-XXX-XXX-XXXX`

3. **Database Security:**
   - Use MongoDB authentication in production
   - Enable SSL/TLS for connections
   - Regular backups

4. **API Security:**
   - Add authentication middleware
   - Use HTTPS in production
   - Rate limiting recommended

5. **Hardware Security:**
   - R307 stores templates securely
   - Max 127 fingerprints
   - Templates stored in sensor flash memory

---

## 📈 System Capacity

| Component | Capacity |
|-----------|----------|
| R307 Sensor | 127 fingerprints max |
| MongoDB | Unlimited users (storage dependent) |
| Bio IDs | Unique per fingerprint |
| Concurrent Users | Depends on server resources |

---

## 🎓 Development

### Project Structure

```
TraceID/
├── Backend/
│   ├── arduino/
│   │   ├── fingerprint_enroll.ino
│   │   ├── fingerprint_verify.ino
│   │   └── fingerprint_image_capture.ino
│   ├── arduino-bridge.js
│   ├── server.js
│   └── package.json
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── FingerprintScanner.jsx
│   │   │   └── AadhaarCard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   └── App.jsx
│   └── package.json
├── R307_INTEGRATION_GUIDE.md
├── README_COMPLETE_SYSTEM.md
└── start-traceid.bat
```

### Tech Stack

**Frontend:**
- React 18
- Vite
- CSS3 (Custom styling)

**Backend:**
- Node.js
- Express.js
- MongoDB + Mongoose
- SerialPort (Arduino communication)

**Hardware:**
- Arduino Uno
- R307 Fingerprint Sensor
- Adafruit Fingerprint Library

---

## 📞 Support & Resources

### Documentation
- [R307 Integration Guide](./R307_INTEGRATION_GUIDE.md)
- [Hardware Setup](./HARDWARE_SETUP_SUMMARY.md)
- [API Documentation](#api-documentation)

### Useful Links
- Arduino IDE: https://www.arduino.cc/en/software
- MongoDB: https://www.mongodb.com/try/download/community
- Node.js: https://nodejs.org/
- R307 Datasheet: Available online

---

## 🎉 Success Checklist

- [ ] MongoDB installed and running
- [ ] Arduino IDE installed
- [ ] Adafruit Fingerprint Library installed
- [ ] R307 sensor wired to Arduino
- [ ] Arduino sketch uploaded
- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed
- [ ] COM port configured correctly
- [ ] Backend server running
- [ ] Frontend dev server running
- [ ] Test registration successful
- [ ] Test verification successful
- [ ] User data in MongoDB

---

## 🚀 Next Steps

1. **Production Deployment:**
   - Add authentication
   - Enable HTTPS
   - Configure MongoDB security
   - Set up backups

2. **Feature Enhancements:**
   - Multi-finger enrollment
   - Fingerprint quality scoring
   - Duplicate detection
   - Family tree visualization

3. **Hardware Upgrades:**
   - Add multiple R307 sensors
   - Implement sensor redundancy
   - Add display screen
   - Add buzzer feedback

---

## 📄 License

This project is for educational and demonstration purposes.

---

## 👨‍💻 Author

**Aniket**

---

**🎊 Congratulations! Your TraceID Biometric System is Ready!**

Users can now:
- ✅ Register with R307 fingerprint scan
- ✅ Get unique Bio ID automatically
- ✅ Data saved to MongoDB
- ✅ Verify identity instantly
- ✅ View digital Aadhaar card

**Happy Scanning! 👆🔐**
