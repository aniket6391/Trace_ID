import { useState, useEffect, useRef } from 'react';
import FingerprintScanner from './FingerprintScanner';
import FamilyTree from './FamilyTree';
import { getRandomUser } from '../data/users';
import './Dashboard.css';
import { Map, MapControls } from "@/components/ui/map";

/* ─────────────────────────────────────────────
   Component Helpers from AnalyticsDashboard
───────────────────────────────────────────── */
function Sparkline({ data, color = '#00f5ff', height = 40, width = 120 }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  });
  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`sg-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function BarChart({ data }) {
  const W = 320; const H = 90;
  const pad = { t: 8, r: 8, b: 24, l: 24 };
  const cW = W - pad.l - pad.r;
  const cH = H - pad.t - pad.b;
  const maxV = Math.max(...data.map(d => d.value)) || 1;
  const barW = cW / data.length - 6;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ overflow: 'visible' }}>
      {data.map((d, i) => {
        const bH = (d.value / maxV) * cH;
        const x = pad.l + i * (cW / data.length) + 3;
        const y = pad.t + cH - bH;
        return (
          <g key={d.label}>
            <rect x={x} y={y} width={barW} height={bH} fill={d.color} rx="2" opacity="0.85" />
            <text x={x + barW / 2} y={H - 6} fill="rgba(232,249,255,0.4)" fontSize="7" textAnchor="middle" fontFamily="Share Tech Mono, monospace">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Ring({ pct, size = 56, stroke = 4, color }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={size} height={size}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg>
  );
}

function GaugePlaceholder() {
  return (
    <div className="gauge-placeholder">
      <div className="gauge-ring-outer">
        <div className="gauge-ring-inner">
          <div className="gauge-center-label font-display">
            <span className="gauge-value">--</span>
            <span className="gauge-sublabel font-mono">AWAITING DATA</span>
          </div>
        </div>
      </div>
      <div className="gauge-arc-overlay"><div className="gauge-tick" /></div>
    </div>
  );
}

function MapPlaceholder() {
  return (
    <div className="map-placeholder">
      <div className="map-grid-overlay" />
      <div className="map-center-label font-mono">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(0,245,255,0.3)" strokeWidth="1.5">
          <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
          <line x1="9" y1="3" x2="9" y2="18" /><line x1="15" y1="6" x2="15" y2="21" />
        </svg>
        <span>MAP API PLACEHOLDER</span>
      </div>
    </div>
  );
}

function ProgressBar({ pct, color }) {
  return (
    <div className="prog-track">
      <div className="prog-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

function AnimCounter({ target, duration = 1200 }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(target * ease));
      if (progress < 1) ref.current = requestAnimationFrame(tick);
    };
    ref.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(ref.current);
  }, [target, duration]);
  return <>{val.toLocaleString()}</>;
}


/* ─────────────────────────────────────────────
   Component Helpers from Dashboard
───────────────────────────────────────────── */
const CONSOLE_LINES = [
  '> BIOLINK IDENTIFICATION ENGINE v2.4.1',
  '> Initializing biometric database connection...',
  '> MongoDB cluster: CONNECTED [LATENCY: 4ms]',
  '> Encryption module: AES-256 LOADED',
  '> Pattern matching engine: READY',
  '> Awaiting biometric sample...',
];

function TypewriterConsole({ lines, onDone }) {
  const [visibleLines, setVisibleLines] = useState([]);
  const [currentLine, setCurrentLine] = useState(0);
  const [currentChar, setCurrentChar] = useState(0);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (currentLine >= lines.length) { onDone && onDone(); return; }
    if (currentChar < lines[currentLine].length) {
      timeoutRef.current = setTimeout(() => {
        setVisibleLines(prev => {
          const copy = [...prev];
          if (copy.length <= currentLine) copy.push('');
          copy[currentLine] = lines[currentLine].substring(0, currentChar + 1);
          return copy;
        });
        setCurrentChar(c => c + 1);
      }, 12);
    } else {
      timeoutRef.current = setTimeout(() => {
        setCurrentLine(l => l + 1);
        setCurrentChar(0);
      }, 80);
    }
    return () => clearTimeout(timeoutRef.current);
  }, [currentLine, currentChar, lines]);

  return (
    <div className="console-output">
      {visibleLines.map((line, i) => (
        <div key={i} className={`console-line ${i === visibleLines.length - 1 && currentLine < lines.length ? 'console-line--active' : ''}`}>
          <span className="console-prompt font-mono">{line}</span>
          {i === visibleLines.length - 1 && currentLine < lines.length && <span className="console-cursor" />}
        </div>
      ))}
    </div>
  );
}

function IdentityCard({ user }) {
  const age = user.age ?? Math.floor((Date.now() - new Date(user.dob)) / (365.25 * 24 * 3600 * 1000));

  return (
    <div className="identity-card glass-card animate-fade-in-up">
      <div className="identity-header">
        <div className="identity-header__left">
          <span className="badge badge-green"><span className="badge-dot" />IDENTITY CONFIRMED</span>
          <span className="identity-uid font-mono">UID: {user.id}</span>
        </div>
        <div className="identity-header__match">
          <span className="match-pct font-display">99.7%</span>
          <span className="match-label font-mono">MATCH</span>
        </div>
      </div>

      <div className="identity-main">
        <div className="identity-avatar" aria-hidden="true">
          <div className="avatar-ring" />
          <div className="avatar-ring avatar-ring--2" />
          <div className="avatar-initials font-display">
            {user.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
          </div>
        </div>
        <div className="identity-details">
          <h2 className="identity-name font-display">{user.name.toUpperCase()}</h2>
          <div className="identity-meta-grid">
            <div className="identity-field">
              <span className="identity-field__label font-mono">AGE</span>
              <span className="identity-field__val font-mono text-cyan">{age} yrs</span>
            </div>
            <div className="identity-field">
              <span className="identity-field__label font-mono">FATHER</span>
              <span className="identity-field__val font-mono">{user.fathers_name}</span>
            </div>
            <div className="identity-field">
              <span className="identity-field__label font-mono">DOB</span>
              <span className="identity-field__val font-mono">{user.dob ?? '—'}</span>
            </div>
            <div className="identity-field">
              <span className="identity-field__label font-mono">PHONE</span>
              <span className="identity-field__val font-mono">{user.phone}</span>
            </div>
            <div className="identity-field identity-field--wide">
              <span className="identity-field__label font-mono">ADDRESS</span>
              <span className="identity-field__val font-mono">{user.address}</span>
            </div>
            <div className="identity-field identity-field--wide">
              <span className="identity-field__label font-mono">BIO_TEMPLATE</span>
              <span className="identity-field__val font-mono" style={{ color: 'var(--neon-green-dim)', fontSize: '0.72rem', wordBreak: 'break-all' }}>
                {user.fingerprint_template}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


/* ═══════════════════════════════════════════
   MAIN UNIFIED DASHBOARD
═══════════════════════════════════════════ */
export default function Dashboard({ showToast, autoScan = false, onAutoScanConsumed }) {
  /* ── Interaction State ── */
  const [scanPhase, setScanPhase] = useState('idle'); // idle | boot | scanning | matching | result
  const [identifiedUser, setIdentifiedUser] = useState(null);
  const [consoleReady, setConsoleReady] = useState(false);
  const [matchingLines, setMatchingLines] = useState([]);
  const autoScanFired = useRef(false);
  const [statsKey, setStatsKey] = useState(0);

  // For the Fingerprint Match Risk ring animation
  const [matchRingPct, setMatchRingPct] = useState(0);

  useEffect(() => {
    let t;
    if (scanPhase === 'idle' || scanPhase === 'boot') setMatchRingPct(0);
    else if (scanPhase === 'scanning') {
      t = setInterval(() => setMatchRingPct(p => Math.min(45, p + 5)), 200);
    }
    else if (scanPhase === 'matching') {
      t = setInterval(() => setMatchRingPct(p => Math.min(88, p + 8)), 200);
    }
    else if (scanPhase === 'result') setMatchRingPct(99);
    return () => clearInterval(t);
  }, [scanPhase]);

  let matchRingColor = '#ffcc00';
  let matchStatusLabel = 'WAITING';
  if (scanPhase === 'scanning' || scanPhase === 'matching') { matchRingColor = '#00f5ff'; matchStatusLabel = 'ANALYZING...'; }
  if (scanPhase === 'result') { matchRingColor = '#39ff14'; matchStatusLabel = 'MATCHED'; }

  /* ── Static demo data ── */
  const stats = [
    { label: 'Active Threats',    value: 1475, icon: '👁', color: '#ff4560', spark: [40,55,30,70,65,80,50,90,60,75] },
    { label: 'Critical Alerts', value: 78,   icon: '⚠', color: '#ff6b35', spark: [20,35,25,50,48,60,40,70,55,65] },
    { label: 'Sys Vulnerabilities', value: 235,  icon: '🗂', color: '#00f5ff', spark: [60,55,70,65,80,75,90,85,95,88] },
  ];
  const barData = [
    { label: 'Critical', value: 82, color: '#ff2d55' },
    { label: 'High',     value: 65, color: '#ff6b35' },
    { label: 'Medium',   value: 50, color: '#ffcc00' },
    { label: 'Low',      value: 38, color: '#00f5ff' },
    { label: 'Info',     value: 22, color: '#39ff14' },
  ];
  const riskLevel = [
    { label: 'Critical', pct: 38, color: '#ff2d55' },
    { label: 'High',     pct: 51, color: '#ff6b35' },
    { label: 'Medium',   pct: 16, color: '#ffcc00' },
    { label: 'Low',      pct: 24, color: '#39ff14' },
  ];
  const contagiousAlerts = [
    { label: 'Critical', val: 138, color: '#a78bfa' },
    { label: 'High',     pct: '96%', color: '#00f5ff' },
    { label: 'Bonus',    pct: '68%', color: '#39ff14' },
  ];
  const systemHealth = [
    { label: 'Servers',   count: 198, pct: 98, color: '#39ff14' },
    { label: 'Endpoints', count: 120, pct: 94, color: '#00f5ff' },
    { label: 'Firewalls', count: 68,  pct: 99, color: '#a78bfa' },
  ];
  const sysHealthRings = [
    { label: 'CPU',     pct: 98, color: '#39ff14' },
    { label: 'RAM',     pct: 94, color: '#00f5ff' },
    { label: 'Storage', pct: 98, color: '#a78bfa' },
    { label: 'Net',     pct: 99, color: '#ffcc00' },
  ];
  const riskLevelRight = [
    { label: 'Binary Hare', pct: 98, color: '#ff2d55',  icon: '🔴' },
    { label: 'Medium',      pct: 96, color: '#ffcc00',  icon: '🟡' },
    { label: 'Low',         pct: 99, color: '#39ff14',  icon: '🟢' },
  ];

  /* ── Methods ── */
  useEffect(() => {
    if (autoScan && !autoScanFired.current) {
      autoScanFired.current = true;
      const t = setTimeout(() => { initBoot(); onAutoScanConsumed && onAutoScanConsumed(); }, 500);
      return () => clearTimeout(t);
    }
  }, [autoScan]);

  const handleScanCapture = (tmpl) => {
    if (!tmpl) return;
    setScanPhase('matching');
    const lines = [
      `> TEMPLATE RECEIVED: ${tmpl.substring(0, 30)}...`,
      '> Extracting minutiae points...',
      '> Running pattern correlation [████████████] 100%',
      '> Cross-referencing biometric database...',
      '> Family linkage resolver: ACTIVE',
      '> MATCH FOUND — Confidence: 99.7%',
    ];
    let i = 0;
    const stream = () => {
      if (i < lines.length) {
        setMatchingLines(prev => [...prev, lines[i]]);
        i++;
        setTimeout(stream, 380);
      } else {
        const user = getRandomUser();
        setIdentifiedUser(user);
        setScanPhase('result');
        showToast(`Identity resolved: ${user.name}`, 'success');
      }
    };
    setTimeout(stream, 300);
  };

  const reset = () => {
    setScanPhase('idle');
    setIdentifiedUser(null);
    setConsoleReady(false);
    setMatchingLines([]);
    setStatsKey(k => k + 1);
  };

  const initBoot = () => {
    setScanPhase('boot');
    setConsoleReady(false);
    setMatchingLines([]);
  };

  /* ── Live clock ── */
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="adash-root" style={{ minHeight: 'auto', paddingBottom: 40 }}>
      {/* Remove nested navbar, use App's Navbar */}

      <div className="adash-body">
        {/* ── LEFT: Gauge + Main Scanner Area + Bar Chart + Map ── */}
        <div className="adash-col-left">

          {/* Row 1: Gauge + Fingerprint Scanner Block */}
          <div className="adash-row-top" style={{ minHeight: scanPhase === 'result' ? 'auto' : '360px' }}>
            
            {/* Left Box: Gauge placeholder */}
            <div className="adash-card adash-card--gauge" style={{ maxHeight: 240 }}>
              <div className="adash-card-header">
                <span className="adash-card-title font-mono">THREAT LEVEL</span>
                <span className="badge-live font-mono"><span className="blink-dot" />LIVE</span>
              </div>
              <GaugePlaceholder />
            </div>

            {/* Right Box (Main View): Scanner */}
            <div className="adash-card" style={{ flex: 1, padding: '24px 24px 10px', display: 'flex', flexDirection: 'column' }}>
              <div className="adash-card-header" style={{ marginBottom: 16, padding: 0, border: 'none' }}>
                <span className="adash-card-title font-mono">BIOMETRIC IDENTIFICATION</span>
              </div>
              
              <div className="identify-section" style={{ flex: 1 }}>
                
                {/* IDLE */}
                {scanPhase === 'idle' && (
                  <div className="identify-idle animate-fade-in-up" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
                    <div style={{ maxWidth: 400 }}>
                      <p className="identify-idle__sub" style={{ fontSize: '0.82rem', marginBottom: 20 }}>
                        Place your finger on the scanner to identify an enrolled individual and retrieve their family network.
                      </p>
                    </div>
                    <button className="btn btn-cyan btn-lg" onClick={initBoot} id="btn-init-scan">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                      </svg>
                      Initialize Scan
                    </button>
                  </div>
                )}

                {/* BOOT / SCANNING */}
                {(scanPhase === 'boot' || scanPhase === 'scanning') && (
                  <div className="identify-boot animate-fade-in">
                    <div className="boot-layout" style={{ gridTemplateColumns: '1fr', gap: 10 }}>
                      <div className="glass-card boot-console" style={{ minHeight: 140 }}>
                        <div className="boot-console__header">
                          <div className="boot-console__dots">
                            <span style={{ background: '#ff5f57' }} />
                            <span style={{ background: '#febc2e' }} />
                            <span style={{ background: '#28c840' }} />
                          </div>
                          <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>biolink-terminal</span>
                        </div>
                        <TypewriterConsole lines={CONSOLE_LINES} onDone={() => { setConsoleReady(true); setScanPhase('scanning'); }} />
                      </div>
                      
                      {consoleReady && (
                        <div className="glass-card boot-scanner animate-fade-in-up" style={{ padding: 12 }}>
                          <FingerprintScanner onCapture={handleScanCapture} mode="identify" autoStart={true} />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* MATCHING */}
                {scanPhase === 'matching' && (
                  <div className="identify-matching animate-fade-in">
                    <div className="glass-card matching-console">
                      <div className="boot-console__header">
                        <div className="boot-console__dots">
                          <span style={{ background: '#ff5f57' }} /><span style={{ background: '#febc2e' }} /><span style={{ background: '#28c840' }} />
                        </div>
                        <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>pattern-engine</span>
                      </div>
                      <div className="console-output">
                        {matchingLines.map((l, i) => (
                          <div key={i} className={`console-line ${i === matchingLines.length - 1 ? 'console-line--active' : ''}`}>
                            <span className={`console-prompt font-mono ${l.includes('MATCH FOUND') ? 'console-line--success' : ''}`}>{l}</span>
                            {i === matchingLines.length - 1 && <span className="console-cursor" />}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* RESULT */}
                {scanPhase === 'result' && identifiedUser && (
                  <div className="identify-result" style={{ gap: 16 }}>
                    <IdentityCard user={identifiedUser} />
                    <FamilyTree user={identifiedUser} />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                      <button className="btn btn-cyan btn-sm" onClick={reset}>Scan Next</button>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>

          {/* Row 2: 3 Stat Tiles */}
          <div className="adash-stats-row" key={statsKey}>
            {stats.map((s, i) => (
              <div key={s.label} className={`adash-card adash-stat-tile delay-${i + 1} animate-fade-in-up`}>
                <div className="adash-stat-top">
                  <div className="adash-stat-icon" style={{ background: `${s.color}20` }}><span>{s.icon}</span></div>
                  <Sparkline data={s.spark} color={s.color} height={32} width={80} />
                </div>
                <div className="adash-stat-value font-display" style={{ color: s.color }}><AnimCounter target={s.value} /></div>
                <div className="adash-stat-label font-mono">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Row 3: Threats bar chart + Map */}
          <div className="adash-row-bottom">
            <div className="adash-card adash-card--bars">
              <div className="adash-card-header">
                <span className="adash-card-title font-mono">THREATS BY TYPE</span>
                <span className="adash-tag font-mono">Recent Attacks ⟳</span>
              </div>
              <div className="bar-chart-wrap"><BarChart data={barData} /></div>
              <div className="bar-legend">
                {barData.map(d => (
                  <span key={d.label} className="bar-leg-item font-mono"><span style={{ background: d.color }} className="legend-dot" />{d.value}</span>
                ))}
              </div>
            </div>

            <div className="adash-card adash-card--map">
              <div className="adash-card-header">
                <span className="adash-card-title font-mono">GEO DISTRIBUTION</span>
              </div>
              <div className="map-wrapper" style={{ height: 260, width: '100%', position: 'relative' }}>
              <Map center={[2.3522, 48.8566]} zoom={11}>
                <MapControls
                  position="bottom-right"
                  showZoom
                  showCompass
                  showLocate
                  showFullscreen
                />
              </Map>
            </div>
              <div className="map-footer font-mono">
                <span><span className="legend-dot" style={{ background: '#ff4560' }} />198</span>
                <span><span className="legend-dot" style={{ background: '#39ff14' }} />96%</span>
                <span><span className="legend-dot" style={{ background: '#00f5ff' }} />96%</span>
                <span><span className="legend-dot" style={{ background: '#a78bfa' }} />132%</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="adash-col-right">

          {/* FINGERPRINT MATCH % panel */}
          <div className="adash-card adash-card--risk-top">
            <div className="adash-card-header">
              <span className="adash-card-title font-mono" style={{ color: matchRingColor }}>FINGERPRINT MATCH %</span>
            </div>
            <div className="risk-main">
              <div className="risk-bars">
                {riskLevel.map((r, i) => (
                  <div key={r.label} className="risk-bar-row">
                    <div className="risk-bar-labels">
                      <span className="font-mono" style={{ color: r.color, fontSize: '0.68rem' }}>{r.label}</span>
                      <span className="font-mono" style={{ color: 'rgba(232,249,255,0.5)', fontSize: '0.65rem' }}>{r.pct}%</span>
                    </div>
                    <ProgressBar pct={r.pct} color={r.color} />
                  </div>
                ))}
              </div>
              <div className="risk-big-ring" style={{ transition: 'all 0.3s' }}>
                <div className="risk-ring-wrap">
                  <svg width="90" height="90" viewBox="0 0 90 90">
                    <circle cx="45" cy="45" r="38" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="7" />
                    <circle cx="45" cy="45" r="38" fill="none"
                      stroke={matchRingColor} strokeWidth="7"
                      strokeDasharray={`${(matchRingPct / 100) * 2 * Math.PI * 38} ${2 * Math.PI * 38}`}
                      strokeLinecap="round"
                      transform="rotate(-90 45 45)"
                      style={{ transition: 'stroke-dasharray 0.3s ease-out, stroke 0.3s' }}
                    />
                  </svg>
                  <div className="risk-ring-label font-display">
                    <span className="risk-ring-pct" style={{ color: matchRingColor }}>{matchRingPct}<span style={{ fontSize: '0.6rem' }}>%</span></span>
                    <span className="risk-ring-sub font-mono">MATCH</span>
                    <span className="risk-ring-status font-mono" style={{ color: matchRingColor }}>{matchStatusLabel}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="adash-card adash-card--contagious">
            <div className="adash-card-header"><span className="adash-card-title font-mono">CONTAGIOUS ALERTS</span></div>
            <div className="contagious-row">
              {contagiousAlerts.map(c => (
                <div key={c.label} className="contagious-item">
                  <div className="contagious-val font-display" style={{ color: c.color }}>{c.val ?? c.pct}</div>
                  <div className="font-mono" style={{ color: 'rgba(232,249,255,0.4)', fontSize: '0.62rem' }}>{c.label}</div>
                </div>
              ))}
            </div>
            <div className="contagious-prog-row">
              {contagiousAlerts.map(c => <ProgressBar key={c.label} pct={parseInt(c.pct ?? '100')} color={c.color} />)}
            </div>
          </div>

          <div className="adash-card adash-card--syshealth">
            <div className="adash-card-header"><span className="adash-card-title font-mono">SYSTEM HEALTH</span></div>
            <div className="syshealth-rows">
              {systemHealth.map(s => (
                <div key={s.label} className="syshealth-row">
                  <span className="syshealth-label font-mono">{s.label}</span>
                  <span className="syshealth-count font-mono">{s.count}</span>
                  <ProgressBar pct={s.pct} color={s.color} />
                  <span className="syshealth-pct font-mono" style={{ color: s.color }}>{s.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="adash-bottom-row">
            <div className="adash-card adash-card--rings">
              <div className="adash-card-header"><span className="adash-card-title font-mono">SYS HEALTH</span></div>
              <div className="rings-grid">
                {sysHealthRings.map(r => (
                  <div key={r.label} className="ring-item">
                    <div className="ring-wrap">
                      <Ring pct={r.pct} size={52} stroke={4} color={r.color} />
                      <span className="ring-pct font-mono" style={{ color: r.color }}>{r.pct}%</span>
                    </div>
                    <div className="font-mono ring-label">{r.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="adash-card adash-card--riskright">
              <div className="adash-card-header"><span className="adash-card-title font-mono">RISK LEVEL ⟳</span></div>
              {riskLevelRight.map(r => (
                <div key={r.label} className="risksub-row">
                  <span className="risksub-icon">{r.icon}</span>
                  <span className="font-mono risksub-label">{r.label}</span>
                  <span className="font-mono risksub-pct" style={{ color: r.color }}>{r.pct}%</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
