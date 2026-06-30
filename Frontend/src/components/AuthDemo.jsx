import { useState } from 'react';
import AuthMethodSelector from './AuthMethodSelector';
import './AuthDemo.css';

export default function AuthDemo() {
  const [result, setResult] = useState(null);

  return (
    <div className="auth-demo-page">
      <div className="auth-demo-header">
        <h1 className="font-display">Authentication Methods Demo</h1>
        <p className="text-muted">Test all three authentication options</p>
      </div>

      <div className="auth-demo-content">
        <div className="auth-demo-selector">
          <AuthMethodSelector
            onCapture={(template, bioId) => {
              setResult({ template, bioId, timestamp: new Date().toISOString() });
            }}
            mode="register"
          />
        </div>

        {result && (
          <div className="auth-demo-result glass-card">
            <h3 className="font-mono" style={{ color: 'var(--neon-green)', marginBottom: '16px' }}>
              ✅ Authentication Successful!
            </h3>
            
            <div className="result-item">
              <span className="result-label font-mono">Bio ID:</span>
              <code className="result-value font-mono">{result.bioId}</code>
            </div>

            <div className="result-item">
              <span className="result-label font-mono">Template:</span>
              <code className="result-value font-mono" style={{ fontSize: '0.75rem' }}>
                {result.template.substring(0, 60)}...
              </code>
            </div>

            <div className="result-item">
              <span className="result-label font-mono">Timestamp:</span>
              <code className="result-value font-mono">{result.timestamp}</code>
            </div>

            <button 
              className="btn btn-ghost btn-sm" 
              onClick={() => setResult(null)}
              style={{ marginTop: '16px' }}
            >
              Clear Result
            </button>
          </div>
        )}
      </div>

      <div className="auth-demo-info glass-card">
        <h3 className="font-mono" style={{ marginBottom: '16px' }}>📋 Available Methods:</h3>
        
        <div className="method-info">
          <div className="method-badge" style={{ background: 'rgba(0, 255, 255, 0.1)', borderColor: 'var(--cyan)' }}>
            <strong>R307 Hardware</strong>
          </div>
          <p>Real fingerprint sensor connected via Arduino. Most secure option.</p>
          <ul>
            <li>✅ Hardware-based authentication</li>
            <li>✅ Stores up to 127 fingerprints</li>
            <li>✅ High accuracy (95%+ confidence)</li>
            <li>⚠️ Requires R307 sensor + Arduino</li>
          </ul>
        </div>

        <div className="method-info">
          <div className="method-badge" style={{ background: 'rgba(0, 100, 255, 0.1)', borderColor: 'var(--blue)' }}>
            <strong>Windows Hello / Touch ID</strong>
          </div>
          <p>Uses your device's built-in biometric sensor (WebAuthn).</p>
          <ul>
            <li>✅ No external hardware needed</li>
            <li>✅ Secure platform authentication</li>
            <li>✅ Works on compatible devices</li>
            <li>⚠️ Requires Windows Hello or Touch ID</li>
          </ul>
        </div>

        <div className="method-info">
          <div className="method-badge" style={{ background: 'rgba(0, 255, 0, 0.1)', borderColor: 'var(--green)' }}>
            <strong>PIN Code</strong>
          </div>
          <p>Fallback option using a numeric password (4-6 digits).</p>
          <ul>
            <li>✅ Works on any device</li>
            <li>✅ No hardware required</li>
            <li>✅ Easy to use</li>
            <li>⚠️ Less secure than biometric methods</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
