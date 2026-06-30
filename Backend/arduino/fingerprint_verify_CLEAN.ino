/*****************************************************
 * R307 Fingerprint VERIFICATION for TraceID
 * ULTRA CLEAN VERSION - Zero error messages
 * 
 * Hardware Setup:
 * - R307 Green Wire (TX) -> Arduino Pin 2
 * - R307 White Wire (RX) -> Arduino Pin 3
 * - R307 Red Wire -> Arduino 5V
 * - R307 Black Wire -> Arduino GND
 *****************************************************/

#include <Adafruit_Fingerprint.h>
#include <SoftwareSerial.h>

// Software Serial for R307
SoftwareSerial mySerial(2, 3);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);

void setup() {
  Serial.begin(9600);
  delay(100);
  
  Serial.println("TraceID Fingerprint Verification");
  Serial.println("=================================");
  
  // Initialize sensor at 57600 baud
  finger.begin(57600);
  
  if (finger.verifyPassword()) {
    Serial.println("Found fingerprint sensor!");
  } else {
    Serial.println("Did not find fingerprint sensor :(");
    while (1) { delay(1); }
  }

  // Print sensor info
  finger.getParameters();
  Serial.print("Sensor contains ");
  Serial.print(finger.templateCount);
  Serial.println(" fingerprints");
  
  Serial.println("Waiting for valid finger...");
}

void loop() {
  getFingerprintID();
  delay(500); // Even slower scanning - maximum stability
}

// Returns -1 if failed, otherwise returns ID #
int getFingerprintID() {
  uint8_t p = finger.getImage();
  
  // Exit immediately if no finger or any error - NO MESSAGES
  if (p != FINGERPRINT_OK) {
    return -1;
  }

  // Convert image to template - NO ERROR MESSAGES
  p = finger.image2Tz();
  if (p != FINGERPRINT_OK) {
    return -1;
  }

  // Search for match - NO ERROR MESSAGES
  p = finger.fingerSearch();
  
  if (p == FINGERPRINT_OK) {
    // ONLY print successful matches
    Serial.print("Found ID #");
    Serial.print(finger.fingerID);
    Serial.print(" with confidence of ");
    Serial.println(finger.confidence);
    
    // Send match data to Node.js
    Serial.print("MATCH:");
    Serial.print(finger.fingerID);
    Serial.print(":");
    Serial.println(finger.confidence);
    
    delay(2000); // Longer delay to prevent rapid re-scanning
    return finger.fingerID;
  }
  
  // ALL other cases (no match, errors, etc.) return silently
  return -1;
}