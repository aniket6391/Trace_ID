# 🚀 How to Open BioLink Application

## ✅ Your Backend is Running!

The "Cannot GET /" message is **NORMAL** - it means the backend API server is working correctly.

## 🌐 Open the Correct URL:

### Frontend (User Interface):
```
http://localhost:5174
```

**This is where you register users and use the dashboard!**

### Backend (API Server):
```
http://localhost:5000
```

**This is just the API - you'll now see a helpful landing page.**

## Quick Access:

**Double-click this file:**
```
OPEN_APP.bat
```

Or manually open in browser:
```
http://localhost:5174
```

## What Each Port Does:

| Port | Purpose | What You See |
|------|---------|--------------|
| **5000** | Backend API | API landing page with status |
| **5174** | Frontend UI | Registration & Dashboard |

## System Architecture:

```
Frontend (Port 5174)
    ↓ API calls
Backend (Port 5000)
    ↓ Serial connection
Arduino (COM6)
    ↓ Wired connection
R307 Sensor
```

## Useful URLs:

### Main Application:
```
http://localhost:5174
```

### Admin Panel (View All Users):
```
http://localhost:5000/admin/users
```

### API Health Check:
```
http://localhost:5000/api/health
```

### Backend Landing Page:
```
http://localhost:5000
```

## Starting the System:

### Option 1: Start Everything
```bash
Double-click: START_EVERYTHING.bat
```

This opens:
1. MongoDB
2. Backend (port 5000)
3. Frontend (port 5174)
4. Browser with app

### Option 2: Manual Start

**Terminal 1 - Backend:**
```bash
cd Backend
node server.js
```

**Terminal 2 - Frontend:**
```bash
cd Frontend
npm run dev
```

Then open: `http://localhost:5174`

## If Frontend is Not Running:

```bash
cd Frontend
npm run dev
```

Should show:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5174/
➜  Network: http://10.211.228.97:5174/
```

## Summary:

✅ **Backend (API):** http://localhost:5000  
✅ **Frontend (App):** http://localhost:5174 ← **USE THIS ONE!**

**To use BioLink, always open:**
```
http://localhost:5174
```

🚀 Happy registering!
