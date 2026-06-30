#include <Adafruit_Fingerprint.h>
#include <SoftwareSerial.h>

// Create a SoftwareSerial object for the fingerprint sensor
SoftwareSerial mySerial(2, 3);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);

void setup() {
  // Initialize serial communication
  Serial.begin(9600);
  delay(1000);
  Serial.println("=================================");
  Serial.println("TraceID Fingerprint Verification");
  Serial.println("=================================");
  
  // Initialize fingerprint sensor
  finger.begin(57600);
  
  // Verify sensor connection
  if (finger.verifyPassword()) {
    Serial.println("✅ Fingerprint sensor found and connected!");
    
    // Get sensor parameters
    finger.getParameters();
    Serial.print("📊 Status: 0x"); Serial.println(finger.status_reg, HEX);
    Serial.print("📊 Sys ID: 0x"); Serial.println(finger.system_id, HEX);
    Serial.print("📊 Capacity: "); Serial.println(finger.capacity);
    Serial.print("📊 Security level: "); Serial.println(finger.security_level);
    Serial.print("📊 Device address: "); Serial.println(finger.device_addr, HEX);
    Serial.print("📊 Packet len: "); Serial.println(finger.packet_len);
    Serial.print("📊 Baud rate: "); Serial.println(finger.baud_rate);
    Serial.println("=================================");
    Serial.println("🔍 Ready for fingerprint scanning...");
  } else {
    Serial.println("❌ Did not find fingerprint sensor :(");
    Serial.println("🔧 Check wiring:");
    Serial.println("   - VCC to 3.3V or 5V");
    Serial.println("   - GND to GND");
    Serial.println("   - TX to pin 2");
    Serial.println("   - RX to pin 3");
    while (1) { delay(1); }
  }
}

void loop() {
  getFingerprintID();
  delay(50);
}

uint8_t getFingerprintID() {
  uint8_t p = finger.getImage();
  
  switch (p) {
    case FINGERPRINT_OK:
      Serial.println("📸 Image taken");
      break;
    case FINGERPRINT_NOFINGER:
      return p;
    case FINGERPRINT_PACKETRECIEVEERR:
      Serial.println("❌ Communication error");
      return p;
    case FINGERPRINT_IMAGEFAIL:
      Serial.println("❌ Imaging error");
      return p;
    default:
      Serial.println("❌ Unknown error");
      return p;
  }

  // Convert image to template
  p = finger.image2Tz();
  switch (p) {
    case FINGERPRINT_OK:
      Serial.println("🔄 Image converted");
      break;
    case FINGERPRINT_IMAGEMESS:
      Serial.println("❌ Image too messy");
      return p;
    case FINGERPRINT_PACKETRECIEVEERR:
      Serial.println("❌ Communication error");
      return p;
    case FINGERPRINT_FEATUREFAIL:
      Serial.println("❌ Could not find fingerprint features");
      return p;
    case FINGERPRINT_INVALIDIMAGE:
      Serial.println("❌ Invalid image");
      return p;
    default:
      Serial.println("❌ Unknown error");
      return p;
  }

  // Search for match
  p = finger.fingerFastSearch();
  if (p == FINGERPRINT_OK) {
    Serial.println("✅ MATCH FOUND!");
    Serial.print("🆔 Found ID #"); Serial.print(finger.fingerID);
    Serial.print(" with confidence "); Serial.println(finger.confidence);
    
    // Send JSON response for backend integration
    Serial.print("{\"status\":\"success\",\"id\":");
    Serial.print(finger.fingerID);
    Serial.print(",\"confidence\":");
    Serial.print(finger.confidence);
    Serial.println("}");
    
    return finger.fingerID;
  } else if (p == FINGERPRINT_PACKETRECIEVEERR) {
    Serial.println("❌ Communication error");
    return p;
  } else if (p == FINGERPRINT_NOTFOUND) {
    Serial.println("🔍 Finger not found in database");
    Serial.println("{\"status\":\"not_found\"}");
    return p;
  } else {
    Serial.println("❌ Unknown error");
    return p;
  }
}