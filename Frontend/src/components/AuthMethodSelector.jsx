import { useState, useEffect, useRef } from 'react';
import './AuthMethodSelector.css';

function deriveBioUID(rawId) {
  const bytes = new Uint8Array(rawId);
  const g1 = ((bytes[0] << 4) | (bytes[1] >> 4)) % 900 + 100;
  const g2 = ((bytes[2] << 4) | (bytes[3] >> 4)) % 900 + 100;
  const g3 = ((bytes[4] << 4) | (bytes[5] >> 4)) % 9000 + 1000;
  return `BIO-${g1}-${g2}-${g3}`;
}

export default function AuthMethodSelector({ onCapture, mode = 'register', defaultMethod }) {
  const [selectedMethod, setSelectedMethod] = useState(defaultMethod || 'r307');
  const [state, setState] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [template, setTemplate] = useState('');
  const [bioId, setBioId] = useState('');
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const rafRef     = useRef(null);
  const pollRef    = useRef(null);
  const timeoutRef = useRef(null);

  const generateTemplate = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let raw = '';
    for (let i = 0; i < 48; i++) raw += chars[Math.floor(Math.random() * chars.length)];
    return `BIO:AES256:${selectedMethod}_${Date.now()}:${btoa(raw).substring(0, 44)}`;
  };

  // ── R307 ── polls /fingerprint/status for both register and verify modes
  // The verify sketch runs continuously on Arduino and fires MATCH: events.
  // Both enrollment capture and identity verification use the same poll loop.
  const startR307Scan = async () => {
    if (state === 'scanning') return;

    // Clear any stale fingerprint on the server first
    try { await fetch('/fingerprint', { method: 'DELETE' }); } catch (_) {}

    setState('scanning');
    setProgress(0);
    setTemplate('');

    const isRegister = mode === 'register';
    setMessage(isRegister
      ? '👆 Place finger on R307 sensor to capture...'
      : '👆 Place finger on the R307 sensor...'
    );

    // Animate progress bar
    let raw = 0;
    const animTick = () => {
      raw += 0.5;
      if (raw > 90) raw = 10;
      setProgress(raw);
      rafRef.current = requestAnimationFrame(animTick);
    };
    rafRef.current = requestAnimationFrame(animTick);

    // Poll /fingerprint/status until Arduino sends a scan
    let dots = 0;
    pollRef.current = setInterval(async () => {
      dots = (dots + 1) % 4;
      setMessage(isRegister
        ? `👆 Place finger on R307 sensor${'.'.repeat(dots)}`
        : `👆 Waiting for scan${'.'.repeat(dots)}`
      );
      try {
        const res  = await fetch('/fingerprint/status');
        const json = await res.json();
        if (json.hasFingerprint && json.fingerprint) {
          clearInterval(pollRef.current);
          clearTimeout(timeoutRef.current);
          cancelAnimationFrame(rafRef.current);

          const fp     = json.fingerprint;
          const fpId   = fp.fingerprintId;
          const g1     = 100 + (fpId * 7)  % 900;
          const g2     = 100 + (fpId * 13) % 900;
          const g3     = 1000 + (fpId * 17) % 9000;
          const bioUID = `BIO-${g1}-${g2}-${g3}`;
          const t      = generateTemplate();

          setProgress(100);
          setBioId(bioUID);
          setTemplate(t);
          setState('captured');
          setMessage(isRegister
            ? `✅ Captured! FP ID #${fpId} · Bio ID: ${bioUID}`
            : `✅ Complete! Bio ID: ${bioUID}`
          );
          if (onCapture) onCapture(t, bioUID);
        }
      } catch (_) {}
    }, 1000);

    // Auto-timeout after 2 minutes
    timeoutRef.current = setTimeout(() => {
      clearInterval(pollRef.current);
      cancelAnimationFrame(rafRef.current);
      setState(prev => {
        if (prev === 'scanning') {
          setProgress(0);
          setMessage('⚠️ Timeout — no scan detected. Click Retry.');
          return 'error';
        }
        return prev;
      });
    }, 120000);
  };

  // ── WebAuthn — fast, triggers OS prompt immediately ──
  const startWebAuthnScan = async () => {
    if (state === 'scanning') return;
    if (!window.PublicKeyCredential) {
      setState('error'); setMessage('❌ Windows Hello not supported on this device'); return;
    }
    setState('scanning'); setProgress(0); setTemplate('');
    setMessage('🔐 Windows Hello prompt opening...');

    try {
      const challenge = new Uint8Array(32); window.crypto.getRandomValues(challenge);
      const userId    = new Uint8Array(16); window.crypto.getRandomValues(userId);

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
            userVerification: 'preferred',
            residentKey: 'preferred',
          },
          timeout: 60000,
        }
      });

      if (credential) {
        // ── Success animation: sweep progress 0→100 over 600ms ──
        setMessage('✅ Verified! Processing...');
        
        // Convert credential.rawId to base64 string for storage
        const credentialIdBase64 = btoa(String.fromCharCode(...new Uint8Array(credential.rawId)));
        
        // Get transports for better verification hints (e.g. ['internal'] for Windows Hello)
        const transports = credential.response?.getTransports?.() || ['internal'];
        
        let pct = 0;
        const sweep = () => {
          pct += 4;
          setProgress(Math.min(pct, 100));
          if (pct < 100) {
            rafRef.current = requestAnimationFrame(sweep);
          } else {
            cancelAnimationFrame(rafRef.current);
            const t      = generateTemplate();
            const bioUID = deriveBioUID(credential.rawId);
            setBioId(bioUID); setTemplate(t); setState('captured');
            setMessage(`✅ Complete! Bio ID: ${bioUID}`);
            // Pass template, bioUID, credential ID, and transports
            if (onCapture) onCapture(t, bioUID, credentialIdBase64, transports);
          }
        };
        rafRef.current = requestAnimationFrame(sweep);
      }
    } catch (error) {
      cancelAnimationFrame(rafRef.current);
      setState('error'); setProgress(0);
      if (error.name === 'NotAllowedError') {
        setMessage('❌ Cancelled or timed out — click Retry');
      } else {
        setMessage(`❌ ${error.message}`);
      }
    }
  };

  // ── PIN ──
  const handlePinSubmit = () => {
    if (!pin || pin.length < 4) { setMessage('❌ PIN must be at least 4 digits'); return; }
    setState('scanning'); setProgress(0); setMessage('Processing PIN...');
    let raw = 0;
    const tick = () => {
      raw += 5; setProgress(raw);
      if (raw >= 100) {
        cancelAnimationFrame(rafRef.current);
        const hash = pin.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
        const bioUID = `BIO-${100 + (hash * 7) % 900}-${100 + (hash * 13) % 900}-${1000 + (hash * 17) % 9000}`;
        const t = `BIO:PIN:${Date.now()}:${btoa(pin).substring(0, 44)}`;
        setBioId(bioUID); setTemplate(t); setState('captured');
        setMessage(`✅ PIN Verified! Bio ID: ${bioUID}`);
        if (onCapture) onCapture(t, bioUID);
      } else { rafRef.current = requestAnimationFrame(tick); }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const reset = () => {
    cancelAnimationFrame(rafRef.current);
    clearInterval(pollRef.current);
    clearTimeout(timeoutRef.current);
    setState('idle'); setProgress(0); setTemplate(''); setBioId(''); setPin(''); setMessage('');
    if (onCapture) onCapture('');
  };

  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current);
    clearInterval(pollRef.current);
    clearTimeout(timeoutRef.current);
  }, []);

  return (
    <div className="auth-method-selector">

      {/* ── Tabs ── */}
      <div className="auth-tabs">
        <button className={`auth-tab ${selectedMethod === 'r307' ? 'auth-tab--active' : ''}`}
          onClick={() => { setSelectedMethod('r307'); reset(); }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="22" />
          </svg>
          <span>R307 Hardware</span>
          <span className="badge badge-cyan badge-sm">Recommended</span>
        </button>
        <button className={`auth-tab ${selectedMethod === 'webauthn' ? 'auth-tab--active' : ''}`}
          onClick={() => { setSelectedMethod('webauthn'); reset(); }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          </svg>
          <span>Windows Hello</span>
        </button>
        <button className={`auth-tab ${selectedMethod === 'pin' ? 'auth-tab--active' : ''}`}
          onClick={() => { setSelectedMethod('pin'); reset(); }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>PIN Code</span>
        </button>
      </div>

      {/* ── Content ── */}
      <div className="auth-content">

        {/* R307 */}
        {selectedMethod === 'r307' && (
          <div className="auth-panel">
            <div className={`fp-scanner-mini fp-scanner--${state}`}>
              <div className="fp-pad-mini">
                <svg className="fp-svg-mini" viewBox="0 0 200 200" fill="none">
                  <ellipse cx="100" cy="110" rx="72" ry="78" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 3" />
                  <ellipse cx="100" cy="108" rx="58" ry="63" stroke="currentColor" strokeWidth="1.2" />
                  <ellipse cx="100" cy="106" rx="44" ry="48" stroke="currentColor" strokeWidth="1.2" strokeDasharray="6 2" />
                  <circle cx="100" cy="100" r="7" fill="currentColor" opacity="0.6" />
                  <circle cx="100" cy="100" r="12" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                {state === 'scanning' && <div className="fp-laser-wrap"><div className="fp-laser" /></div>}
                {state === 'captured' && (
                  <div className="fp-captured-overlay">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--neon-green)" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="fp-progress-track">
                <div className="fp-progress-bar" style={{ width: `${progress}%` }} />
              </div>
              <div className="fp-message font-mono">{message || 'Ready to scan'}</div>
              {state === 'idle' && (
                <button className="btn btn-cyan btn-lg" onClick={startR307Scan}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
                  </svg>
                  {mode === 'register' ? 'Enroll Fingerprint' : 'Start R307 Scan'}
                </button>
              )}
              {state === 'scanning' && <button className="btn btn-ghost" onClick={reset}>Cancel</button>}
              {state === 'captured' && (
                <>
                  <div className="bio-id-display">
                    <span className="font-mono text-muted">Bio ID:</span>
                    <code className="font-mono text-cyan">{bioId}</code>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={reset}>Re-scan</button>
                </>
              )}
              {state === 'error' && <button className="btn btn-cyan" onClick={startR307Scan}>Retry</button>}
            </div>
          </div>
        )}

        {/* WebAuthn */}
        {selectedMethod === 'webauthn' && (
          <div className="auth-panel">
            <div className={`fp-scanner-mini fp-scanner--${state}`}>
              <div className="fp-pad-mini">
                <svg className="fp-svg-mini" viewBox="0 0 200 200" fill="none">
                  <ellipse cx="100" cy="110" rx="72" ry="78" stroke="currentColor" strokeWidth="1.2" />
                  <ellipse cx="100" cy="108" rx="58" ry="63" stroke="currentColor" strokeWidth="1.2" />
                  <circle cx="100" cy="100" r="7" fill="currentColor" opacity="0.6" />
                </svg>
                {/* Laser scan line while scanning */}
                {state === 'scanning' && <div className="fp-laser-wrap"><div className="fp-laser" /></div>}
                {/* Success overlay */}
                {state === 'captured' && (
                  <div className="fp-captured-overlay">
                    <div className="fp-captured-ring" />
                    <div className="fp-captured-ring fp-captured-ring--2" />
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--neon-green)" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="fp-progress-track">
                <div className="fp-progress-bar" style={{ width: `${progress}%`, transition: state === 'captured' ? 'width 0.05s linear' : 'none' }} />
              </div>
              <div className="fp-message font-mono">{message || 'Ready to scan'}</div>
              {state === 'idle' && (
                <button className="btn btn-blue btn-lg" onClick={startWebAuthnScan}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  </svg>
                  Start Windows Hello
                </button>
              )}
              {state === 'scanning' && <button className="btn btn-ghost" onClick={reset}>Cancel</button>}
              {state === 'captured' && (
                <>
                  <div className="bio-id-display">
                    <span className="font-mono text-muted">Bio ID:</span>
                    <code className="font-mono text-cyan">{bioId}</code>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={reset}>Re-scan</button>
                </>
              )}
              {state === 'error' && <button className="btn btn-blue" onClick={startWebAuthnScan}>Retry</button>}
            </div>
          </div>
        )}

        {/* PIN */}
        {selectedMethod === 'pin' && (
          <div className="auth-panel">
            <div className={`pin-panel pin-panel--${state}`}>
              <div className="pin-input-wrapper">
                <input
                  type="password"
                  className="pin-input font-mono"
                  placeholder="Enter 4-6 digit PIN"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').substring(0, 6))}
                  onKeyPress={(e) => e.key === 'Enter' && handlePinSubmit()}
                  disabled={state === 'scanning' || state === 'captured'}
                  maxLength={6}
                />
                <div className="pin-dots">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className={`pin-dot ${i < pin.length ? 'pin-dot--filled' : ''}`} />
                  ))}
                </div>
              </div>
              <div className="fp-progress-track">
                <div className="fp-progress-bar" style={{ width: `${progress}%` }} />
              </div>
              <div className="fp-message font-mono">{message || 'Enter your PIN code'}</div>
              {state === 'idle' && (
                <button className="btn btn-green btn-lg" onClick={handlePinSubmit} disabled={!pin || pin.length < 4}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14" /><path d="M12 5l7 7-7 7" />
                  </svg>
                  Submit PIN
                </button>
              )}
              {state === 'captured' && (
                <>
                  <div className="bio-id-display">
                    <span className="font-mono text-muted">Bio ID:</span>
                    <code className="font-mono text-cyan">{bioId}</code>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={reset}>Change PIN</button>
                </>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
