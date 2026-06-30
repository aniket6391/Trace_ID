/****************************************************
 * R307 Fingerprint UNIFIED SYSTEM for TraceID
 * HANDLES BOTH ENROLLMENT AND VERIFICATION
 * 
 * Commands from Node.js:
 * - ENROLL:<ID>  -> Start enrollment for fingerprint ID
 * - VERIFY       -> Start verification scan
 * - STATUS       -> Get system status
 * - RESET        -> Reset current operation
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
bool verificationMode = false;

void setup() {
  Serial.begin(9600);
  delay(100);
  
  Serial.println("TraceID Fingerprint Verification");
  Serial.println("=================================");
  
  // Initialize sensor at 57600 baud
  finger.begin(57600);
  
  if (finger.verifyPassword()) {
    Serial.println("Found fingerprint sensor!");
    
    // Get sensor parameters
    finger.getParameters();
    Serial.print("Sensor contains ");
    Serial.print(finger.templateCount);
    Serial.println(" fingerprints");
    
  } else {
    Serial.println("Did not find fingerprint sensor :(");
    while (1) { delay(1); }
  }
  
  Serial.println("Ready for commands...");
}

void loop() {
  // Handle serial commands from Node.js
  if (Serial.available()) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    
    if (command.startsWith("ENROLL:")) {
      int id = command.substring(7).toInt();
      if (id >= 1 && id <= 127) {
        enrollmentId = id;
        enrollmentMode = true;
        verificationMode = false;
        Serial.println("enrollment:started");
        enrollFingerprint();
      } else {
        Serial.println("enrollment:error:Invalid ID range");
      }
    }
    else if (command == "VERIFY") {
      verificationMode = true;
      enrollmentMode = false;
      Serial.println("verification:started");
      Serial.println("Waiting for valid finger...");
    }
    else if (command == "STATUS") {
      Serial.println("status:ready");
    }
    else if (command == "RESET") {
      enrollmentMode = false;
      verificationMode = false;
      Serial.println("status:reset");
    }
  }
  
  // Handle verification mode
  if (verificationMode && !enrollmentMode) {
    int result = getFingerprintID();
    if (result >= 0) {
      verificationMode = false; // Stop after successful scan
    }
  }
  
  delay(50);
}

// ============ ENROLLMENT FUNCTIONS ============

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
    
  } else {
    Serial.println("enrollment:error:Failed to store fingerprint");
  }
  
  enrollmentMode = false;
}

// ============ VERIFICATION FUNCTIONS ============

int getFingerprintID() {
  uint8_t p = finger.getImage();
  
  // Exit silently if no finger
  if (p != FINGERPRINT_OK) {
    return -1;
  }

  // Convert image to template
  p = finger.image2Tz();
  if (p != FINGERPRINT_OK) {
    return -1;
  }

  // Search for match
  p = finger.fingerSearch();
  
  if (p == FINGERPRINT_OK) {
    // Generate Bio ID from fingerprint ID
    String bioId = generateBioId(finger.fingerID);
    
    // Print success message
    Serial.print("Found ID #");
    Serial.print(finger.fingerID);
    Serial.print(" with confidence of ");
    Serial.println(finger.confidence);
    
    // Send structured response for Node.js
    Serial.print("MATCH:");
    Serial.print(finger.fingerID);
    Serial.print(":");
    Serial.print(finger.confidence);
    Serial.print(":");
    Serial.println(bioId);
    
    delay(2000); // Prevent rapid re-scanning
    return finger.fingerID;
  }
  
  // No match found - return silently
  return -1;
}

// ============ UTILITY FUNCTIONS ============

// Generate Bio ID using same algorithm as backend
String generateBioId(int fpId) {
  int g1 = 100 + (fpId * 7) % 900;
  int g2 = 100 + (fpId * 13) % 900;
  int g3 = 1000 + (fpId * 17) % 9000;
  
  return "BIO-" + String(g1) + "-" + String(g2) + "-" + String(g3);
}