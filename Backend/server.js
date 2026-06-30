const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const os = require('os');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// ── Initialize Arduino Bridge ────────────────────────────────────────
const ArduinoBridge = require('./arduino-bridge');
const ARDUINO_PORT = process.env.ARDUINO_PORT || 'COM6';
let arduinoBridge = null;
let arduinoConnected = false;

// Try to connect to Arduino — retries every 5s if port is busy
let arduinoRetryTimer = null;

function attachArduinoListeners(bridge) {
  bridge.on('connected', () => {
    console.log(`✅ Arduino connected on ${ARDUINO_PORT}`);
    arduinoConnected = true;
    if (arduinoRetryTimer) { clearInterval(arduinoRetryTimer); arduinoRetryTimer = null; }
  });
  bridge.on('disconnected', () => {
    console.log('🔌 Arduino disconnected — will retry in 5s...');
    arduinoConnected = false;
    scheduleArduinoRetry();
  });
  bridge.on('error', (err) => {
    // Suppress noisy repeated errors — just retry silently
    arduinoConnected = false;
    scheduleArduinoRetry();
  });
  bridge.on('verification:match', (data) => {
    console.log(`🖐️  Fingerprint detected: ID ${data.fingerprintId}, Confidence ${data.confidence}`);
    global.lastFingerprint = {
      fingerprintId: data.fingerprintId,
      confidence: data.confidence,
      bioId: data.bioId,
      timestamp: Date.now()
    };
  });
  bridge.on('enrollment:success', (data) => {
    console.log(`✅ Enrollment success: ID ${data.fingerprintId} → ${data.bioId}`);
    global.lastFingerprint = {
      fingerprintId: data.fingerprintId,
      confidence: 100,
      bioId: data.bioId,
      timestamp: Date.now()
    };
  });
}

function scheduleArduinoRetry() {
  if (arduinoRetryTimer) return; // already scheduled
  arduinoRetryTimer = setInterval(() => initArduino(true), 5000);
}

async function initArduino(isRetry = false) {
  try {
    if (!isRetry) console.log(`🔌 Attempting to connect to Arduino on ${ARDUINO_PORT}...`);
    // Clean up old bridge if retrying
    if (arduinoBridge) {
      try { arduinoBridge.removeAllListeners(); arduinoBridge.disconnect(); } catch (_) {}
      arduinoBridge = null;
    }
    arduinoBridge = new ArduinoBridge(ARDUINO_PORT, 9600);
    attachArduinoListeners(arduinoBridge);
    await arduinoBridge.connect();
    // If connect() resolves without error, clear retry timer
    if (arduinoRetryTimer) { clearInterval(arduinoRetryTimer); arduinoRetryTimer = null; }
  } catch (error) {
    arduinoConnected = false;
    if (!isRetry) {
      console.warn(`⚠️  COM6 busy or not available — retrying every 5s automatically.`);
      console.warn(`   Close Arduino IDE Serial Monitor if open.`);
      scheduleArduinoRetry();
    }
  }
}

// Initialize Arduino connection
initArduino();

// ── Get local network IP so QR codes work on phones ───────────────────
function getLocalIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}
const LOCAL_IP = getLocalIP();

// ── Global fingerprint store ──────────────────────────────────────────
global.lastFingerprint = null;

// ── MongoDB ───────────────────────────────────────────────────────────
mongoose.connect('mongodb://127.0.0.1:27017/fingerprintDB')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// ── Schema ────────────────────────────────────────────────────────────
const UserSchema = new mongoose.Schema({
  name:           { type: String, required: true, trim: true },
  gender_prefix:  { type: String, default: 'S/O' },
  fathers_name:   { type: String, trim: true },
  dob:            { type: String },
  phone:          { type: String, trim: true },
  address:        { type: String },
  photo:          { type: String },
  bio_id:         { type: String },
  fingerprintId:  { type: Number },
  confidence:     { type: Number },
  status:         { type: String, default: 'active' },
  // Real-time location captured at registration
  lat:            { type: Number },
  lng:            { type: Number },
  // WebAuthn credential ID for Windows Hello identification
  webauthn_credential_id: { type: String },
  webauthn_transports:    { type: [String], default: ['internal'] },
  createdAt:      { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);

// ── Routes ────────────────────────────────────────────────────────────

// Root route - helpful landing page
app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BioLink Backend API</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', sans-serif; background: linear-gradient(135deg, #0a0f1e, #1a2332); color: #e0e8f0; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .container { max-width: 600px; background: linear-gradient(135deg, #0d1b2a, #112233); border: 1px solid rgba(0,229,255,0.3); border-radius: 16px; padding: 40px; box-shadow: 0 0 40px rgba(0,229,255,0.2); }
    h1 { color: #00e5ff; font-size: 2rem; margin-bottom: 10px; }
    .subtitle { color: #7a9ab0; font-size: 0.9rem; margin-bottom: 30px; }
    .status { display: flex; gap: 20px; margin-bottom: 30px; }
    .status-item { flex: 1; background: rgba(0,229,255,0.05); border: 1px solid rgba(0,229,255,0.2); border-radius: 8px; padding: 15px; }
    .status-label { font-size: 0.7rem; color: #7a9ab0; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px; }
    .status-value { font-size: 1.2rem; font-weight: 700; }
    .status-value.ok { color: #00ff96; }
    .status-value.error { color: #ff4560; }
    .btn { display: inline-block; background: linear-gradient(135deg, #00e5ff, #00b8d4); color: #000; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 700; margin-top: 20px; transition: opacity 0.2s; }
    .btn:hover { opacity: 0.9; }
    .endpoints { margin-top: 30px; }
    .endpoint { background: rgba(255,255,255,0.03); border-left: 3px solid #00e5ff; padding: 10px 15px; margin-bottom: 10px; font-family: monospace; font-size: 0.85rem; }
    .endpoint-method { color: #00ff96; font-weight: 700; margin-right: 10px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🔐 BioLink Backend API</h1>
    <p class="subtitle">Biometric Identity Management System</p>
    
    <div class="status">
      <div class="status-item">
        <div class="status-label">Database</div>
        <div class="status-value ${mongoose.connection.readyState === 1 ? 'ok' : 'error'}">
          ${mongoose.connection.readyState === 1 ? '✓ Connected' : '✗ Disconnected'}
        </div>
      </div>
      <div class="status-item">
        <div class="status-label">Arduino R307</div>
        <div class="status-value ${arduinoConnected ? 'ok' : 'error'}">
          ${arduinoConnected ? '✓ Connected' : '✗ Disconnected'}
        </div>
      </div>
    </div>
    
    <p style="color: #ffaa00; background: rgba(255,170,0,0.1); padding: 15px; border-radius: 8px; border-left: 3px solid #ffaa00; margin-bottom: 20px;">
      ⚠️ <strong>This is the API server.</strong><br>
      To use the application, open the frontend:
    </p>
    
    <a href="http://localhost:5173" class="btn">→ Open BioLink Application</a>
    
    <div class="endpoints">
      <h3 style="color: #00e5ff; margin-bottom: 15px; font-size: 1.1rem;">API Endpoints:</h3>
      <div class="endpoint"><span class="endpoint-method">GET</span> /api/health</div>
      <div class="endpoint"><span class="endpoint-method">GET</span> /api/stats</div>
      <div class="endpoint"><span class="endpoint-method">GET</span> /api/users</div>
      <div class="endpoint"><span class="endpoint-method">POST</span> /register</div>
      <div class="endpoint"><span class="endpoint-method">POST</span> /fingerprint</div>
      <div class="endpoint"><span class="endpoint-method">GET</span> /admin/users</div>
      <div class="endpoint"><span class="endpoint-method">GET</span> /card/:bioId</div>
    </div>
    
    <p style="margin-top: 30px; font-size: 0.8rem; color: #7a9ab0; text-align: center;">
      Backend running on port 5000 | Arduino: ${ARDUINO_PORT}
    </p>
  </div>
</body>
</html>`);
});

// Health + server IP (used by frontend to build QR URLs)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    arduino: arduinoConnected ? 'Connected' : 'Disconnected',
    arduinoPort: ARDUINO_PORT,
    serverIP: LOCAL_IP,
    cardBaseUrl: `http://${LOCAL_IP}:5000/card`,
    lastFingerprint: global.lastFingerprint
  });
});

// Arduino posts MATCH:id:confidence here
app.post('/fingerprint', (req, res) => {
  global.lastFingerprint = req.body;
  console.log('🖐️  Fingerprint received:', global.lastFingerprint);
  res.json({ success: true });
});

// Frontend polls this to know when a scan arrived
app.get('/fingerprint/status', (req, res) => {
  res.json({
    success: true,
    hasFingerprint: !!global.lastFingerprint,
    fingerprint: global.lastFingerprint
  });
});

// Clear stored fingerprint
app.delete('/fingerprint', (req, res) => {
  global.lastFingerprint = null;
  res.json({ success: true });
});

// Enroll a new fingerprint — Arduino must have the enroll sketch loaded
// POST /fingerprint/enroll  { "fingerprintId": 5 }
app.post('/fingerprint/enroll', async (req, res) => {
  if (!arduinoConnected || !arduinoBridge) {
    return res.status(503).json({ success: false, error: 'Arduino not connected' });
  }

  const fpId = parseInt(req.body.fingerprintId);
  if (!fpId || fpId < 1 || fpId > 127) {
    return res.status(400).json({ success: false, error: 'fingerprintId must be 1–127' });
  }

  try {
    console.log(`📤 Starting enrollment for FP slot #${fpId}...`);
    const result = await arduinoBridge.enrollFingerprint(fpId);
    // Store so the next /register call picks it up
    global.lastFingerprint = {
      fingerprintId: result.fingerprintId,
      confidence: 100,
      bioId: result.bioId,
      timestamp: Date.now()
    };
    console.log(`✅ Enrollment done: FP#${result.fingerprintId} → ${result.bioId}`);
    res.json({ success: true, fingerprintId: result.fingerprintId, bioId: result.bioId });
  } catch (err) {
    console.error('❌ Enrollment error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Generate a unique Bio ID if none provided
function generateBioId() {
  const g1 = Math.floor(Math.random() * 900) + 100;
  const g2 = Math.floor(Math.random() * 900) + 100;
  const g3 = Math.floor(Math.random() * 9000) + 1000;
  return `BIO-${g1}-${g2}-${g3}`;
}

// Register new user — called by "Enroll into TraceID" button
app.post('/register', async (req, res) => {
  try {
    console.log('📝 Registration request received:', {
      name: req.body.name,
      phone: req.body.phone,
      bio_id: req.body.bio_id,
      hasPhoto: !!req.body.photo,
    });

    const fp = global.lastFingerprint;

    // Always ensure a bio_id exists
    const bio_id = req.body.bio_id || generateBioId();

    // Validate required fields
    if (!req.body.name || !req.body.name.trim()) {
      return res.status(400).json({ success: false, error: 'Name is required' });
    }

    const user = await User.create({
      name:          req.body.name.trim(),
      gender_prefix: req.body.gender_prefix || req.body.relation || 'S/O',
      fathers_name:  req.body.fathers_name  || req.body.guardian  || '',
      dob:           req.body.dob           || null,
      phone:         req.body.phone         || '',
      address:       req.body.address       || '',
      photo:         req.body.photo         || null,
      bio_id,
      fingerprintId: fp?.fingerprintId ?? req.body.fingerprintId ?? null,
      confidence:    fp?.confidence    ?? req.body.confidence    ?? null,
      status:        'active',
      lat:           req.body.lat  ?? null,
      lng:           req.body.lng  ?? null,
      webauthn_credential_id: req.body.webauthn_credential_id || null,
      webauthn_transports:    req.body.webauthn_transports    || ['internal'],
    });

    // Clear fingerprint after successful registration
    global.lastFingerprint = null;

    console.log(`✅ Registered: ${user.name} | Bio ID: ${user.bio_id} | FP#${user.fingerprintId ?? 'none'}`);
    res.json({ success: true, user });
  } catch (error) {
    console.error('❌ Register error:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all users (newest first, with photo for map/list)
app.get('/users', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Stats for dashboard top cards
app.get('/api/stats', async (req, res) => {
  try {
    const total = await User.countDocuments();
    const active = await User.countDocuments({ status: 'active' });
    const today = await User.countDocuments({
      createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
    });
    res.json({
      success: true,
      stats: {
        totalUsers: total,
        activeUsers: active,
        pendingUsers: 0,
        todayUsers: today,
        inactiveUsers: total - active
      }
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Users list for dashboard (paginated, newest first)
app.get('/api/users', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const users = await User.find()
      .sort({ createdAt: -1 })
      .limit(limit);
    res.json({ success: true, users, totalUsers: users.length });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Public card page — scanned from QR code on Aadhaar card
app.get('/card/:bioId', async (req, res) => {
  try {
    const user = await User.findOne({ bio_id: req.params.bioId });
    if (!user) {
      return res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Not Found</title>
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <style>body{font-family:sans-serif;background:#0a0f1e;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;flex-direction:column;gap:12px}
        h2{color:#ff4560}p{color:#aaa;font-size:0.9rem}</style></head>
        <body><h2>❌ ID Not Found</h2><p>Bio ID: ${req.params.bioId}</p></body></html>`);
    }

    const age = user.dob
      ? Math.floor((Date.now() - new Date(user.dob)) / (365.25 * 24 * 3600 * 1000))
      : '—';

    const formatDOB = (d) => {
      if (!d) return '—';
      const [y, m, dd] = d.split('-');
      return `${dd}-${m}-${y}`;
    };

    const photoHtml = user.photo
      ? `<img src="${user.photo}" alt="photo" style="width:90px;height:100px;object-fit:cover;border-radius:6px;border:2px solid #00e5ff">`
      : `<div style="width:90px;height:100px;background:#1a2a3a;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#aaa;font-size:2rem">👤</div>`;

    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>TraceID — ${user.name}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',sans-serif;background:#0a0f1e;color:#e0e8f0;min-height:100vh;padding:20px}
    .card{max-width:420px;margin:0 auto;background:linear-gradient(135deg,#0d1b2a,#112233);border:1px solid rgba(0,229,255,0.2);border-radius:16px;overflow:hidden;box-shadow:0 0 40px rgba(0,229,255,0.1)}
    .header{background:linear-gradient(90deg,#0a1628,#0d2040);padding:16px 20px;display:flex;align-items:center;gap:12px;border-bottom:1px solid rgba(0,229,255,0.15)}
    .header-logo{font-size:1.4rem;font-weight:900;color:#00e5ff;letter-spacing:2px}
    .header-sub{font-size:0.7rem;color:#7a9ab0;letter-spacing:1px}
    .verified{margin-left:auto;background:rgba(0,255,150,0.1);border:1px solid #00ff96;color:#00ff96;padding:4px 10px;border-radius:20px;font-size:0.65rem;font-weight:700;letter-spacing:1px}
    .body{padding:20px}
    .profile-row{display:flex;gap:16px;align-items:flex-start;margin-bottom:20px}
    .info h2{font-size:1.15rem;font-weight:700;color:#fff;letter-spacing:0.5px;margin-bottom:6px}
    .bio-id{font-family:monospace;font-size:0.8rem;color:#00e5ff;background:rgba(0,229,255,0.08);padding:3px 8px;border-radius:4px;display:inline-block;margin-bottom:8px}
    .status{display:inline-block;padding:3px 10px;border-radius:12px;font-size:0.65rem;font-weight:700;letter-spacing:1px}
    .status-active{background:rgba(0,255,150,0.12);border:1px solid #00ff96;color:#00ff96}
    .status-found{background:rgba(0,255,150,0.12);border:1px solid #00ff96;color:#00ff96}
    .status-other{background:rgba(255,170,0,0.12);border:1px solid #ffaa00;color:#ffaa00}
    .fields{display:grid;gap:10px}
    .field{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:8px;padding:10px 14px}
    .field-label{font-size:0.62rem;color:#7a9ab0;letter-spacing:1px;text-transform:uppercase;margin-bottom:3px}
    .field-val{font-size:0.9rem;color:#e0e8f0;font-weight:500}
    .footer{padding:14px 20px;border-top:1px solid rgba(0,229,255,0.1);text-align:center;font-size:0.65rem;color:#4a6a80;letter-spacing:1px}
    .fp-badge{display:inline-flex;align-items:center;gap:6px;background:rgba(0,229,255,0.06);border:1px solid rgba(0,229,255,0.2);border-radius:8px;padding:6px 12px;margin-top:12px;font-size:0.72rem;color:#00e5ff}
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div>
        <div class="header-logo">TraceID</div>
        <div class="header-sub">BIOMETRIC ID SYSTEM</div>
      </div>
      <div class="verified">✓ VERIFIED</div>
    </div>
    <div class="body">
      <div class="profile-row">
        ${photoHtml}
        <div class="info">
          <h2>${user.name.toUpperCase()}</h2>
          <div class="bio-id">${user.bio_id || '—'}</div><br>
          <span class="status ${user.status === 'active' ? 'status-active' : user.status === 'found' ? 'status-found' : 'status-other'}">${(user.status || 'ACTIVE').toUpperCase()}</span>
        </div>
      </div>
      <div class="fields">
        <div class="field"><div class="field-label">Relation</div><div class="field-val">${user.gender_prefix || 'S/O'} ${user.fathers_name || '—'}</div></div>
        <div class="field"><div class="field-label">Date of Birth</div><div class="field-val">${formatDOB(user.dob)} &nbsp;·&nbsp; Age ${age}</div></div>
        <div class="field"><div class="field-label">Mobile</div><div class="field-val">${user.phone || '—'}</div></div>
        <div class="field"><div class="field-label">Address</div><div class="field-val">${user.address || '—'}</div></div>
        ${user.fingerprintId ? `<div class="fp-badge">🖐️ Fingerprint ID #${user.fingerprintId} &nbsp;·&nbsp; Confidence ${user.confidence || '—'}</div>` : ''}
        <div class="field"><div class="field-label">Enrolled On</div><div class="field-val">${new Date(user.createdAt).toLocaleDateString('en-IN', {day:'2-digit',month:'short',year:'numeric'})}</div></div>
      </div>
    </div>
    <div class="footer">GOVERNMENT OF INDIA &nbsp;·&nbsp; TRACEID BIOMETRIC SYSTEM &nbsp;·&nbsp; www.uidai.gov.in</div>
  </div>
</body>
</html>`);
  } catch (error) {
    res.status(500).send('Server error');
  }
});

// Lookup by bio_id (used by dashboard verify flow)
app.get('/api/users/bio/:bioId', async (req, res) => {
  try {
    const user = await User.findOne({ bio_id: req.params.bioId });
    if (!user) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Lookup by fingerprintId (used by R307 scan — matches by hardware slot ID)
app.get('/api/users/fingerprint/:fpId', async (req, res) => {
  try {
    const fpId = parseInt(req.params.fpId);
    if (isNaN(fpId)) return res.status(400).json({ success: false, message: 'Invalid fingerprint ID' });
    const user = await User.findOne({ fingerprintId: fpId });
    if (!user) return res.status(404).json({ success: false, message: `No user enrolled with fingerprint ID ${fpId}` });
    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Lookup by WebAuthn credential ID (for Windows Hello identification)
app.post('/api/users/webauthn/verify', async (req, res) => {
  try {
    const { credential_id } = req.body;
    if (!credential_id) {
      return res.status(400).json({ success: false, message: 'credential_id required' });
    }
    // Normalize base64: try exact match first, then URL-safe variants
    const normalize = (s) => s.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '');
    const normalized = normalize(credential_id);

    // Try exact match first
    let user = await User.findOne({ webauthn_credential_id: credential_id });

    // Try normalized match
    if (!user) {
      const allWithCred = await User.find({ webauthn_credential_id: { $exists: true, $ne: null } });
      user = allWithCred.find(u => normalize(u.webauthn_credential_id) === normalized) || null;
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'No user found with this credential' });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Get all stored WebAuthn credential IDs (for Windows Hello identification flow)
app.get('/api/users/webauthn/credentials', async (req, res) => {
  try {
    const users = await User.find(
      { webauthn_credential_id: { $exists: true, $ne: null } },
      { webauthn_credential_id: 1, webauthn_transports: 1, name: 1 }
    );
    res.json({
      success: true,
      credentials: users.map(u => ({
        id: u.webauthn_credential_id,
        transports: u.webauthn_transports || ['internal'],
      }))
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Get the most recently registered Windows Hello user (fallback for identification)
app.get('/api/users/webauthn/latest', async (req, res) => {
  try {
    const user = await User.findOne(
      { webauthn_credential_id: { $exists: true, $ne: null } },
    ).sort({ createdAt: -1 });
    if (!user) return res.status(404).json({ success: false, message: 'No Windows Hello users found' });
    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Update user status (MARK AS FOUND etc.)
app.patch('/api/users/:id/status', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!user) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ── Start ─────────────────────────────────────────────────────────────
const http = require('http');
const server = http.createServer(app);

const PORT = parseInt(process.env.PORT || '5000');

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`\n⚠️  Port ${PORT} is busy — killing old process and retrying in 1s...\n`);
    const { execSync } = require('child_process');
    try {
      // Find and kill the PID holding the port
      const result = execSync(`netstat -ano | findstr :${PORT}`, { encoding: 'utf8' });
      const lines = result.trim().split('\n');
      const pids = new Set();
      lines.forEach(line => {
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];
        if (pid && pid !== '0' && /^\d+$/.test(pid)) pids.add(pid);
      });
      pids.forEach(pid => {
        try { execSync(`taskkill /F /PID ${pid}`); console.log(`✅ Killed PID ${pid}`); }
        catch (_) {}
      });
    } catch (_) {}
    setTimeout(() => {
      server.listen(PORT, '0.0.0.0');
    }, 1000);
  } else {
    throw err;
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 BioLink Server → http://localhost:${PORT}`);
  console.log(`📱 Network (QR scans) → http://${LOCAL_IP}:${PORT}`);
  console.log('   POST /fingerprint       ← arduino.js');
  console.log('   GET  /fingerprint/status');
  console.log('   POST /register          ← enroll button');
  console.log('   GET  /users             ← all users');
  console.log('   GET  /api/stats         ← dashboard stats');
  console.log('   GET  /api/users         ← dashboard list');
  console.log('   GET  /api/users/bio/:id ← verify lookup');
  console.log('   POST /api/users/webauthn/verify ← Windows Hello verify');
  console.log('   GET  /card/:bioId       ← QR scan page');
  console.log('   GET  /admin/users       ← View all users (HTML)');
  console.log('   PATCH /api/users/:id/status');
  console.log('\n✨ Ready!\n');
});

// ── Admin Page: View All Users ────────────────────────────────────────
app.get('/admin/users', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    const count = await User.countDocuments();
    
    let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin - All Registered Users</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', sans-serif; background: #0a0f1e; color: #e0e8f0; padding: 20px; }
    .header { max-width: 1400px; margin: 0 auto 20px; }
    h1 { color: #00e5ff; font-size: 2rem; margin-bottom: 10px; }
    .stats { display: flex; gap: 15px; margin-bottom: 20px; }
    .stat-card { background: linear-gradient(135deg, #0d1b2a, #112233); border: 1px solid rgba(0,229,255,0.2); border-radius: 8px; padding: 15px 20px; }
    .stat-label { font-size: 0.75rem; color: #7a9ab0; text-transform: uppercase; letter-spacing: 1px; }
    .stat-value { font-size: 1.8rem; color: #00ff96; font-weight: 700; margin-top: 5px; }
    .container { max-width: 1400px; margin: 0 auto; background: linear-gradient(135deg, #0d1b2a, #112233); border: 1px solid rgba(0,229,255,0.2); border-radius: 12px; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    thead { background: rgba(0,229,255,0.1); }
    th { padding: 15px; text-align: left; font-size: 0.75rem; color: #00e5ff; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid rgba(0,229,255,0.2); }
    td { padding: 12px 15px; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 0.9rem; }
    tr:hover { background: rgba(0,229,255,0.05); }
    .photo { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid #00e5ff; }
    .bio-id { font-family: monospace; color: #00e5ff; font-size: 0.85rem; }
    .status { display: inline-block; padding: 3px 10px; border-radius: 12px; font-size: 0.7rem; font-weight: 700; }
    .status-active { background: rgba(0,255,150,0.15); color: #00ff96; border: 1px solid #00ff96; }
    .status-found { background: rgba(0,255,150,0.15); color: #00ff96; border: 1px solid #00ff96; }
    .status-other { background: rgba(255,170,0,0.15); color: #ffaa00; border: 1px solid #ffaa00; }
    .fp-id { color: #00ff96; font-family: monospace; }
    .no-data { color: #666; font-style: italic; }
    .refresh-btn { background: linear-gradient(135deg, #00e5ff, #00b8d4); color: #000; border: none; padding: 10px 20px; border-radius: 6px; font-weight: 700; cursor: pointer; margin-bottom: 15px; }
    .refresh-btn:hover { opacity: 0.9; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🔐 TraceID Admin - All Registered Users</h1>
    <div class="stats">
      <div class="stat-card">
        <div class="stat-label">Total Users</div>
        <div class="stat-value">${count}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Active</div>
        <div class="stat-value">${users.filter(u => u.status === 'active').length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">With Fingerprint</div>
        <div class="stat-value">${users.filter(u => u.fingerprintId).length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">With Windows Hello</div>
        <div class="stat-value">${users.filter(u => u.webauthn_credential_id).length}</div>
      </div>
    </div>
    <button class="refresh-btn" onclick="location.reload()">🔄 Refresh</button>
  </div>
  <div class="container">
    <table>
      <thead>
        <tr>
          <th>Photo</th>
          <th>Name</th>
          <th>Bio ID</th>
          <th>Father's Name</th>
          <th>DOB</th>
          <th>Phone</th>
          <th>FP ID</th>
          <th>Status</th>
          <th>Registered</th>
        </tr>
      </thead>
      <tbody>`;
    
    users.forEach(user => {
      const photoHtml = user.photo 
        ? `<img src="${user.photo}" class="photo" alt="${user.name}">`
        : `<div class="photo" style="background:#1a2a3a;display:flex;align-items:center;justify-content:center;color:#aaa;font-size:1.2rem;">👤</div>`;
      
      const statusClass = user.status === 'active' ? 'status-active' : user.status === 'found' ? 'status-found' : 'status-other';
      
      const date = new Date(user.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      
      html += `
        <tr>
          <td>${photoHtml}</td>
          <td><strong>${user.name}</strong><br><small style="color:#7a9ab0;">${user.gender_prefix || 'S/O'}</small></td>
          <td><span class="bio-id">${user.bio_id || '—'}</span></td>
          <td>${user.fathers_name || '<span class="no-data">—</span>'}</td>
          <td>${user.dob || '<span class="no-data">—</span>'}</td>
          <td>${user.phone || '<span class="no-data">—</span>'}</td>
          <td>${user.fingerprintId ? `<span class="fp-id">#${user.fingerprintId}</span>` : '<span class="no-data">—</span>'}</td>
          <td><span class="status ${statusClass}">${(user.status || 'active').toUpperCase()}</span></td>
          <td>${date}</td>
        </tr>`;
    });
    
    html += `
      </tbody>
    </table>
  </div>
</body>
</html>`;
    
    res.send(html);
  } catch (error) {
    res.status(500).send(`<h1>Error</h1><pre>${error.message}</pre>`);
  }
});
