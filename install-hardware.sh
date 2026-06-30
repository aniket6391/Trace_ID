#!/bin/bash

# TraceID Hardware Integration Setup Script
# This script installs dependencies for R307 fingerprint scanner

echo "╔════════════════════════════════════════╗"
echo "║  TraceID Hardware Integration Setup    ║"
echo "╚════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "   Please install Node.js from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo ""

# Navigate to Backend directory
cd Backend || exit

echo "📦 Installing backend dependencies..."
npm install

echo ""
echo "📦 Installing serial port libraries..."
npm install serialport @serialport/parser-readline

echo ""
echo "✅ Dependencies installed successfully!"
echo ""

# Check for Arduino
echo "🔍 Checking for Arduino..."
if command -v arduino-cli &> /dev/null; then
    echo "✅ Arduino CLI found: $(arduino-cli version)"
else
    echo "⚠️  Arduino CLI not found (optional)"
    echo "   You can install it from: https://arduino.github.io/arduino-cli/"
fi

echo ""
echo "╔════════════════════════════════════════╗"
echo "║  Next Steps                            ║"
echo "╚════════════════════════════════════════╝"
echo ""
echo "1. Connect R307 sensor to Arduino Uno:"
echo "   Red   → 5V"
echo "   Black → GND"
echo "   Green → Pin 2"
echo "   White → Pin 3"
echo ""
echo "2. Upload Arduino sketch:"
echo "   - Open Arduino IDE"
echo "   - Open Backend/arduino/fingerprint_verify.ino"
echo "   - Select Board: Arduino Uno"
echo "   - Select Port: COM3 (or your port)"
echo "   - Click Upload"
echo ""
echo "3. Test Arduino connection:"
echo "   node test-arduino.js"
echo ""
echo "4. Start backend server:"
echo "   npm start"
echo ""
echo "5. Read full guide:"
echo "   See HARDWARE_INTEGRATION_GUIDE.md"
echo ""
echo "✨ Setup complete! Happy coding!"
echo ""
