import { useState, useEffect } from 'react';
import './SimpleFingerprintScanner.css';

export default function SimpleFingerprintScanner({ onScanClick, autoScan, onAutoScanConsumed }) {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (autoScan) {
      setIsAnimating(true);
      setTimeout(() => {
        onScanClick();
        if (onAutoScanConsumed) onAutoScanConsumed();
      }, 1000);
    }
  }, [autoScan, onScanClick, onAutoScanConsumed]);

  const handleClick = () => {
    setIsAnimating(true);
    setTimeout(() => {
      onScanClick();
      setIsAnimating(false);
    }, 800);
  };

  return (
    <div className="simple-fp-scanner">
      <div className="scanner-instruction">
        <span>Place finger on scanner to identify</span>
      </div>
      
      <div 
        className={`fp-scanner-pad ${isAnimating ? 'scanning' : ''}`}
        onClick={handleClick}
      >
        <div className="fp-scanner-rings">
          <div className="fp-ring fp-ring-1"></div>
          <div className="fp-ring fp-ring-2"></div>
          <div className="fp-ring fp-ring-3"></div>
        </div>
        
        <div className="fp-scanner-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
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
        </div>

        {isAnimating && (
          <div className="fp-scan-laser"></div>
        )}
      </div>

      <div className="scanner-hint">
        <span>Click to start biometric scan</span>
      </div>
    </div>
  );
}