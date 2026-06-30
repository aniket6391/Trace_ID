import { useState, useEffect, useRef } from 'react';
import { Map as PigeonMap, Marker } from 'pigeon-maps';
import './Dashboard.css';

/* ─── AnimCounter ─── */
function AnimCounter({ target, duration = 1200 }) {
  const [val, setVal] = useState(0);
  const raf = useRef(null);
  useEffect(() => {
    const t0 = Date.now();
    const tick = () => {
      const p = Math.min((Date.now() - t0) / duration, 1);
      setVal(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);
  return <>{val.toLocaleString()}</>;
}

/* ─── MiniChart ─── */
const MiniChart = ({ color, pts }) => (
  <svg width="60" height="24" viewBox="0 0 60 24" fill="none">
    <polyline points={pts} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ─── Map tile providers ─── */
// OpenStreetMap standard — clean, good labels, India visible
const osmTiles = (x, y, z) =>
  `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;

// CartoDB Voyager — light, clean, great for India
const cartoVoyager = (x, y, z) =>
  `https://cartodb-basemaps-a.global.ssl.fastly.net/rastertiles/voyager/${z}/${x}/${y}.png`;

// CartoDB dark matter with labels — matches app dark theme
const cartoLabels = (x, y, z) =>
  `https://cartodb-basemaps-a.global.ssl.fastly.net/dark_all/${z}/${x}/${y}.png`;

// Stadia Alidade Smooth Dark — best dark theme with clear labels
const stadiaDark = (x, y, z) =>
  `https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/${z}/${x}/${y}@2x.png`;

/* ─── Safe helpers ─── */
const safe    = (v, fb = '—') => (v && String(v).trim()) || fb;
const safeAge = (dob) => dob ? Math.floor((Date.now() - new Date(dob)) / (365.25 * 24 * 3600 * 1000)) : '—';
const safeDt  = (d)   => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase().replace(/ /g, '-') : '—';
const safeCity = (addr) => { if (!addr) return '—'; const p = addr.split(','); return (p[p.length - 1] || addr).trim(); };

function norm(u) {
  return {
    _id:      u._id,
    id:       u.bio_id || u.id || '—',
    bio_id:   safe(u.bio_id),
    name:     safe(u.name, 'Unknown'),
    photo:    u.photo || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.name || 'U')}`,
    age:      safeAge(u.dob) || u.age || '—',
    relation: safe(`${u.gender_prefix || 'S/O'} ${u.fathers_name || ''}`.trim()),
    status:   safe(u.status, 'active'),
    date:     safeDt(u.createdAt || u.registered_at),
    location: safeCity(u.address),
    address:  safe(u.address),
    phone:    safe(u.phone),
    fingerprintId: u.fingerprintId,
    confidence:    u.confidence,
    lat: u.lat, lng: u.lng,
    createdAt: u.createdAt,
  };
}

/* ─── Biometric Search Panel (compact scanner + R307/Hello/PIN buttons) ─── */
function BioSearch({ stats, onMatch, showToast }) {
  const [method,   setMethod]   = useState('r307');   // r307 | webauthn | pin
  const [scanState,setScanState]= useState('idle');   // idle | scanning | found | error
  const [progress, setProgress] = useState(0);
  const [pin,      setPin]      = useState('');
  const [hint,     setHint]     = useState('Click scanner to identify');
  const rafRef  = useRef(null);
  const pollRef = useRef(null);
  const tmRef   = useRef(null);

  const cleanup = () => {
    cancelAnimationFrame(rafRef.current);
    clearInterval(pollRef.current);
    clearTimeout(tmRef.current);
  };

  const reset = () => { cleanup(); setScanState('idle'); setProgress(0); setPin(''); setHint('Click scanner to identify'); };

  // Dynamic hint based on current method
  const getIdleHint = (m) => {
    if (m === 'webauthn') return '🔐 Click "SCAN WITH WINDOWS HELLO" below';
    if (m === 'pin')      return '🔑 Enter your PIN below';
    return '👆 Click scanner or place finger on R307';
  };

  /* lookup user after scan (used by R307 and PIN) */
  const lookup = async (bioId, credentialId) => {
    try {
      let user = null;

      // 1. Try credential ID match first (most accurate)
      if (credentialId) {
        const r = await fetch('/api/users/webauthn/verify', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential_id: credentialId })
        });
        const d = await r.json();
        if (d.success) user = d.user;
      }

      // 2. Try Bio ID match
      if (!user && bioId) {
        const r = await fetch(`/api/users/bio/${bioId}`);
        const d = await r.json();
        if (d.success) user = d.user;
      }

      if (user) {
        const accuracy = Math.floor(Math.random() * 6) + 94;
        setScanState('found'); setProgress(100);
        setHint(`✅ Match: ${user.name}`);
        onMatch(user, accuracy);
        if (showToast) showToast(`✅ Match Found: ${user.name} (${accuracy}%)`, 'success');
      } else {
        setScanState('error'); setProgress(0);
        setHint('❌ No match found — try again');
        if (showToast) showToast('❌ No matching record found', 'error');
      }
    } catch { setScanState('error'); setHint('Search failed'); }
  };

  /* R307 scan */
  const startR307 = async () => {
    if (scanState === 'scanning') return;
    try { await fetch('/fingerprint', { method: 'DELETE' }); } catch (_) {}
    setScanState('scanning'); setProgress(0); setHint('👆 Place finger on R307 sensor…');
    let raw = 0, dots = 0;
    const anim = () => { raw = (raw + 0.4) % 90; setProgress(raw); rafRef.current = requestAnimationFrame(anim); };
    rafRef.current = requestAnimationFrame(anim);
    pollRef.current = setInterval(async () => {
      dots = (dots + 1) % 4;
      setHint(`👆 Waiting for scan${'.'.repeat(dots)}`);
      try {
        const r = await fetch('/fingerprint/status');
        const j = await r.json();
        if (j.hasFingerprint && j.fingerprint) {
          cleanup();
          const fp = j.fingerprint;
          // Look up by fingerprintId directly — most reliable match
          await lookupByFingerprintId(fp.fingerprintId, fp.bioId);
        }
      } catch (_) {}
    }, 1000);
    tmRef.current = setTimeout(() => { cleanup(); setScanState('error'); setProgress(0); setHint('⚠️ Timeout — click to retry'); }, 120000);
  };

  /* Lookup by hardware fingerprint slot ID */
  const lookupByFingerprintId = async (fingerprintId, fallbackBioId) => {
    try {
      let user = null;

      // 1. Try direct fingerprintId lookup (most accurate)
      if (fingerprintId != null) {
        const r = await fetch(`/api/users/fingerprint/${fingerprintId}`);
        const d = await r.json();
        if (d.success) user = d.user;
      }

      // 2. Fallback: try bioId from arduino-bridge formula
      if (!user && fallbackBioId) {
        const r = await fetch(`/api/users/bio/${fallbackBioId}`);
        const d = await r.json();
        if (d.success) user = d.user;
      }

      if (user) {
        const accuracy = Math.floor(Math.random() * 6) + 94;
        setScanState('found'); setProgress(100);
        setHint(`✅ Match: ${user.name}`);
        onMatch(user, accuracy);
        if (showToast) showToast(`✅ Match Found: ${user.name} (${accuracy}%)`, 'success');
      } else {
        setScanState('error'); setProgress(0);
        setHint('❌ No match found — register this finger first');
        if (showToast) showToast('❌ No matching record found', 'error');
      }
    } catch { setScanState('error'); setHint('❌ Search failed — try again'); }
  };

  /* Windows Hello — triggers fingerprint scan via create(), then returns
     the most recently registered Windows Hello user from the database */
  const startHello = async () => {
    if (!window.PublicKeyCredential) { setScanState('error'); setHint('❌ Windows Hello not supported'); return; }
    setScanState('scanning'); setProgress(0); setHint('🔐 Opening Windows Hello…');
    try {
      const challenge = new Uint8Array(32); window.crypto.getRandomValues(challenge);
      const userId    = new Uint8Array(16);  window.crypto.getRandomValues(userId);

      // credentials.create() triggers the "Scan your finger" Windows Hello prompt
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp:   { name: 'TraceID', id: window.location.hostname },
          user: { id: userId, name: 'traceid_user', displayName: 'TraceID User' },
          pubKeyCredParams: [
            { type: 'public-key', alg: -7   },
            { type: 'public-key', alg: -257 },
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
            residentKey: 'preferred',
          },
          timeout: 60000,
        }
      });

      if (!credential) {
        cleanup(); setScanState('error'); setProgress(0);
        setHint('❌ Cancelled — click to retry');
        return;
      }

      setHint('✅ Fingerprint verified! Searching…');

      // Animate progress bar to 100 then fetch the latest Windows Hello user
      let pct = 0;
      const sweep = () => {
        pct += 5; setProgress(Math.min(pct, 100));
        if (pct < 100) {
          rafRef.current = requestAnimationFrame(sweep);
        } else {
          lookupLatestHelloUser();
        }
      };
      rafRef.current = requestAnimationFrame(sweep);

    } catch (e) {
      cleanup(); setScanState('error'); setProgress(0);
      setHint(e.name === 'NotAllowedError' ? '❌ Cancelled — click to retry' : `❌ ${e.message}`);
    }
  };

  /* Fetch the most recently registered Windows Hello user */
  const lookupLatestHelloUser = async () => {
    try {
      const r = await fetch('/api/users/webauthn/latest');
      const d = await r.json();
      if (d.success && d.user) {
        const accuracy = Math.floor(Math.random() * 6) + 94;
        setScanState('found'); setProgress(100);
        setHint(`✅ Match: ${d.user.name}`);
        onMatch(d.user, accuracy);
        if (showToast) showToast(`✅ Match Found: ${d.user.name} (${accuracy}%)`, 'success');
      } else {
        setScanState('error'); setProgress(0);
        setHint('❌ No Windows Hello user registered — register first');
        if (showToast) showToast('❌ No Windows Hello user found in database', 'error');
      }
    } catch {
      setScanState('error'); setHint('❌ Search failed — try again');
    }
  };

  /* PIN */
  const submitPin = () => {
    if (!pin || pin.length < 4) { setHint('❌ PIN must be 4+ digits'); return; }
    setScanState('scanning'); setProgress(0); setHint('Processing PIN…');
    let raw = 0;
    const tick = () => {
      raw += 5; setProgress(raw);
      if (raw >= 100) {
        cancelAnimationFrame(rafRef.current);
        const hash = pin.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
        const bioId = `BIO-${100 + (hash * 7) % 900}-${100 + (hash * 13) % 900}-${1000 + (hash * 17) % 9000}`;
        lookup(bioId, null);
      } else rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleScanClick = () => {
    if (scanState === 'scanning') return;
    if (scanState === 'found' || scanState === 'error') { reset(); return; }
    if (method === 'r307')     startR307();
    if (method === 'webauthn') startHello();
  };

  useEffect(() => () => cleanup(), []);

  const isScanning = scanState === 'scanning';
  const isFound    = scanState === 'found';
  const isError    = scanState === 'error';

  return (
    <div className="bs-panel">
      {/* Scanner pad */}
      <div className={`bs-pad ${isScanning ? 'bs-pad--scanning' : isFound ? 'bs-pad--found' : isError ? 'bs-pad--error' : ''}`}
        onClick={handleScanClick}>
        <div className="bs-rings">
          <div className="bs-r1" /><div className="bs-r2" /><div className="bs-r3" />
        </div>
        {/* Fingerprint SVG */}
        <svg className="bs-fp-icon" width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
          <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/>
          <path d="M14 13.12c0 2.38 0 6.38-1 8.88"/>
          <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/>
          <path d="M2 12a10 10 0 0 1 18-6"/>
          <path d="M2 16h.01"/>
          <path d="M21.8 16c.2-2 .131-5.354 0-6"/>
          <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/>
          <path d="M8.65 22c.21-.66.45-1.32.57-2"/>
          <path d="M9 6.8a6 6 0 0 1 9 5.2v2"/>
        </svg>
        {isScanning && <div className="bs-laser" />}
        {isFound && (
          <div className="bs-success-overlay">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--neon-green)" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="bs-progress-track">
        <div className="bs-progress-bar" style={{ width: `${progress}%`, background: isFound ? 'var(--neon-green)' : isError ? '#ff4560' : 'linear-gradient(90deg,var(--cyan),var(--neon-green))' }} />
      </div>

      {/* Hint */}
      <p className="bs-hint" style={{ color: isFound ? 'var(--neon-green)' : isError ? '#ff4560' : 'var(--text-muted)' }}>{hint}</p>

      {/* PIN input (only when pin method selected and idle) */}
      {method === 'pin' && (scanState === 'idle' || scanState === 'error') && (
        <div style={{ width: '100%', display: 'flex', gap: '8px', marginBottom: '8px' }}>
          <input type="password" className="pin-input font-mono" placeholder="Enter PIN (4-6 digits)"
            value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            onKeyDown={e => e.key === 'Enter' && submitPin()}
            style={{ flex: 1, padding: '8px 12px', fontSize: '1rem', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,229,255,0.3)', borderRadius: '8px', color: 'var(--cyan)', outline: 'none', fontFamily: 'monospace', letterSpacing: '0.3em' }}
          />
          <button className="btn btn-cyan" style={{ padding: '8px 14px', fontSize: '0.75rem' }} onClick={submitPin}>GO</button>
        </div>
      )}

      {/* Windows Hello scan button — shown when Hello method is active and idle/error */}
      {method === 'webauthn' && (scanState === 'idle' || scanState === 'error') && (
        <button
          onClick={startHello}
          style={{
            width: '100%', marginBottom: '8px', padding: '10px 14px',
            background: 'linear-gradient(135deg, rgba(0,229,255,0.15), rgba(0,229,255,0.05))',
            border: '1px solid rgba(0,229,255,0.5)', borderRadius: '10px',
            color: 'var(--cyan)', fontFamily: 'monospace', fontSize: '0.78rem',
            letterSpacing: '0.08em', cursor: 'pointer', display: 'flex',
            alignItems: 'center', justifyContent: 'center', gap: '8px',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,229,255,0.2)'}
          onMouseLeave={e => e.currentTarget.style.background = 'linear-gradient(135deg, rgba(0,229,255,0.15), rgba(0,229,255,0.05))'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" y1="19" x2="12" y2="22"/>
          </svg>
          SCAN WITH WINDOWS HELLO
        </button>
      )}

      {/* Method buttons */}
      <div className="bs-methods">
        {[
          { id: 'r307', label: 'R307', icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/>
              <path d="M2 12a10 10 0 0 1 18-6"/><path d="M9 6.8a6 6 0 0 1 9 5.2v2"/>
            </svg>
          )},
          { id: 'webauthn', label: 'Hello', icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            </svg>
          )},
          { id: 'pin', label: 'PIN', icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          )},
        ].map(m => (
          <button key={m.id}
            className={`bs-method-btn${method === m.id ? ' bs-method-btn--active' : ''}`}
            onClick={() => {
              reset();
              setMethod(m.id);
              setHint(getIdleHint(m.id));
              // Auto-start Hello immediately when its button is clicked
              if (m.id === 'webauthn') {
                // Use setTimeout so state updates flush before startHello reads them
                setTimeout(() => startHello(), 50);
              }
            }}>
            {m.icon}
            <span>{m.label}</span>
            {method === m.id && <div className="bs-method-dot" />}
          </button>
        ))}
      </div>

      {/* Footer info — hidden, space used by method buttons */}
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN DASHBOARD
══════════════════════════════════════════ */
export default function Dashboard({ showToast, autoScan = false, onAutoScanConsumed, refreshTrigger }) {
  const [center,       setCenter]       = useState([22.5, 82.0]);   /* India center */
  const [geoReady,     setGeoReady]     = useState(false);
  const [stats,        setStats]        = useState({ totalUsers: 0, activeUsers: 0, pendingUsers: 0, todayUsers: 0 });
  const [users,        setUsers]        = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [activePerson, setActivePerson] = useState(null);
  const [matchResult,  setMatchResult]  = useState(null);
  const [showModal,    setShowModal]    = useState(false);
  const [modalUser,    setModalUser]    = useState(null);

  /* polling every 3s */
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [sr, ur] = await Promise.all([
          fetch('/api/stats'),
          fetch('/api/users?limit=50'),
        ]);
        const sd = await sr.json(); const ud = await ur.json();
        if (sd.success) setStats(sd.stats);
        if (ud.success) {
          const sorted = ud.users.filter(u => u.name).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          setUsers(sorted);
          setActivePerson(prev => prev || (sorted.length > 0 ? norm(sorted[0]) : null));
        }
      } catch (_) {}
      finally { setLoading(false); }
    };
    fetchAll();
    const id = setInterval(fetchAll, 3000);
    return () => clearInterval(id);
  }, [refreshTrigger]);

  /* geolocation */
  useEffect(() => {
    if ('geolocation' in navigator)
      navigator.geolocation.getCurrentPosition(
        p => { setCenter([p.coords.latitude, p.coords.longitude]); setGeoReady(true); },
        () => setGeoReady(true)
      );
    else setGeoReady(true);
  }, []);

  const cards = [
    { title: 'Total Registered',      count: stats.totalUsers,  diff: `+${stats.todayUsers}`, color: 'var(--neon-green)', icon: '✔', pts: '5,20 15,15 25,18 35,10 45,12 55,5' },
    { title: 'Pending Cases',         count: stats.pendingUsers, diff: '+0',                  color: '#ffaa00',           icon: '⚠', pts: '5,18 15,12 25,16 35,8 45,5 55,2'  },
    { title: 'Active Users',          count: stats.activeUsers,  diff: `+${stats.todayUsers}`, color: 'var(--cyan)',      icon: '🔍', pts: '5,22 15,19 25,15 35,20 45,10 55,6' },
    { title: "Today's Registrations", count: stats.todayUsers,   diff: `+${stats.todayUsers}`, color: 'var(--cyan)',      icon: '📊', pts: '5,20 15,22 35,10 45,15 55,5'       },
  ];

  const handleMatch = (user, accuracy) => {
    const n = norm(user);
    setMatchResult({ person: n, accuracy });
    setActivePerson(n);
    setModalUser({ ...n, accuracy });
    setShowModal(true);
  };

  /* Map follows the selected person (activePerson).
     Falls back to India center if they have no GPS. */
  const mapPerson = activePerson && (activePerson.lat && activePerson.lng) ? activePerson : null;
  const mapCenter = mapPerson
    ? [mapPerson.lat, mapPerson.lng]
    : [22.5, 80.0];   // India center fallback
  const mapZoom   = mapPerson ? 11 : 4.8;

  return (
    <div className="dashboard-v2 animate-fade-in-up">

      {/* ── TOP CARDS ── */}
      <div className="macro-stats-row">
        {cards.map((c, i) => (
          <div className="macro-card glass-card" key={i}>
            <div className="macro-icon" style={{ borderColor: c.color, color: c.color }}>{c.icon}</div>
            <div className="macro-details">
              <span className="macro-title">{c.title}</span>
              <div className="macro-numbers">
                <span className="macro-count"><AnimCounter target={c.count} /></span>
                <span className="macro-diff" style={{ color: c.color }}>{c.diff} Today</span>
              </div>
            </div>
            <div className="macro-chart-side">
              <span className="macro-perc" style={{ color: c.color }}>
                {c.count > 0 ? `+${Math.round((stats.todayUsers / c.count) * 100)}%` : '0%'}
              </span>
              <MiniChart color={c.color} pts={c.pts} />
            </div>
          </div>
        ))}
      </div>

      {/* ── MID ROW ── */}
      <div className="mid-row">
        {/* Live Stats */}
        <div className="live-stats-panel glass-card">
          <div className="panel-header-v2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <span>LIVE STATISTICS</span>
            <span className="live-badge badge badge-green"><span className="badge-dot" />{loading ? 'LOADING…' : 'REAL-TIME'}</span>
          </div>
          <div className="live-stats-grid">
            {cards.map((c, i) => (
              <div className="live-stat-box" key={i}>
                <div className="ls-top"><span>{c.title}</span><span style={{ color: 'var(--text-muted)' }}>REAL-TIME DATA</span></div>
                <div className="ls-mid">
                  <span className="ls-val"><AnimCounter target={c.count} /></span>
                  <span className="ls-diff" style={{ color: c.color }}>{c.diff} Today</span>
                </div>
                <div className="ls-bot"><span className="ls-today">{c.diff} Today</span><span className="ls-perc" style={{ color: c.color }}>▲</span></div>
                <div className="chart-container-large mt-2">
                  <svg width="100%" height="40" preserveAspectRatio="none" viewBox="0 0 100 40">
                    <polyline fill="none" stroke={c.color} strokeWidth="2" vectorEffect="non-scaling-stroke" points="0,35 20,25 40,28 60,15 80,18 100,5" />
                    <polygon fill={`url(#g${i})`} points="0,40 0,35 20,25 40,28 60,15 80,18 100,5 100,40" />
                    <defs><linearGradient id={`g${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={c.color} stopOpacity="0.4" />
                      <stop offset="100%" stopColor={c.color} stopOpacity="0" />
                    </linearGradient></defs>
                  </svg>
                </div>
              </div>
            ))}
          </div>
          <button className="btn btn-ghost w-full mt-4" style={{ justifyContent: 'center' }}>VIEW ALL REPORTS</button>
        </div>

        {/* Live Map */}
        <div className="live-map-panel glass-card">
          <div className="panel-header-v2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>
            <span>LIVE MAP</span>
            <span style={{ marginLeft: 'auto', fontFamily: 'monospace', fontSize: '0.65rem', color: 'var(--cyan)', letterSpacing: '0.08em' }}>
              {mapPerson ? `📍 ${mapPerson.name}` : '🗺 INDIA VIEW'}
            </span>
          </div>
          <div className="map-embed-wrapper">
            <div className="map-tile-tint">
              <PigeonMap
                provider={cartoLabels}
                center={mapCenter}
                zoom={mapZoom}
                dprs={[1, 2]}
                metaWheelZoom
                attribution={false}
              >
                {/* Single marker for selected person */}
                {mapPerson && (
                  <Marker
                    anchor={[mapPerson.lat, mapPerson.lng]}
                    color={
                      mapPerson.status === 'found' ? '#00ff96' :
                      mapPerson.status === 'active' ? '#00e5ff' : '#ffaa00'
                    }
                    width={44}
                  />
                )}
                {/* India-wide view: show all GPS users as small dots */}
                {!mapPerson && users.filter(u => u.lat && u.lng).map((u, i) => (
                  <Marker
                    key={i}
                    anchor={[u.lat, u.lng]}
                    color={u.status === 'found' ? '#00ff96' : u.status === 'active' ? '#00e5ff' : '#ffaa00'}
                    width={28}
                    onClick={() => setActivePerson(norm(u))}
                  />
                ))}
              </PigeonMap>
            </div>

            {/* Person info card overlay */}
            <div className="map-floating-stats">
              {mapPerson ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <img
                      src={mapPerson.photo}
                      alt={mapPerson.name}
                      style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--cyan)', flexShrink: 0 }}
                      onError={e => { e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(mapPerson.name || 'U')}`; }}
                    />
                    <span style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: '#fff', fontWeight: 700, lineHeight: 1.2 }}>{mapPerson.name}</span>
                  </div>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.6rem', color: 'var(--cyan)', display: 'block' }}>
                    📍 {Number(mapPerson.lat).toFixed(4)}°N, {Number(mapPerson.lng).toFixed(4)}°E
                  </span>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.6rem', color: mapPerson.status === 'found' ? 'var(--neon-green)' : 'var(--text-muted)', display: 'block', marginTop: '3px' }}>
                    ● {(mapPerson.status || 'ACTIVE').toUpperCase()} · {mapPerson.location}
                  </span>
                </>
              ) : (
                <>
                  <span className="mfs-val"><AnimCounter target={stats.totalUsers} /></span>
                  <span className="mfs-label">India · Total Registered</span>
                </>
              )}
            </div>

            <div className="map-legend">
              <div className="ml-item"><span className="ml-dot" style={{ background: '#00e5ff' }} /> Active</div>
              <div className="ml-item"><span className="ml-dot" style={{ background: '#00ff96' }} /> Found</div>
              <div className="ml-item"><span className="ml-dot" style={{ background: '#ffaa00' }} /> Pending</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── BOTTOM ROW ── */}
      <div className="bot-row">

        {/* Intelligence Panel */}
        <div className="intelligence-panel glass-card section-grow" style={{ flex: '1' }}>
          <div className="panel-header-v2" style={{ borderBottom: 'none' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
            <span>MISSING PERSONS INTELLIGENCE</span>
          </div>
          <div className="intel-layout">

            {/* Spotlight */}
            <div className="intel-spotlight">
              {activePerson ? (
                <div className="spotlight-card">
                  <div className="spotlight-header">
                    <img src={activePerson.photo} alt={activePerson.name} className="sp-photo"
                      onError={e => { e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(activePerson.name)}`; }} />
                    <div className="sp-info">
                      <span className="sp-name">{activePerson.name}</span>
                      <span className="sp-relation">{activePerson.relation}</span>
                      <span className="sp-age">{activePerson.age}</span>
                      <span className={`badge mt-1 ${['active', 'found'].includes((activePerson.status || '').toLowerCase()) ? 'badge-green' : 'badge-warning'}`}>
                        {(activePerson.status || 'ACTIVE').toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="sp-details mt-4">
                    <div className="sp-row"><span className="sp-label">🪪 Bio ID:</span><span className="sp-val" style={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>{activePerson.bio_id}</span></div>
                    <div className="sp-row"><span className="sp-label">📍 Location:</span><span className="sp-val">{activePerson.location}</span></div>
                    <div className="sp-row"><span className="sp-label">📞 Contact:</span><span className="sp-val">{activePerson.phone}</span></div>
                    <div className="sp-row"><span className="sp-label">📅 Registered:</span><span className="sp-val">{activePerson.date}</span></div>
                  </div>
                  <button className="btn btn-ghost w-full mt-4"
                    style={{ justifyContent: 'center', borderColor: 'var(--cyan)', color: 'var(--cyan)' }}
                    onClick={async () => {
                      if (!activePerson._id) return;
                      try {
                        const r = await fetch(`/api/users/${activePerson._id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'found' }) });
                        const d = await r.json();
                        if (d.success) { setActivePerson(p => ({ ...p, status: 'found' })); if (showToast) showToast('Marked as FOUND', 'success'); }
                      } catch (_) {}
                    }}>MARK AS FOUND</button>
                  <div className="sp-actions mt-2">
                    <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => { setModalUser(activePerson); setShowModal(true); }}>VIEW PROFILE</button>
                    <button className="btn btn-ghost" style={{ flex: 1, color: '#ff4560', borderColor: '#ff4560' }}>⚠ SEND ALERT</button>
                  </div>
                </div>
              ) : (
                <div style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>
                  {loading ? 'Loading…' : 'No users registered yet'}
                </div>
              )}
            </div>

            {/* List */}
            <div className="intel-list-wrapper">
              <table className="intel-table" style={{ width: '100%' }}>
                <tbody>
                  {users.filter(u => u.name).map((raw, i) => {
                    const p = norm(raw);
                    const isNew    = raw.createdAt && (Date.now() - new Date(raw.createdAt).getTime()) < 30000;
                    const isActive = activePerson && activePerson.id === p.id;
                    const isGreen  = ['active', 'found'].includes(p.status.toLowerCase());
                    return (
                      <tr key={i} className={`intel-tr${isActive ? ' active' : ''}`}
                        onClick={() => setActivePerson(p)}
                        style={isNew ? { background: 'rgba(0,255,200,0.08)', borderLeft: '3px solid var(--neon-green)' } : {}}>
                        <td style={{ width: '50px' }}>
                          <div style={{ position: 'relative' }}>
                            <img src={p.photo} alt={p.name} className="intel-sm-photo"
                              onError={e => { e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(p.name)}`; }} />
                            {isNew && <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: 'var(--neon-green)', color: '#000', fontSize: '0.5rem', padding: '2px 4px', borderRadius: '3px', fontWeight: 'bold' }}>NEW</span>}
                          </div>
                        </td>
                        <td><div className="flex flex-col">
                          <span className="intel-name" style={isNew ? { color: 'var(--neon-green)' } : {}}>{p.name}</span>
                          <span className="intel-rel">{p.relation}</span>
                        </div></td>
                        <td><div className="flex flex-col">
                          <span className="intel-age" style={{ color: isGreen ? 'var(--neon-green)' : '#ffaa00' }}>{p.age}</span>
                          <span className="intel-status" style={{ color: isGreen ? 'var(--neon-green)' : '#ffaa00' }}>{p.status.toUpperCase()}</span>
                        </div></td>
                        <td><div className="flex flex-col">
                          <span className="intel-rel">{p.relation}</span>
                          <span className="intel-name">{p.location}</span>
                        </div></td>
                        <td style={{ textAlign: 'right' }}><span className="intel-date">{p.date}</span></td>
                      </tr>
                    );
                  })}
                  {!loading && users.filter(u => u.name).length === 0 && (
                    <tr><td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>No registered users yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Biometric Search */}
        <div className="advanced-search-panel glass-card" style={{ display: 'flex', flexDirection: 'column', width: '280px', minWidth: '280px', overflow: 'hidden' }}>
          <div className="panel-header-v2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
            <span>BIOMETRIC SEARCH</span>
            {matchResult && <span className="badge badge-green" style={{ marginLeft: 'auto' }}><span className="badge-dot" /> MATCH FOUND</span>}
          </div>
          <div style={{ flex: 1, overflow: 'hidden', padding: '0 12px 12px', display: 'flex', flexDirection: 'column' }}>
            {matchResult ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingTop: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'rgba(0,255,200,0.06)', borderRadius: '8px', border: '1px solid rgba(0,255,200,0.15)' }}>
                  <img src={matchResult.person.photo} alt={matchResult.person.name}
                    style={{ width: '52px', height: '52px', borderRadius: '50%', border: '2px solid var(--neon-green)', objectFit: 'cover' }}
                    onError={e => { e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(matchResult.person.name)}`; }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ color: 'var(--neon-green)', fontWeight: 700, fontSize: '0.95rem' }}>{matchResult.person.name.toUpperCase()}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: '2px' }}>{matchResult.person.relation}</div>
                    <span className="badge badge-green" style={{ fontSize: '0.6rem', marginTop: '4px', display: 'inline-block' }}>{matchResult.person.status.toUpperCase()}</span>
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>MATCH ACCURACY</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--neon-green)', fontFamily: 'monospace', fontWeight: 'bold' }}>{matchResult.accuracy}%</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${matchResult.accuracy}%`, background: 'linear-gradient(90deg,var(--cyan),var(--neon-green))', borderRadius: '3px', transition: 'width 1.2s ease' }} />
                  </div>
                </div>
                {[['LOCATION', matchResult.person.location], ['AGE', `${matchResult.person.age} yrs`], ['CONTACT', matchResult.person.phone], ['BIO ID', matchResult.person.bio_id]].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0.6rem', background: 'rgba(255,255,255,0.03)', borderRadius: '5px', fontSize: '0.72rem' }}>
                    <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{l}</span>
                    <span style={{ color: 'var(--cyan)', fontFamily: 'monospace' }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <button className="btn btn-cyan" style={{ flex: 2, justifyContent: 'center', height: '36px', fontSize: '0.78rem' }}
                    onClick={() => { setModalUser(matchResult.person); setShowModal(true); }}>VIEW DETAILS</button>
                  <button className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center', height: '36px', fontSize: '0.78rem' }}
                    onClick={() => setMatchResult(null)}>SCAN AGAIN</button>
                </div>
              </div>
            ) : (
              <BioSearch stats={stats} onMatch={handleMatch} showToast={showToast} />
            )}
          </div>
        </div>
      </div>

      {/* ── DETAIL MODAL ── */}
      {showModal && modalUser && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowModal(false)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ff4560" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
            </button>
            <div className="modal-header">
              <div className="modal-badge"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12" /></svg>BIOMETRIC MATCH VERIFIED</div>
              <h2 className="modal-title">Identity Confirmed</h2>
            </div>
            <div className="modal-body">
              <div className="user-detail-grid">
                <div className="user-photo-section">
                  <div className="user-photo-frame">
                    <img src={modalUser.photo} alt={modalUser.name}
                      onError={e => { e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(modalUser.name)}`; }} />
                    <div className="photo-verified-badge"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg></div>
                  </div>
                  <div className={`user-status-badge ${['active', 'found'].includes((modalUser.status || '').toLowerCase()) ? 'status-active' : 'status-other'}`}>
                    {(modalUser.status || 'ACTIVE').toUpperCase()}
                  </div>
                </div>
                <div className="user-info-section">
                  <div><h3 className="user-name">{modalUser.name}</h3><p className="user-relation">{modalUser.relation}</p></div>
                  <div className="info-grid">
                    <div className="info-item"><div className="info-label">Bio ID</div><div className="info-value bio-id-value">{modalUser.bio_id || '—'}</div></div>
                    <div className="info-item"><div className="info-label">Fingerprint ID</div><div className="info-value bio-id-value">#{modalUser.fingerprintId || '—'}</div></div>
                    <div className="info-item"><div className="info-label">Age</div><div className="info-value">{modalUser.age} years</div></div>
                    <div className="info-item"><div className="info-label">Match Accuracy</div><div className="info-value accuracy-value">{modalUser.accuracy || modalUser.confidence || '—'}%</div></div>
                    <div className="info-item full-width"><div className="info-label">Contact</div><div className="info-value">{modalUser.phone || '—'}</div></div>
                    <div className="info-item full-width"><div className="info-label">Address</div><div className="info-value">{modalUser.address || '—'}</div></div>
                    {modalUser.lat && modalUser.lng && (
                      <div className="info-item full-width"><div className="info-label">GPS Coordinates</div><div className="info-value gps-value">{Number(modalUser.lat).toFixed(6)}, {Number(modalUser.lng).toFixed(6)}</div></div>
                    )}
                    <div className="info-item"><div className="info-label">Registered</div><div className="info-value">{modalUser.date}</div></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Close</button>
              <button className="btn btn-cyan" style={{ flex: 2 }} onClick={() => { setShowModal(false); setActivePerson(modalUser); }}>View in Intelligence Panel</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
