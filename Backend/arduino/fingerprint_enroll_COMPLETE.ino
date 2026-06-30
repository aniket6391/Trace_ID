/****************************************************
 * R307 Fingerprint ENROLLMENT for TraceID
 * COMPLETE REGISTRATION WORKFLOW
 * 
 * This sketch handles the complete enrollment process:
 * 1. Receives enrollment command from Node.js
 * 2. Guides user through fingerprint capture
 * 3. Stores fingerprint in R307 memory
 * 4. Returns Bio ID for database storage
 * 
 * Hardware Setup:
 * - R307 Green Wire (TX) -> Arduino Pin 2
 * - R307 White Wire (RX) -> Arduino Pin 3
 * - R307 Red Wire -> Arduino 5V
 * - R307 Black Wire -> Arduino GND
 ****************************************************/

#include <Adafruit_Fingerprint.h>
#include <SoftwareSerial.h>

// Software Serial for R307
SoftwareSerial mySerial(2, 3);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);

uint8_t enrollmentId = 0;
bool enrollmentMode = false;

void setup() {
  Serial.begin(9600);
  delay(100);
  
  Serial.println("TraceID Fingerprint Enrollment System");
  Serial.println("====================================");
  
  // Initialize sensor at 57600 baud
  finger.begin(57600);
  
  if (finger.verifyPassword()) {
    Serial.println("✅ R307 sensor connected successfully");
    
    // Get sensor parameters
    finger.getParameters();
    Serial.print("📊 Sensor capacity: ");
    Serial.println(finger.capacity);
    Serial.print("📊 Templates stored: ");
    Serial.println(finger.templateCount);
    
  } else {
    Serial.println("❌ R307 sensor not found");
    Serial.println("🔧 Check connections:");
    Serial.println("   VCC -> 5V, GND -> GND");
    Serial.println("   TX -> Pin 2, RX -> Pin 3");
    while (1) { delay(1); }
  }
  
  Serial.println("🔄 Ready for enrollment commands...");
  Serial.println("📝 Send: ENROLL:<ID> to start enrollment");
}

void loop() {
  // Check for enrollment commands from Node.js
  if (Serial.available()) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    
    if (command.startsWith("ENROLL:")) {
      int id = command.substring(7).toInt();
      if (id >= 1 && id <= 127) {
        enrollmentId = id;
        enrollmentMode = true;
        Serial.println("enrollment:started");
        Serial.print("📝 Starting enrollment for ID #");
        Serial.println(id);
        enrollFingerprint();
      } else {
        Serial.println("enrollment:error:Invalid ID range (1-127)");
      }
    }
    else if (command == "STATUS") {
      Serial.println("status:ready");
    }
    else if (command == "RESET") {
      enrollmentMode = false;
      Serial.println("status:reset");
    }
  }
  
  delay(50);
}

void enrollFingerprint() {
  Serial.println("👆 Place finger on sensor...");
  
  // Step 1: Get first image
  Serial.println("enrollment:waiting-finger");
  while (finger.getImage() != FINGERPRINT_OK) {
    delay(100);
  }
  
  Serial.println("enrollment:image-captured");
  Serial.println("📸 Image captured!");
  
  // Convert first image
  if (finger.image2Tz(1) != FINGERPRINT_OK) {
    Serial.println("enrollment:error:Failed to convert first image");
    enrollmentMode = false;
    return;
  }
  
  Serial.println("🖐️ Remove finger");
  Serial.println("enrollment:remove-finger");
  delay(2000);
  
  // Wait for finger removal
  while (finger.getImage() == FINGERPRINT_OK) {
    delay(100);
  }
  
  // Step 2: Get second image
  Serial.println("👆 Place SAME finger again...");
  Serial.println("enrollment:place-again");
  
  while (finger.getImage() != FINGERPRINT_OK) {
    delay(100);
  }
  
  Serial.println("enrollment:image-captured");
  Serial.println("📸 Second image captured!");
  
  // Convert second image
  if (finger.image2Tz(2) != FINGERPRINT_OK) {
    Serial.println("enrollment:error:Failed to convert second image");
    enrollmentMode = false;
    return;
  }
  
  // Step 3: Create model
  Serial.println("🔄 Creating fingerprint model...");
  uint8_t p = finger.createModel();
  
  if (p == FINGERPRINT_OK) {
    Serial.println("enrollment:matched");
    Serial.println("✅ Fingerprints matched!");
  } else if (p == FINGERPRINT_PACKETRECIEVEERR) {
    Serial.println("enrollment:error:Communication error");
    enrollmentMode = false;
    return;
  } else if (p == FINGERPRINT_ENROLLMISMATCH) {
    Serial.println("enrollment:error:Fingerprints did not match");
    enrollmentMode = false;
    return;
  } else {
    Serial.println("enrollment:error:Unknown error creating model");
    enrollmentMode = false;
    return;
  }
  
  // Step 4: Store model
  Serial.println("💾 Storing fingerprint...");
  p = finger.storeModel(enrollmentId);
  
  if (p == FINGERPRINT_OK) {
    // Generate Bio ID using same algorithm as backend
    String bioId = generateBioId(enrollmentId);
    
    Serial.println("enrollment:success");
    Serial.println("✅ Fingerprint enrolled successfully!");
    Serial.print("🆔 Fingerprint ID: ");
    Serial.println(enrollmentId);
    Serial.print("🔗 Bio ID: ");
    Serial.println(bioId);
    
    // Send structured response for Node.js
    Serial.print("ENROLLMENT_SUCCESS:");
    Serial.print(enrollmentId);
    Serial.print(":");
    Serial.println(bioId);
    
  } else if (p == FINGERPRINT_PACKETRECIEVEERR) {
    Serial.println("enrollment:error:Communication error during storage");
  } else if (p == FINGERPRINT_BADLOCATION) {
    Serial.println("enrollment:error:Could not store in that location");
  } else if (p == FINGERPRINT_FLASHERR) {
    Serial.println("enrollment:error:Error writing to flash");
  } else {
    Serial.println("enrollment:error:Unknown error during storage");
  }
  
  enrollmentMode = false;
}

// Generate Bio ID using same algorithm as backend
String generateBioId(int fpId) {
  int g1 = 100 + (fpId * 7) % 900;
  int g2 = 100 + (fpId * 13) % 900;
  int g3 = 1000 + (fpId * 17) % 9000;
  
  return "BIO-" + String(g1) + "-" + String(g2) + "-" + String(g3);
}