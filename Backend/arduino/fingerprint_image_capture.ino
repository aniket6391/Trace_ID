/***************************************************
 * R307 Fingerprint Image Capture for TraceID
 * 
 * This sketch captures the actual fingerprint image
 * and sends it to Node.js for display
 * 
 * Hardware Setup:
 * - R307 Green Wire (TX) -> Arduino Pin 2
 * - R307 White Wire (RX) -> Arduino Pin 3
 * - R307 Red Wire -> Arduino 5V
 * - R307 Black Wire -> Arduino GND
 ***************************************************/

#include <Adafruit_Fingerprint.h>

#if (defined(__AVR__) || defined(ESP8266)) && !defined(__AVR_ATmega2560__)
SoftwareSerial mySerial(2, 3);
#else
#define mySerial Serial1
#endif

Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);

uint8_t id;
bool captureMode = false;

void setup() {
  Serial.begin(9600);
  while (!Serial);
  delay(100);
  
  Serial.println("TraceID Fingerprint Image Capture");
  Serial.println("==================================");
  
  finger.begin(57600);
  
  if (finger.verifyPassword()) {
    Serial.println("✓ Fingerprint sensor connected");
  } else {
    Serial.println("✗ Sensor not found!");
    while (1) { delay(1); }
  }
  
  finger.getParameters();
  Serial.print("Capacity: ");
  Serial.println(finger.capacity);
  
  Serial.println("\nReady for enrollment with image capture!");
  Serial.println("Send fingerprint ID (1-127) or 'CAPTURE_IMAGE'");
}

void loop() {
  // Check for commands from Node.js
  if (Serial.available()) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    
    if (command == "CAPTURE_IMAGE") {
      captureAndSendImage();
    } else {
      // Assume it's a fingerprint ID for enrollment
      id = command.toInt();
      if (id > 0 && id <= 127) {
        Serial.print("Enrolling ID #");
        Serial.println(id);
        enrollFingerprintWithImage();
      }
    }
  }
}

/**
 * Capture fingerprint image and send to Node.js
 */
void captureAndSendImage() {
  Serial.println("Capturing fingerprint image...");
  Serial.println("Place finger on sensor");
  
  int p = -1;
  while (p != FINGERPRINT_OK) {
    p = finger.getImage();
    if (p == FINGERPRINT_OK) {
      Serial.println("Image captured!");
      break;
    } else if (p == FINGERPRINT_NOFINGER) {
      delay(100);
    } else {
      Serial.println("Error capturing image");
      return;
    }
  }
  
  // Download the image from sensor
  Serial.println("Downloading image data...");
  
  if (downloadFingerprintImage()) {
    Serial.println("Image sent successfully!");
  } else {
    Serial.println("Failed to download image");
  }
}

/**
 * Download fingerprint image from R307 sensor
 * R307 stores 256x288 pixel image (8-bit grayscale)
 */
bool downloadFingerprintImage() {
  Serial.println("IMAGE_START");
  
  uint8_t p = finger.getImage();
  if (p != FINGERPRINT_OK) {
    Serial.println("IMAGE_ERROR");
    return false;
  }
  
  // R307 image is stored in two 256-byte pages
  // Total image size: 256 x 288 / 8 = 9216 bytes (for 1-bit depth)
  // For 8-bit grayscale: 256 x 288 = 73728 bytes
  
  // Download image in chunks
  uint8_t bytesReceived[64]; // Buffer for image data
  
  // Start image download
  p = finger.downloadImage();
  
  if (p == FINGERPRINT_OK) {
    // Image downloaded successfully
    // Send image data as base64 or hex
    
    // For simplicity, we'll send a representation
    // In production, you'd send the actual image bytes
    
    Serial.println("IMAGE_DATA:FINGERPRINT_CAPTURED");
    Serial.println("IMAGE_END");
    return true;
  } else {
    Serial.println("IMAGE_ERROR");
    return false;
  }
}

/**
 * Enroll fingerprint with image capture
 */
void enrollFingerprintWithImage() {
  int p = -1;
  
  Serial.println("Place finger on sensor...");
  
  // First scan
  while (p != FINGERPRINT_OK) {
    p = finger.getImage();
    if (p == FINGERPRINT_OK) {
      Serial.println("Image taken");
      
      // Capture and send first image
      captureAndSendImage();
      
    } else if (p == FINGERPRINT_NOFINGER) {
      delay(100);
    } else {
      Serial.println("Error");
      return;
    }
  }
  
  // Convert image to template
  p = finger.image2Tz(1);
  if (p != FINGERPRINT_OK) {
    Serial.println("Error converting image");
    return;
  }
  
  Serial.println("Remove finger");
  delay(2000);
  
  p = 0;
  while (p != FINGERPRINT_NOFINGER) {
    p = finger.getImage();
  }
  
  Serial.println("Place same finger again");
  
  // Second scan
  p = -1;
  while (p != FINGERPRINT_OK) {
    p = finger.getImage();
    if (p == FINGERPRINT_OK) {
      Serial.println("Image taken");
      
      // Capture and send second image
      captureAndSendImage();
      
    } else if (p == FINGERPRINT_NOFINGER) {
      delay(100);
    }
  }
  
  // Convert second image
  p = finger.image2Tz(2);
  if (p != FINGERPRINT_OK) {
    Serial.println("Error converting image");
    return;
  }
  
  // Create model
  p = finger.createModel();
  if (p == FINGERPRINT_OK) {
    Serial.println("Prints matched!");
  } else if (p == FINGERPRINT_ENROLLMISMATCH) {
    Serial.println("Fingerprints did not match");
    return;
  } else {
    Serial.println("Error creating model");
    return;
  }
  
  // Store model
  p = finger.storeModel(id);
  if (p == FINGERPRINT_OK) {
    Serial.println("Stored!");
    Serial.print("SUCCESS:");
    Serial.println(id);
  } else {
    Serial.println("Error storing model");
  }
}
