/*
  Smart Soil AI - IoT Telemetry Client
  ESP32 Firmware Example for secure data transmission
  
  Requirements:
  - ESP32 Core
  - ArduinoJson library (by Benoit Blanchon)
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// WiFi Configuration
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Smart Soil AI Server configuration
const char* serverUrl = "http://YOUR_SERVER_IP_OR_DOMAIN/api/telemetry/";
const char* deviceToken = "dev-token-secret-xyz-123";

// Telemetry transmit configuration
unsigned long lastTransmissionTime = 0;
const unsigned long transmissionInterval = 5000; // 5 seconds for dashboard responsiveness

// Pins mapping (Example)
#define MOISTURE_PIN 34
#define PH_PIN 35
#define NPK_ANALOG_PIN 32

void setup() {
  Serial.begin(115200);
  
  // Set up pin modes
  pinMode(MOISTURE_PIN, INPUT);
  pinMode(PH_PIN, INPUT);
  pinMode(NPK_ANALOG_PIN, INPUT);

  connectToWiFi();
}

void loop() {
  // Enforce active network connection
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("⚠️ WiFi connection lost. Triggering reconnect...");
    reconnectWiFi();
  }

  // Transmit telemetry periodically
  if (millis() - lastTransmissionTime >= transmissionInterval) {
    sendTelemetry();
    lastTransmissionTime = millis();
  }
}

void connectToWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n❌ WiFi Connection failed. Device will continue loop and auto-reconnect.");
  }
}

void reconnectWiFi() {
  WiFi.disconnect();
  delay(1000);
  WiFi.begin(ssid, password);
  
  int retries = 0;
  // Try reconnecting up to 10 seconds, then yield loop control
  while (WiFi.status() != WL_CONNECTED && retries < 20) {
    delay(500);
    Serial.print("r");
    retries++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ Reconnected successfully!");
  }
}

float readMoisture() {
  // Read analog value (0 - 4095 on ESP32)
  int val = analogRead(MOISTURE_PIN);
  // Map to percentage (0% - 100% moisture)
  // Note: Calibration values vary based on the resistive/capacitive soil moisture sensor
  float percentage = (1.0 - (float)val / 4095.0) * 100.0;
  return constrain(percentage, 0.0, 100.0);
}

float readSoilPH() {
  int val = analogRead(PH_PIN);
  // Map voltage to standard pH range (3.5 to 9.0)
  float voltage = val * (3.3 / 4095.0);
  float ph = 3.5 + (voltage * 1.6); 
  return constrain(ph, 0.0, 14.0);
}

void sendTelemetry() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ Cannot send telemetry: WiFi disconnected");
    return;
  }

  Serial.println("\n📊 Gathering sensor telemetry readings...");

  // In production, fetch these values from hardware.
  // Here we dynamically simulate oscillations for demonstration/testing.
  float moisture = readMoisture();
  if (moisture == 0.0) { 
    // If sensor offline/unconnected, simulate fluctuations
    moisture = 38.0 + sin(millis() / 5000.0) * 8.0; 
  }
  
  float temperature = 24.0 + cos(millis() / 8000.0) * 4.0;
  float humidity = 55.0 + sin(millis() / 10000.0) * 10.0;
  float ph = readSoilPH();
  if (ph == 3.5) { 
    ph = 6.2 + sin(millis() / 12000.0) * 0.4; 
  }
  
  // Simulate N, P, K values (mg/kg)
  float n = 85.0 + sin(millis() / 6000.0) * 15.0;
  float p = 42.0 + cos(millis() / 7000.0) * 8.0;
  float k = 46.0 + sin(millis() / 9000.0) * 5.0;
  
  float rainfall = max(0.0, 150.0 + sin(millis() / 15000.0) * 40.0);

  // Crop & Soil configurations
  const char* soilType = "Loamy";
  const char* cropType = "Maize";

  // Create JSON Document
  StaticJsonDocument<512> doc;
  doc["temperature"] = round(temperature * 10.0) / 10.0;
  doc["humidity"] = round(humidity * 10.0) / 10.0;
  doc["moisture"] = round(moisture * 10.0) / 10.0;
  doc["soil_type"] = soilType;
  doc["crop_type"] = cropType;
  doc["n"] = round(n);
  doc["p"] = round(p);
  doc["k"] = round(k);
  doc["ph"] = round(ph * 10.0) / 10.0;
  doc["rainfall"] = round(rainfall * 10.0) / 10.0;

  String jsonString;
  serializeJson(doc, jsonString);
  Serial.print("Payload size: ");
  Serial.println(jsonString.length());
  Serial.println(jsonString);

  // Initialize HTTP POST Request
  HTTPClient http;
  http.begin(serverUrl);
  
  // Set headers
  http.addHeader("Content-Type", "application/json");
  
  // Authorization header: Bearer <deviceToken>
  String authHeader = "Bearer ";
  authHeader += deviceToken;
  http.addHeader("Authorization", authHeader);

  // Send request
  int httpResponseCode = http.POST(jsonString);

  if (httpResponseCode > 0) {
    Serial.print("✅ Telemetry POST successful. Response code: ");
    Serial.println(httpResponseCode);
    String responseBody = http.getString();
    Serial.println("Response details:");
    Serial.println(responseBody);
  } else {
    Serial.print("❌ Telemetry POST failed. Error code: ");
    Serial.println(http.errorToString(httpResponseCode).c_str());
  }

  // Close connection
  http.end();
}
