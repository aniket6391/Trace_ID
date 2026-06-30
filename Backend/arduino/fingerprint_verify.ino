/***************************************************
 * R307 Fingerprint Verification for TraceID
 * 
 * Hardware Setup:
 * - R307 Green Wire (TX) -> Arduino Pin 2
 * - R307 White Wire (RX) -> Arduino Pin 3
 * - R307 Red Wire -> Arduino 5V
 * - R307 Black Wire -> Arduino GND
 * 
 * This sketch continuously scans for fingerprints
 * and reports matches to the Node.js backend
 ***************************************************/

#include <Adafruit_Fingerprint.h>

#if (defined(__AVR__) || defined(ESP8266)) && !defined(__AVR_ATmega2560__)
// For UNO - using software serial
SoftwareSerial mySerial(2, 3);
#else
#define mySerial Serial1
#endif

Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);

void setup() {
  Serial.begin(9600);
  while (!Serial);
  delay(100);
  
  Serial.println("TraceID Fingerprint Verification");
  Serial.println("=================================");
  
  // Initialize sensor
  finger.begin(57600);
  delay(5);
  
  if (finger.verifyPassword()) {
    Serial.println("✓ Fingerprint sensor connected");
  } else {
    Serial.println("✗ Sensor not found!");
    while (1) { delay(1); }
  }
  
  // Print sensor info
  finger.getParameters();
  Serial.print("Capacity: ");
  Serial.println(finger.capacity);
  Serial.print("Security Level: ");
  Serial.println(finger.security_level);
  
  // Check template count
  finger.getTemplateCount();
  
  if (finger.templateCount == 0) {
    Serial.println("⚠ No fingerprints enrolled!");
    Serial.println("Please run enrollment first.");
  } else {
    Serial.print("✓ Sensor contains ");
    Serial.print(finger.templateCount);
    Serial.println(" fingerprints");
  }
  
  Serial.println("\nWaiting for fingerprint...");
}

void loop() {
  getFingerprintID();
  delay(50); // Don't run at full speed
}

uint8_t getFingerprintID() {
  uint8_t p = finger.getImage();
  
  switch (p) {
    case FINGERPRINT_OK:
      Serial.println("Image taken");
      break;
    case FINGERPRINT_NOFINGER:
      // No finger detected - silent
      return p;
    case FINGERPRINT_PACKETRECIEVEERR:
      Serial.println("Communication error");
      return p;
    case FINGERPRINT_IMAGEFAIL:
      Serial.println("Imaging error");
      return p;
    default:
      Serial.println("Unknown error");
      return p;
  }
  
  // Convert image to template
  p = finger.image2Tz();
  switch (p) {
    case FINGERPRINT_OK:
      Serial.println("Image converted");
      break;
    case FINGERPRINT_IMAGEMESS:
      Serial.println("Image too messy");
      return p;
    case FINGERPRINT_PACKETRECIEVEERR:
      Serial.println("Communication error");
      return p;
    case FINGERPRINT_FEATUREFAIL:
      Serial.println("Could not find fingerprint features");
      return p;
    case FINGERPRINT_INVALIDIMAGE:
      Serial.println("Invalid image");
      return p;
    default:
      Serial.println("Unknown error");
      return p;
  }
  
  // Search for match
  p = finger.fingerSearch();
  
  if (p == FINGERPRINT_OK) {
    Serial.println("Found a print match!");
  } else if (p == FINGERPRINT_PACKETRECIEVEERR) {
    Serial.println("Communication error");
    return p;
  } else if (p == FINGERPRINT_NOTFOUND) {
    Serial.println("Did not find a match");
    return p;
  } else {
    Serial.println("Unknown error");
    return p;
  }
  
  // Found a match - send structured data
  Serial.print("Found ID #");
  Serial.print(finger.fingerID);
  Serial.print(" with confidence of ");
  Serial.println(finger.confidence);
  
  // Send JSON-like format for easy parsing
  Serial.print("MATCH:");
  Serial.print(finger.fingerID);
  Serial.print(":");
  Serial.println(finger.confidence);
  
  return finger.fingerID;
}

// Alternative fast search method
int getFingerprintIDez() {
  uint8_t p = finger.getImage();
  if (p != FINGERPRINT_OK) return -1;
  
  p = finger.image2Tz();
  if (p != FINGERPRINT_OK) return -1;
  
  p = finger.fingerFastSearch();
  if (p != FINGERPRINT_OK) return -1;
  
  // Found a match
  Serial.print("Found ID #");
  Serial.print(finger.fingerID);
  Serial.print(" with confidence of ");
  Serial.println(finger.confidence);
  
  return finger.fingerID;
}
