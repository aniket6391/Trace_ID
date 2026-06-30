/**
 * Arduino Bridge - Serial Communication with R307 Fingerprint Scanner
 * Fixed to match actual Arduino sketch output formats:
 *   Enroll sketch sends:  SUCCESS:${id}
 *   Verify sketch sends:  MATCH:${id}:${confidence}
 */

const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const EventEmitter = require('events');

class ArduinoBridge extends EventEmitter {
  constructor(portPath = 'COM3', baudRate = 9600) {
    super();
    this.portPath = portPath;
    this.baudRate = baudRate;
    this.port = null;
    this.parser = null;
    this.isConnected = false;
    this.currentOperation = null; // 'enrollment' | 'verification' | null
    this.enrollmentData = {};
  }

  // ─────────────────────────────────────────────
  //  Connect
  // ─────────────────────────────────────────────
  async connect() {
    try {
      this.port = new SerialPort({ path: this.portPath, baudRate: this.baudRate });
      this.parser = this.port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

      this.port.on('open', () => {
        console.log(`✅ Connected to Arduino on ${this.portPath}`);
        this.isConnected = true;
        this.emit('connected');
      });

      this.port.on('error', (err) => {
        console.error('❌ Serial Port Error:', err.message);
        this.isConnected = false;
        this.emit('error', err);
      });

      this.port.on('close', () => {
        console.log('🔌 Arduino disconnected');
        this.isConnected = false;
        this.emit('disconnected');
      });

      this.parser.on('data', (data) => this.handleArduinoMessage(data.trim()));

    } catch (error) {
      console.error('Failed to connect to Arduino:', error);
      throw error;
    }
  }

  // ─────────────────────────────────────────────
  //  Message Parser
  //  Handles both enroll sketch and verify sketch output
  // ─────────────────────────────────────────────
  handleArduinoMessage(message) {
    if (!message) return;
    console.log('📨 Arduino:', message);

    // ── ENROLLMENT: sketch sends "SUCCESS:5" ──────────────────────────────
    if (message.startsWith('SUCCESS:')) {
      const fpId = parseInt(message.substring(8).trim());
      if (!isNaN(fpId)) {
        const bioId = this.generateBioId(fpId);
        this.emit('enrollment:success', { fingerprintId: fpId, bioId });
        this.enrollmentData = {};
      }
      return;
    }

    // ── VERIFICATION: sketch sends "MATCH:5:131" ──────────────────────────
    if (message.startsWith('MATCH:')) {
      const parts = message.substring(6).split(':');
      const fpId = parseInt(parts[0]);
      const confidence = parseInt(parts[1]) || 0;
      if (!isNaN(fpId)) {
        const bioId = this.generateBioId(fpId);
        this.emit('verification:match', { match: true, fingerprintId: fpId, confidence, bioId });
      }
      return;
    }

    // ── Enrollment progress messages (human-readable from sketch) ─────────
    if (message.includes('Place finger') || message.includes('Place same finger')) {
      this.emit('enrollment:place-finger');
    }
    if (message.includes('Image taken') || message.includes('Image converted')) {
      this.emit('enrollment:image-captured');
    }
    if (message.includes('Remove finger')) {
      this.emit('enrollment:remove-finger');
    }
    if (message.includes('Place same finger again')) {
      this.emit('enrollment:place-again');
    }
    if (message.includes('Prints matched')) {
      this.emit('enrollment:matched');
    }

    // ── Enrollment errors ─────────────────────────────────────────────────
    if (
      message.includes('did not match') ||
      message.includes('Fingerprints did not match') ||
      message.includes('Could not find fingerprint features') ||
      message.includes('could not find fingerprint features') ||
      message.includes('Communication error') ||
      message.includes('Imaging error')
    ) {
      if (this.currentOperation === 'enrollment') {
        this.emit('enrollment:error', { message });
        this.enrollmentData = {};
      }
    }
  }

  // ─────────────────────────────────────────────
  //  Bio ID formula — must match frontend formula
  //  FP ID 1 → BIO-107-113-1017
  // ─────────────────────────────────────────────
  generateBioId(fingerprintId) {
    const id = parseInt(fingerprintId);
    const g1 = 100 + (id * 7) % 900;
    const g2 = 100 + (id * 13) % 900;
    const g3 = 1000 + (id * 17) % 9000;
    return `BIO-${g1}-${g2}-${g3}`;
  }

  // ─────────────────────────────────────────────
  //  Enroll Fingerprint
  //  Sends plain number to sketch (e.g. "5\n")
  //  Sketch responds with SUCCESS:5 when done
  // ─────────────────────────────────────────────
  async enrollFingerprint(fingerprintId) {
    if (!this.isConnected) throw new Error('Arduino not connected');
    if (fingerprintId < 1 || fingerprintId > 127) throw new Error('ID must be 1-127');

    this.currentOperation = 'enrollment';
    this.enrollmentData = { fingerprintId };

    // The enroll sketch uses Serial.parseInt() — send just the number
    this.port.write(`${fingerprintId}\n`);
    console.log(`📤 Sent enrollment ID: ${fingerprintId}`);

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.currentOperation = null;
        reject(new Error('Enrollment timeout — place finger on sensor and try again'));
      }, 120000);

      this.once('enrollment:success', (data) => {
        clearTimeout(timeout);
        this.currentOperation = null;
        console.log(`✅ Enrolled FP#${data.fingerprintId} → ${data.bioId}`);
        resolve(data);
      });

      this.once('enrollment:error', (err) => {
        clearTimeout(timeout);
        this.currentOperation = null;
        reject(new Error(err.message));
      });
    });
  }

  // ─────────────────────────────────────────────
  //  Verify Fingerprint
  //  The verify sketch scans continuously — we just
  //  wait for the next MATCH event (no command needed)
  // ─────────────────────────────────────────────
  async verifyFingerprint() {
    if (!this.isConnected) throw new Error('Arduino not connected');

    this.currentOperation = 'verification';
    console.log('🔍 Waiting for fingerprint scan...');

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.currentOperation = null;
        reject(new Error('Verification timeout — place finger on sensor'));
      }, 30000);

      this.once('verification:match', (data) => {
        clearTimeout(timeout);
        this.currentOperation = null;
        console.log(`✅ Match: FP#${data.fingerprintId} → ${data.bioId} (confidence ${data.confidence})`);
        resolve(data);
      });
    });
  }

  disconnect() {
    if (this.port && this.port.isOpen) this.port.close();
  }

  static async listPorts() {
    const ports = await SerialPort.list();
    return ports.map(p => ({
      path: p.path,
      manufacturer: p.manufacturer,
      serialNumber: p.serialNumber,
      vendorId: p.vendorId,
      productId: p.productId
    }));
  }
}

module.exports = ArduinoBridge;
