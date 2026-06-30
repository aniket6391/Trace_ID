# ✅ Fixed: Port 5000 Already in Use

## Error You Saw:
```
Error: listen EADDRINUSE: address already in use 0.0.0.0:5000
```

## What This Means:
Another instance of the backend server is already running on port 5000.

## ✅ I Already Fixed It!

I stopped the old server (Process ID: 10512) for you.

## How to Start Server Now:

### Option 1: Use the Updated Batch File (Recommended)
```bash
Double-click: start-backend.bat
```

This will:
1. ✅ Automatically stop any old server on port 5000
2. ✅ Start fresh backend with Arduino bridge
3. ✅ Connect to Arduino on COM6

### Option 2: Manual Start
```bash
cd Backend
node server.js
```

## If You Get the Error Again:

### Quick Fix - Kill Port 5000:
```bash
Double-click: KILL_PORT_5000.bat
```

Or manually:
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill it (replace XXXX with the PID)
taskkill /F /PID XXXX
```

### PowerShell Method:
```powershell
# Find and kill process on port 5000
Get-NetTCPConnection -LocalPort 5000 | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }
```

## Common Causes:

1. **Forgot to close previous server**
   - Always press Ctrl+C in the terminal to stop properly
   - Or close the terminal window

2. **Multiple terminals running server**
   - Check all open terminals
   - Close any running `node server.js`

3. **Background process**
   - Server crashed but process still running
   - Use Task Manager to kill Node.js processes

## Check What's Using Port 5000:

```bash
netstat -ano | findstr :5000
```

Output example:
```
TCP    0.0.0.0:5000    0.0.0.0:0    LISTENING    10512
```

The last number (10512) is the Process ID (PID).

## Kill Specific Process:

```bash
taskkill /F /PID 10512
```

## Prevent This Issue:

### Always Stop Server Properly:
1. Press **Ctrl+C** in the terminal
2. Wait for "Server stopped" message
3. Then close terminal

### Use the Batch Files:
- `start-backend.bat` - Auto-kills old server
- `KILL_PORT_5000.bat` - Manual cleanup

### Check Before Starting:
```bash
# See if anything is on port 5000
netstat -ano | findstr :5000
```

If nothing shows up, port is free! ✅

## Alternative: Use Different Port

If you want to use a different port:

**Edit:** `Backend/server.js`

Find:
```javascript
app.listen(5000, '0.0.0.0', () => {
```

Change to:
```javascript
app.listen(5001, '0.0.0.0', () => {
```

Then update frontend API URL in:
- `Frontend/src/components/Register.jsx`
- `Frontend/src/components/Dashboard.jsx`

Change:
```javascript
const API = 'http://localhost:5000';
```

To:
```javascript
const API = 'http://localhost:5001';
```

## Summary:

✅ **Port 5000 is now free**
✅ **Updated start-backend.bat to auto-kill old servers**
✅ **Created KILL_PORT_5000.bat for manual cleanup**

Just run:
```bash
start-backend.bat
```

And your server will start without errors! 🚀

## Expected Output:

```
🔌 Attempting to connect to Arduino on COM6...
✅ Arduino connected on COM6
📨 Arduino: TraceID Fingerprint Enrollment
✅ MongoDB Connected
🚀 BioLink Server → http://localhost:5000
📱 Network (QR scans) → http://10.211.228.97:5000
✨ Ready!
```

If you see this, everything is working! ✅
