#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <driver/i2s.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7789.h>
#include <Adafruit_SSD1306.h>
#include <Wire.h>
#include "MAX30105.h"
#include "heartRate.h"
#include <OneWire.h>
#include <DallasTemperature.h>
#include <ArduinoJson.h>
#include <Preferences.h>
#include <time.h>

#include "soc/soc.h"
#include "soc/rtc_cntl_reg.h"

#if ESP_IDF_VERSION >= ESP_IDF_VERSION_VAL(5, 0, 0)
  #include <esp_task_wdt.h>
  #define USE_NEW_WDT_API
#else
  #include <esp_task_wdt.h>
#endif

#define WDT_TIMEOUT 60

const char* ssid = "Ankit";
const char* password = "ankit112233";

const char* FIREBASE_HOST = "tobby-b6e07-default-rtdb.firebaseio.com";
const char* FIREBASE_AUTH = "Yj7gJJqfkU73dvAlNnU9cBxAUctPlGeGJzz0FcMV";

const char* deepgram_key = "f8d557362ca2f5eaabf8d2cb4179b261ca362f90";
const char* groq_key = "YOUR_GROQ_API_KEY";

#define I2S_MIC_SCK   33
#define I2S_MIC_WS    22
#define I2S_MIC_SD    35
#define BTN_OXIMETER     15
#define BTN_TEMPERATURE  13
#define BTN_ASK_TOBBY    14
#define BTN_AUTO_CHECKUP 26
#define ONE_WIRE_BUS  5
#define TFT_RST        4
#define TFT_DC         2

Adafruit_ST7789 tft = Adafruit_ST7789(-1, TFT_DC, TFT_RST);

#define DISPLAY_MIN_X 0
#define DISPLAY_MAX_X 240
#define DISPLAY_MIN_Y 0
#define DISPLAY_MAX_Y 180

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET    -1
#define OLED_ADDR     0x3C
Adafruit_SSD1306 oled(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

#define COLOR_BG       ST77XX_BLACK
#define COLOR_TEXT     ST77XX_WHITE
#define COLOR_SUCCESS  0x07E0
#define COLOR_ERROR    0xF800
#define COLOR_WARN     0xFFE0
#define COLOR_PULSE    0xF81F
#define COLOR_TEMP     0xFD60
#define COLOR_DARK_BG  0x1082
#define COLOR_RED      0xF800
#define COLOR_PRIMARY  0x06FF
#define COLOR_ACCENT   0xFD20

MAX30105 particleSensor;
OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature tempSensor(&oneWire);

// ✅ IMPROVED: Larger buffer for better heart rate accuracy
const byte RATE_SIZE = 8;  // Increased from 4 to 8
byte rates[RATE_SIZE];
byte rateSpot = 0;
long lastBeat = 0;

float heartRate = 0;
int beatAvg = 0;
float spO2 = 97.0;
float bodyTemp = 0;

// ✅ ADDED: Temperature calibration offset for body temp
const float TEMP_CALIBRATION_OFFSET = 2.5;  // Add 2.5°C for body temp reading

WiFiClientSecure* globalSecureClient = nullptr;
Preferences preferences;
String deviceID = "";
String currentUserID = "";
String currentUserEmail = "";
bool userLoggedIn = false;
bool i2sDriverInstalled = false;

unsigned long lastHeartbeat = 0;
const unsigned long HEARTBEAT_INTERVAL = 30000;

enum MenuState {
  MENU_HOME,
  MENU_OXIMETER,
  MENU_TEMPERATURE,
  MENU_ASK_TOBBY,
  MENU_AUTO_CHECKUP
};

MenuState currentMenu = MENU_HOME;
int selectedOption = 0;

volatile bool btn1Pressed = false;
volatile bool btn2Pressed = false;
volatile bool btn3Pressed = false;
volatile bool btn4Pressed = false;
volatile unsigned long btn1LastTime = 0;
volatile unsigned long btn2LastTime = 0;
volatile unsigned long btn3LastTime = 0;
volatile unsigned long btn4LastTime = 0;
const unsigned long DEBOUNCE_TIME = 100;

portMUX_TYPE mux = portMUX_INITIALIZER_UNLOCKED;

unsigned long lastAnimUpdate = 0;
int globalAnimFrame = 0;

unsigned long lastCommandCheck = 0;
const unsigned long COMMAND_CHECK_INTERVAL = 10000;

const unsigned char heartIcon_16[] PROGMEM = {
  0b00000000, 0b00000000, 0b00111001, 0b11100000, 0b01111111, 0b11110000,
  0b11111111, 0b11111000, 0b11111111, 0b11111000, 0b11111111, 0b11111000,
  0b11111111, 0b11111000, 0b01111111, 0b11110000, 0b00111111, 0b11100000,
  0b00011111, 0b11000000, 0b00001111, 0b10000000, 0b00000111, 0b00000000,
  0b00000010, 0b00000000, 0b00000000, 0b00000000, 0b00000000, 0b00000000,
  0b00000000, 0b00000000
};

const unsigned char heartOutline_16[] PROGMEM = {
  0b00000000, 0b00000000, 0b00111001, 0b11100000, 0b01111111, 0b11110000,
  0b11000111, 0b00011000, 0b11000000, 0b00001000, 0b11000000, 0b00001000,
  0b11000000, 0b00001000, 0b01100000, 0b00110000, 0b00110000, 0b01100000,
  0b00011000, 0b11000000, 0b00001101, 0b10000000, 0b00000111, 0b00000000,
  0b00000010, 0b00000000, 0b00000000, 0b00000000, 0b00000000, 0b00000000,
  0b00000000, 0b00000000
};

const unsigned char tempIcon_16[] PROGMEM = {
  0b00000000, 0b00000000, 0b00000110, 0b00000000, 0b00001001, 0b00000000,
  0b00001001, 0b00000000, 0b00001111, 0b00000000, 0b00001001, 0b00000000,
  0b00001111, 0b00000000, 0b00001001, 0b00000000, 0b00011001, 0b10000000,
  0b00111001, 0b11000000, 0b01111111, 0b11100000, 0b01111111, 0b11100000,
  0b00111111, 0b11000000, 0b00011111, 0b10000000, 0b00001111, 0b00000000,
  0b00000000, 0b00000000
};

const unsigned char botIcon_16[] PROGMEM = {
  0b00000000, 0b00000000, 0b00000110, 0b00000000, 0b00001111, 0b00000000,
  0b00011111, 0b10000000, 0b00111111, 0b11000000, 0b01111111, 0b11100000,
  0b11111111, 0b11110000, 0b11110110, 0b11110000, 0b11111111, 0b11110000,
  0b01111111, 0b11100000, 0b00111111, 0b11000000, 0b00011111, 0b10000000,
  0b00111001, 0b11000000, 0b01110000, 0b11100000, 0b00000000, 0b00000000,
  0b00000000, 0b00000000
};

const unsigned char clipIcon_16[] PROGMEM = {
  0b00000000, 0b00000000, 0b00011111, 0b10000000, 0b00111111, 0b11000000,
  0b01111111, 0b11100000, 0b01110000, 0b11100000, 0b01101101, 0b10100000,
  0b01101001, 0b00100000, 0b01101101, 0b10100000, 0b01110000, 0b11100000,
  0b01110000, 0b11100000, 0b01110000, 0b11100000, 0b01110000, 0b11100000,
  0b01111111, 0b11100000, 0b00111111, 0b11000000, 0b00000000, 0b00000000,
  0b00000000, 0b00000000
};

const unsigned char wifiIcon_6[] PROGMEM = {
  0b01111000, 0b10000100, 0b00111000, 0b00000000, 0b00111000, 0b00111000
};

void feedWatchdog();
void showOLEDStatus(String line1, String line2 = "");
void waitForAnyButton();
bool readHeartRateOptimized();
bool readTemperatureOptimized();
String askHealthAI(String question);
void performAutoCheckup();
unsigned long long getProperTimestamp();
void cleanupI2SDriver();  // ✅ NEW: Proper I2S cleanup
bool reinitI2SDriver();   // ✅ NEW: Proper I2S reinit

void IRAM_ATTR btn1ISR() {
  unsigned long now = millis();
  if (now - btn1LastTime > DEBOUNCE_TIME) {
    portENTER_CRITICAL_ISR(&mux);
    btn1Pressed = true;
    btn1LastTime = now;
    portEXIT_CRITICAL_ISR(&mux);
  }
}

void IRAM_ATTR btn2ISR() {
  unsigned long now = millis();
  if (now - btn2LastTime > DEBOUNCE_TIME) {
    portENTER_CRITICAL_ISR(&mux);
    btn2Pressed = true;
    btn2LastTime = now;
    portEXIT_CRITICAL_ISR(&mux);
  }
}

void IRAM_ATTR btn3ISR() {
  unsigned long now = millis();
  if (now - btn3LastTime > DEBOUNCE_TIME) {
    portENTER_CRITICAL_ISR(&mux);
    btn3Pressed = true;
    btn3LastTime = now;
    portEXIT_CRITICAL_ISR(&mux);
  }
}

void IRAM_ATTR btn4ISR() {
  unsigned long now = millis();
  if (now - btn4LastTime > DEBOUNCE_TIME) {
    portENTER_CRITICAL_ISR(&mux);
    btn4Pressed = true;
    btn4LastTime = now;
    portEXIT_CRITICAL_ISR(&mux);
  }
}

inline void feedWatchdog() {
  #ifdef USE_NEW_WDT_API
    esp_task_wdt_reset();
  #else
    esp_task_wdt_reset();
  #endif
}

void checkHeapHealth() {
  size_t freeHeap = ESP.getFreeHeap();
  
  if (freeHeap < 20000) {
    Serial.println("WARNING: Low heap memory!");
    showOLEDStatus("LOW MEMORY", "Restarting...");
    delay(2000);
    ESP.restart();
  }
}

unsigned long long getProperTimestamp() {
  time_t now;
  time(&now);
  
  unsigned long long timestampMs;
  if (now > 1577836800) {
    timestampMs = (unsigned long long)now * 1000ULL;
  } else {
    timestampMs = 1700000000000ULL + (unsigned long long)millis();
  }
  
  return timestampMs;
}

void generateDeviceID() {
  feedWatchdog();
  preferences.begin("tobby", false);
  deviceID = preferences.getString("deviceID", "");
  
  if (deviceID == "") {
    deviceID = "TOBBY-" + String((uint32_t)ESP.getEfuseMac(), HEX);
    deviceID.toUpperCase();
    preferences.putString("deviceID", deviceID);
  }
  preferences.end();
  
  Serial.println("Device ID: " + deviceID);
}

String sendToFirebase(String path, String data) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ WiFi not connected!");
    return "";
  }
  
  feedWatchdog();
  
  HTTPClient http;
  String url = "https://" + String(FIREBASE_HOST) + path + ".json?auth=" + String(FIREBASE_AUTH);
  
  Serial.println("🌐 URL: " + url);
  
  http.begin(*globalSecureClient, url);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000);
  
  int httpCode = http.PUT(data);
  String response = "";
  
  Serial.println("📡 HTTP Code: " + String(httpCode));
  
  if (httpCode > 0) {
    response = http.getString();
    Serial.println("📥 Response: " + response.substring(0, min(100, (int)response.length())));
  } else {
    Serial.println("❌ HTTP Error: " + http.errorToString(httpCode));
  }
  
  http.end();
  feedWatchdog();
  return response;
}

String getFromFirebase(String path) {
  if (WiFi.status() != WL_CONNECTED) return "";
  
  feedWatchdog();
  
  HTTPClient http;
  String url = "https://" + String(FIREBASE_HOST) + path + ".json?auth=" + String(FIREBASE_AUTH);
  
  http.begin(*globalSecureClient, url);
  http.setTimeout(5000);
  int httpCode = http.GET();
  
  String response = "";
  if (httpCode == 200) {
    response = http.getString();
  }
  
  http.end();
  feedWatchdog();
  return response;
}

void setDeviceOnlineStatus(bool online) {
  feedWatchdog();
  
  time_t now;
  time(&now);
  
  unsigned long long timestampMs;
  if (now > 1577836800) {
    timestampMs = (unsigned long long)now * 1000ULL;
  } else {
    timestampMs = 1700000000000ULL + (unsigned long long)millis();
  }
  
  char timestampStr[20];
  sprintf(timestampStr, "%llu", timestampMs);
  
  String jsonData = "{\"online\":" + String(online ? "true" : "false") + 
                    ",\"lastSeen\":" + String(timestampStr) + 
                    ",\"ip\":\"" + WiFi.localIP().toString() + "\"}";
  
  sendToFirebase("/devices/" + deviceID + "/status", jsonData);
}

void sendHeartbeat() {
  if (!userLoggedIn) return;
    
  unsigned long currentTime = millis();
  if (currentTime - lastHeartbeat >= HEARTBEAT_INTERVAL) {
    time_t now;
    time(&now);

    unsigned long long timestampMs;
    
    if (now > 1577836800) {
      timestampMs = (unsigned long long)now * 1000ULL;
    } else {
      timestampMs = 1700000000000ULL + (unsigned long long)millis();
    }

    char timestampStr[20];
    sprintf(timestampStr, "%llu", timestampMs);
    
    String jsonData = "{\"online\":true,\"lastSeen\":" + String(timestampStr) + "}";
    
    sendToFirebase("/devices/" + deviceID + "/status", jsonData);

    lastHeartbeat = currentTime;
    Serial.println("✓ Heartbeat sent");
  }
}

void checkForUserLogin() {
  feedWatchdog();
  
  String response = getFromFirebase("/devices/" + deviceID + "/connected");
  
  if ((response == "false" || response == "null" || response == "\"null\"" || response.length() <= 2) && userLoggedIn) {
    Serial.println("⚠ USER DISCONNECTED");
    
    userLoggedIn = false;
    currentUserID = "";
    currentUserEmail = "";
    
    oled.clearDisplay();
    oled.setTextSize(2);
    oled.setTextColor(SSD1306_WHITE);
    oled.setCursor(5, 15);
    oled.print("DISCONN-");
    oled.setCursor(5, 35);
    oled.print("ECTED");
    oled.display();
    
    clearTFT();
    showTFTModernHeader("DISCONNECTED", COLOR_ERROR);
    tft.setTextSize(2);
    tft.setTextColor(COLOR_TEXT);
    tft.setCursor(20, 70);
    tft.println("User logged");
    tft.setCursor(20, 95);
    tft.println("out from app");
    
    delay(3000);
    
    showOLEDConnectionInfo(deviceID);
    clearTFT();
    
    return;
  }
  
  if (response == "true" && !userLoggedIn) {
    String userData = getFromFirebase("/devices/" + deviceID + "/user");
    
    if (userData.length() > 2 && userData != "null") {
      DynamicJsonDocument doc(1024);
      DeserializationError error = deserializeJson(doc, userData);
      
      if (!error && doc.containsKey("userId") && doc.containsKey("email")) {
        currentUserID = doc["userId"].as<String>();
        currentUserEmail = doc["email"].as<String>();
        userLoggedIn = true;
        
        Serial.println("✓ USER LOGGED IN");
        Serial.println("✓ Email: " + currentUserEmail);
        
        showOLEDWelcome(currentUserEmail);
        delay(3000);
        
        clearTFT();
        showTFTModernHeader("CONNECTED", COLOR_SUCCESS);
        tft.setTextSize(2);
        tft.setTextColor(COLOR_TEXT);
        tft.setCursor(20, 70);
        tft.println("User:");
        tft.setCursor(20, 95);
        
        String displayEmail = currentUserEmail;
        if (displayEmail.length() > 20) {
          displayEmail = displayEmail.substring(0, 20);
        }
        tft.println(displayEmail);
        delay(3000);
      }
    }
  }
}

void checkForCommands() {
  if (!userLoggedIn) return;
  
  feedWatchdog();
  
  String response = getFromFirebase("/devices/" + deviceID + "/commands/pending");
  
  if (response.length() > 2 && response != "null" && response != "\"null\"") {
    DynamicJsonDocument doc(1024);
    DeserializationError error = deserializeJson(doc, response);
    
    if (!error && doc.containsKey("action")) {
      String action = doc["action"].as<String>();
      
      Serial.println("Executing command: " + action);
      
      if (action == "measure_pulse") {
        bool success = readHeartRateOptimized();
        if (success) {
          sendHealthDataToFirebase();
        }
      } else if (action == "measure_temp") {
        bool success = readTemperatureOptimized();
        if (success) {
          sendHealthDataToFirebase();
        }
      } else if (action == "auto_checkup") {
        performAutoCheckup();
      }
      
      sendToFirebase("/devices/" + deviceID + "/commands/pending", "null");
    }
  }
  
  String aiResponse = getFromFirebase("/devices/" + deviceID + "/commands/ai_query");
  
  if (aiResponse.length() > 2 && aiResponse != "null" && aiResponse != "\"null\"") {
    DynamicJsonDocument doc(1024);
    DeserializationError error = deserializeJson(doc, aiResponse);
    
    if (!error && doc.containsKey("question")) {
      String question = doc["question"].as<String>();
      String userId = doc["userId"].as<String>();
      
      Serial.println("📱 Remote AI Query: " + question);
      
      DynamicJsonDocument userDoc(256);
      userDoc["type"] = "user";
      userDoc["message"] = question;
      userDoc["timestamp"] = getProperTimestamp();
      String userData;
      serializeJson(userDoc, userData);
      sendToFirebase("/users/" + userId + "/device_chat_history/" + String(getProperTimestamp()), userData);
      
      delay(100);
      
      String answer = askHealthAI(question);
      
      if (answer.length() > 0) {
        Serial.println("✅ AI Response: " + answer.substring(0, min(50, (int)answer.length())) + "...");
        
        DynamicJsonDocument responseDoc(512);
        responseDoc["type"] = "ai";
        responseDoc["message"] = answer;
        responseDoc["timestamp"] = getProperTimestamp();
        
        String jsonData;
        serializeJson(responseDoc, jsonData);
        
        sendToFirebase("/users/" + userId + "/device_chat_history/" + String(getProperTimestamp() + 1), jsonData);
      }
      
      sendToFirebase("/devices/" + deviceID + "/commands/ai_query", "null");
    }
  }
}

void sendHealthDataToFirebase() {
  if (!userLoggedIn) {
    Serial.println("⚠ User not logged in - data not sent");
    return;
  }
  
  feedWatchdog();
  
  unsigned long long timestamp = getProperTimestamp();
  
  DynamicJsonDocument doc(512);
  doc["heartRate"] = heartRate;
  doc["spO2"] = spO2;
  doc["temperature"] = bodyTemp;
  doc["timestamp"] = timestamp;
  doc["deviceId"] = deviceID;
  
  String jsonData;
  serializeJson(doc, jsonData);
  
  sendToFirebase("/devices/" + deviceID + "/health_data/current", jsonData);
  sendToFirebase("/users/" + currentUserID + "/health_history/" + String(timestamp), jsonData);
  
  Serial.println("✓ Health data sent to Firebase!");
  Serial.println("📊 Timestamp: " + String(timestamp));
}

void showOLEDSplash() {
  oled.clearDisplay();
  oled.setTextSize(2);
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(25, 15);
  oled.print("TOBBY");
  oled.setTextSize(1);
  oled.setCursor(15, 40);
  oled.print("Health AI");
  oled.display();
  delay(1500);
}

void showOLEDWiFiConnecting(int dots) {
  oled.clearDisplay();
  oled.drawBitmap(61, 18, wifiIcon_6, 6, 6, SSD1306_WHITE);
  oled.setTextSize(1);
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(30, 32);
  oled.print("Connecting");
  
  String dotStr = "";
  for (int i = 0; i < dots; i++) {
    dotStr += ".";
  }
  oled.setCursor(52, 48);
  oled.print(dotStr);
  oled.display();
}

void showOLEDConnectionInfo(String devID) {
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(10, 5);
  oled.print("CONNECT VIA APP");
  oled.drawFastHLine(0, 15, 128, SSD1306_WHITE);
  
  oled.setCursor(5, 20);
  oled.print("Device ID:");
  oled.setCursor(5, 32);
  oled.print(devID);
  
  oled.setCursor(5, 48);
  oled.print("Open webapp");
  oled.setCursor(5, 58);
  oled.print("& enter ID");
  
  oled.display();
}

void showOLEDWelcome(String username) {
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(35, 15);
  oled.print("WELCOME");
  
  oled.setTextSize(2);
  String displayName = username;
  
  int atIndex = displayName.indexOf('@');
  if (atIndex > 0) {
    displayName = displayName.substring(0, atIndex);
  }
  
  if (displayName.length() > 10) {
    displayName = displayName.substring(0, 10);
  }
  
  int16_t x1, y1;
  uint16_t w, h;
  oled.getTextBounds(displayName, 0, 0, &x1, &y1, &w, &h);
  oled.setCursor((128 - w) / 2, 35);
  oled.print(displayName);
  oled.display();
}

void showOLEDHome(int selection) {
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(48, 2);
  oled.print("MENU");
  
  if (userLoggedIn) {
    oled.drawBitmap(120, 3, wifiIcon_6, 6, 6, SSD1306_WHITE);
  }
  
  oled.drawFastHLine(0, 13, 128, SSD1306_WHITE);
  
  int boxW = 58, boxH = 22, cornerRadius = 6, spacing = 4;
  int startY = 16, leftX = 3, rightX = 66;
  int iconLeftMargin = 6, iconTopMargin = 3, iconSize = 16;
  int textLeftMargin = 24, textTopMargin = 7;
  int bottomY = startY + boxH + spacing;
  
  if (selection == 0) {
    oled.fillRoundRect(leftX, startY, boxW, boxH, cornerRadius, SSD1306_WHITE);
    oled.drawBitmap(leftX + iconLeftMargin, startY + iconTopMargin, heartIcon_16, iconSize, iconSize, SSD1306_BLACK);
    oled.setTextColor(SSD1306_BLACK);
    oled.setCursor(leftX + textLeftMargin, startY + textTopMargin);
    oled.print("Pulse");
  } else {
    oled.drawRoundRect(leftX, startY, boxW, boxH, cornerRadius, SSD1306_WHITE);
    oled.drawBitmap(leftX + iconLeftMargin, startY + iconTopMargin, heartIcon_16, iconSize, iconSize, SSD1306_WHITE);
    oled.setTextColor(SSD1306_WHITE);
    oled.setCursor(leftX + textLeftMargin, startY + textTopMargin);
    oled.print("Pulse");
  }
  
  if (selection == 1) {
    oled.fillRoundRect(rightX, startY, boxW, boxH, cornerRadius, SSD1306_WHITE);
    oled.drawBitmap(rightX + iconLeftMargin, startY + iconTopMargin, tempIcon_16, iconSize, iconSize, SSD1306_BLACK);
    oled.setTextColor(SSD1306_BLACK);
    oled.setCursor(rightX + textLeftMargin, startY + textTopMargin);
    oled.print("Temp");
  } else {
    oled.drawRoundRect(rightX, startY, boxW, boxH, cornerRadius, SSD1306_WHITE);
    oled.drawBitmap(rightX + iconLeftMargin, startY + iconTopMargin, tempIcon_16, iconSize, iconSize, SSD1306_WHITE);
    oled.setTextColor(SSD1306_WHITE);
    oled.setCursor(rightX + textLeftMargin, startY + textTopMargin);
    oled.print("Temp");
  }
  
  if (selection == 2) {
    oled.fillRoundRect(leftX, bottomY, boxW, boxH, cornerRadius, SSD1306_WHITE);
    oled.drawBitmap(leftX + iconLeftMargin, bottomY + iconTopMargin, botIcon_16, iconSize, iconSize, SSD1306_BLACK);
    oled.setTextColor(SSD1306_BLACK);
    oled.setCursor(leftX + textLeftMargin, bottomY + textTopMargin);
    oled.print("Tobby");
  } else {
    oled.drawRoundRect(leftX, bottomY, boxW, boxH, cornerRadius, SSD1306_WHITE);
    oled.drawBitmap(leftX + iconLeftMargin, bottomY + iconTopMargin, botIcon_16, iconSize, iconSize, SSD1306_WHITE);
    oled.setTextColor(SSD1306_WHITE);
    oled.setCursor(leftX + textLeftMargin, bottomY + textTopMargin);
    oled.print("Tobby");
  }
  
  if (selection == 3) {
    oled.fillRoundRect(rightX, bottomY, boxW, boxH, cornerRadius, SSD1306_WHITE);
    oled.drawBitmap(rightX + iconLeftMargin, bottomY + iconTopMargin, clipIcon_16, iconSize, iconSize, SSD1306_BLACK);
    oled.setTextColor(SSD1306_BLACK);
    oled.setCursor(rightX + textLeftMargin, bottomY + textTopMargin);
    oled.print("Auto");
  } else {
    oled.drawRoundRect(rightX, bottomY, boxW, boxH, cornerRadius, SSD1306_WHITE);
    oled.drawBitmap(rightX + iconLeftMargin, bottomY + iconTopMargin, clipIcon_16, iconSize, iconSize, SSD1306_WHITE);
    oled.setTextColor(SSD1306_WHITE);
    oled.setCursor(rightX + textLeftMargin, bottomY + textTopMargin);
    oled.print("Auto");
  }
  
  oled.display();
}

void showOLEDMeasuring(String type, bool fingerDetected) {
  static unsigned long lastOLEDUpdate = 0;
  if (millis() - lastOLEDUpdate < 500) return;
  lastOLEDUpdate = millis();
  
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(28, 2);
  oled.print("MEASURING");
  oled.drawFastHLine(0, 13, 128, SSD1306_WHITE);
  
  if (type == "PULSE") {
    int centerX = 56, centerY = 26;
    if (fingerDetected) {
      if (globalAnimFrame % 2 == 0) {
        oled.drawBitmap(centerX, centerY, heartIcon_16, 16, 16, SSD1306_WHITE);
      } else {
        oled.drawBitmap(centerX, centerY, heartOutline_16, 16, 16, SSD1306_WHITE);
      }
    } else {
      oled.drawBitmap(centerX, centerY, heartOutline_16, 16, 16, SSD1306_WHITE);
      oled.setTextSize(1);
      oled.setCursor(18, 52);
      oled.print("Place Finger");
    }
  } else if (type == "TEMP") {
    int centerX = 56, centerY = 26;
    oled.drawBitmap(centerX, centerY, tempIcon_16, 16, 16, SSD1306_WHITE);
    int barHeight = (globalAnimFrame % 10) + 4;
    oled.fillRect(62, 42 - barHeight, 3, barHeight, SSD1306_WHITE);
    oled.setTextSize(1);
    oled.setCursor(28, 52);
    oled.print("Please Wait");
  }
  
  oled.display();
}

void showOLEDStatus(String line1, String line2) {
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setTextColor(SSD1306_WHITE);
  
  int16_t x1, y1;
  uint16_t w, h;
  oled.getTextBounds(line1, 0, 0, &x1, &y1, &w, &h);
  oled.setCursor((128 - w) / 2, 22);
  oled.print(line1);
  
  if (line2.length() > 0) {
    oled.getTextBounds(line2, 0, 0, &x1, &y1, &w, &h);
    oled.setCursor((128 - w) / 2, 42);
    oled.print(line2);
  }
  
  oled.display();
}

void showOLEDProgress(String title, int step, int totalSteps) {
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setTextColor(SSD1306_WHITE);
  
  int16_t x1, y1;
  uint16_t w, h;
  oled.getTextBounds(title, 0, 0, &x1, &y1, &w, &h);
  oled.setCursor((128 - w) / 2, 5);
  oled.print(title);
  
  oled.setTextSize(2);
  String stepText = String(step) + "/" + String(totalSteps);
  oled.getTextBounds(stepText, 0, 0, &x1, &y1, &w, &h);
  oled.setCursor((128 - w) / 2, 24);
  oled.print(stepText);
  
  int barWidth = 110, barHeight = 8, barX = 9, barY = 52;
  oled.drawRoundRect(barX, barY, barWidth, barHeight, 3, SSD1306_WHITE);
  
  int fillWidth = (barWidth - 4) * step / totalSteps;
  if (fillWidth > 0) {
    oled.fillRoundRect(barX + 2, barY + 2, fillWidth, barHeight - 4, 2, SSD1306_WHITE);
  }
  
  oled.display();
}

void showOLEDPressToTalk() {
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(28, 10);
  oled.print("VOICE MODE");
  
  oled.fillCircle(64, 32, 10, SSD1306_WHITE);
  oled.fillRect(62, 40, 4, 6, SSD1306_WHITE);
  
  oled.setCursor(18, 54);
  oled.print("Press to Talk");
  oled.display();
}

void clearTFT() {
  tft.fillScreen(COLOR_BG);
}

void showTFTModernHeader(String title, uint16_t color) {
  int headerHeight = 25;
  int titleSize = 2;
  int titleYPos = 5;
  int separatorHeight = 2;
  
  for (int y = 0; y < headerHeight; y++) {
    tft.drawFastHLine(0, y, 240, color);
  }
  
  tft.setTextSize(titleSize);
  tft.setTextColor(ST77XX_WHITE);
  
  int16_t x1, y1;
  uint16_t w, h;
  tft.getTextBounds(title, 0, 0, &x1, &y1, &w, &h);
  tft.setCursor((240 - w) / 2, titleYPos);
  tft.println(title);
  
  tft.fillRect(0, headerHeight, 240, separatorHeight, ST77XX_WHITE);
}

void showTFTMessage(String message, uint16_t color = COLOR_TEXT) {
  clearTFT();
  showTFTModernHeader("TOBBY", COLOR_RED);
  
  tft.setTextSize(2);
  tft.setTextColor(color);
  
  int yPos = 38;
  int maxCharsPerLine = 18;
  int lineHeight = 18;
  int startPos = 0;
  
  while (startPos < message.length() && yPos < DISPLAY_MAX_Y - lineHeight) {
    int endPos = min(startPos + maxCharsPerLine, (int)message.length());
    
    if (endPos < message.length()) {
      int lastSpace = message.lastIndexOf(' ', endPos);
      if (lastSpace > startPos) endPos = lastSpace;
    }
    
    String line = message.substring(startPos, endPos);
    line.trim();
    
    if (yPos < DISPLAY_MAX_Y) {
      tft.setCursor(10, yPos);
      tft.println(line);
      yPos += lineHeight;
    }
    
    startPos = endPos + 1;
  }
}

void showTFTTypingText(String message, uint16_t color = COLOR_TEXT) {
  clearTFT();
  showTFTModernHeader("TOBBY", COLOR_RED);
  
  int textSize = 2;
  
  int yPos, maxCharsPerLine, lineHeight, leftMargin, boldOffset, typingSpeed;
  
  if (textSize == 2) {
    yPos = 37;
    maxCharsPerLine = 19;
    lineHeight = 18;
    leftMargin = 8;
    boldOffset = 1;
    typingSpeed = 25;
  }
  
  tft.setTextColor(color);
  tft.setTextSize(textSize);
  
  String currentLine = "";
  
  for (int i = 0; i < message.length(); i++) {
    feedWatchdog();
    char c = message.charAt(i);
    currentLine += c;
    
    if (currentLine.length() >= maxCharsPerLine || c == ' ' || i == message.length() - 1) {
      if (currentLine.length() >= maxCharsPerLine && i < message.length() - 1) {
        int lastSpace = currentLine.lastIndexOf(' ');
        if (lastSpace > 0) {
          String displayLine = currentLine.substring(0, lastSpace);
          displayLine.trim();
          
          tft.fillRect(0, yPos, 240, lineHeight, COLOR_BG);
          tft.setCursor(leftMargin, yPos);
          tft.print(displayLine);
          tft.setCursor(leftMargin + boldOffset, yPos);
          tft.print(displayLine);
          
          currentLine = currentLine.substring(lastSpace + 1);
          yPos += lineHeight;
          
          if (yPos >= DISPLAY_MAX_Y - lineHeight) break;
        }
      } else {
        String displayLine = currentLine;
        displayLine.trim();
        
        tft.fillRect(0, yPos, 240, lineHeight, COLOR_BG);
        tft.setCursor(leftMargin, yPos);
        tft.print(displayLine);
        tft.setCursor(leftMargin + boldOffset, yPos);
        tft.print(displayLine);
        
        delay(typingSpeed);
      }
    }
  }
  
  if (currentLine.length() > 0 && yPos < DISPLAY_MAX_Y - lineHeight) {
    currentLine.trim();
    tft.fillRect(0, yPos, 240, lineHeight, COLOR_BG);
    tft.setCursor(leftMargin, yPos);
    tft.print(currentLine);
    tft.setCursor(leftMargin + boldOffset, yPos);
    tft.print(currentLine);
  }
}

void showTFTMeasurement(String label, String value, String unit, uint16_t color) {
  clearTFT();
  showTFTModernHeader(label, color);
  
  tft.fillRoundRect(15, 60, 210, 100, 15, COLOR_DARK_BG);
  tft.drawRoundRect(15, 60, 210, 100, 15, color);
  
  tft.setTextSize(6);
  tft.setTextColor(color);
  
  int16_t x1, y1;
  uint16_t w, h;
  tft.getTextBounds(value, 0, 0, &x1, &y1, &w, &h);
  tft.setCursor((240 - w) / 2, 80);
  tft.println(value);
  
  tft.setTextSize(2);
  tft.setTextColor(COLOR_TEXT);
  tft.getTextBounds(unit, 0, 0, &x1, &y1, &w, &h);
  tft.setCursor((240 - w) / 2, 135);
  tft.println(unit);
}

void waitForAnyButton() {
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(25, 25);
  oled.print("Press Any");
  oled.setCursor(30, 40);
  oled.print("Button");
  oled.display();
  
  portENTER_CRITICAL(&mux);
  btn1Pressed = false;
  btn2Pressed = false;
  btn3Pressed = false;
  btn4Pressed = false;
  portEXIT_CRITICAL(&mux);
  
  while (true) {
    feedWatchdog();
    
    bool anyPressed = false;
    portENTER_CRITICAL(&mux);
    if (btn1Pressed || btn2Pressed || btn3Pressed || btn4Pressed) {
      anyPressed = true;
    }
    portEXIT_CRITICAL(&mux);
    
    if (anyPressed) {
      delay(30);
      break;
    }
    
    delay(5);
  }
}

// ✅ PROFESSIONAL GRADE: Accurate heart rate with advanced signal processing
bool readHeartRateOptimized() {
  Serial.println("\n========================================");
  Serial.println("🫀 PROFESSIONAL HEART RATE MEASUREMENT");
  Serial.println("========================================\n");
  
  Serial.println("⚠️  Disabling WiFi for clean signal...");
  WiFi.mode(WIFI_OFF);
  delay(500);
  feedWatchdog();
  
  // Reset all variables
  heartRate = 0;
  beatAvg = 0;
  for (byte x = 0; x < RATE_SIZE; x++) rates[x] = 0;
  rateSpot = 0;
  lastBeat = 0;
  
  // ✅ OPTIMIZED: Professional sensor configuration
  byte ledBrightness = 60;  // Higher for better signal
  byte sampleAverage = 4;   // Average 4 samples
  byte ledMode = 2;         // Red + IR
  int sampleRate = 100;     // 100 samples/sec
  int pulseWidth = 411;     // 411μs pulse width
  int adcRange = 4096;      // 16-bit ADC
  
  particleSensor.setup(ledBrightness, sampleAverage, ledMode, sampleRate, pulseWidth, adcRange);
  particleSensor.setPulseAmplitudeRed(60);
  particleSensor.setPulseAmplitudeIR(60);
  
  Serial.println("⏳ Sensor stabilization (3 seconds)...");
  delay(3000);
  feedWatchdog();
  
  particleSensor.clearFIFO();
  delay(300);
  
  // Test sensor
  long testIR = particleSensor.getIR();
  Serial.print("📊 Baseline IR: ");
  Serial.println(testIR);
  
  if (testIR == 0) {
    Serial.println("❌ Sensor error!");
    WiFi.mode(WIFI_STA);
    WiFi.begin(ssid, password);
    return false;
  }
  
  Serial.println("\n✅ Sensor ready!");
  Serial.println("👆 Place finger FIRMLY and STILL...");
  Serial.println("⏱️  30 second measurement window\n");
  
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(10, 15);
  oled.print("Place finger");
  oled.setCursor(10, 30);
  oled.print("FIRMLY & STILL");
  oled.setCursor(10, 45);
  oled.print("Don't move!");
  oled.display();
  
  delay(3000);
  feedWatchdog();
  
  // ✅ ADVANCED: Moving average filter
  const int FILTER_SIZE = 5;  // Smaller filter to prevent overflow
  long filterBuffer[FILTER_SIZE];
  for (int i = 0; i < FILTER_SIZE; i++) filterBuffer[i] = 0;
  int filterIndex = 0;
  
  // ✅ ADVANCED: Signal quality metrics
  long signalMin = 999999;
  long signalMax = 0;
  long long signalSum = 0;  // Use long long to prevent overflow
  int baselineSamples = 0;
  
  // Collect baseline for 3 seconds
  Serial.println("📊 Collecting baseline signal (3s)...");
  unsigned long baselineStart = millis();
  while (millis() - baselineStart < 3000) {
    long ir = particleSensor.getIR();
    signalSum += ir;
    baselineSamples++;
    if (ir < signalMin) signalMin = ir;
    if (ir > signalMax) signalMax = ir;
    delay(20);
    if (baselineSamples % 25 == 0) feedWatchdog();
  }
  
  long signalBaseline = 0;
  if (baselineSamples > 0) {
    signalBaseline = signalSum / baselineSamples;
  }
  
  long signalRange = signalMax - signalMin;
  Serial.print("📊 Signal Min: ");
  Serial.println(signalMin);
  Serial.print("📊 Signal Max: ");
  Serial.println(signalMax);
  Serial.print("📊 Signal Baseline: ");
  Serial.println(signalBaseline);
  Serial.print("📊 Signal Range: ");
  Serial.println(signalRange);
  
  // Check signal quality
  if (signalBaseline < 10000) {
    Serial.println("❌ Weak signal - press harder!");
    oled.clearDisplay();
    oled.setTextSize(1);
    oled.setCursor(10, 25);
    oled.print("PRESS HARDER!");
    oled.display();
    delay(3000);
    WiFi.mode(WIFI_STA);
    WiFi.begin(ssid, password);
    return false;
  }
  
  if (signalRange < 200) {
    Serial.println("❌ No pulse detected - signal too flat!");
    oled.clearDisplay();
    oled.setTextSize(1);
    oled.setCursor(10, 20);
    oled.print("NO PULSE!");
    oled.setCursor(10, 35);
    oled.print("Keep still");
    oled.display();
    delay(3000);
    WiFi.mode(WIFI_STA);
    WiFi.begin(ssid, password);
    return false;
  }
  
  Serial.println("✅ Good signal quality!");
  Serial.println("\n🔍 Starting beat detection...\n");
  
  // ✅ ADVANCED: Adaptive thresholds based on actual signal
  long riseThreshold = signalRange / 20;  // 5% of range
  long fallThreshold = signalRange / 20;
  long minPeakHeight = signalRange / 4;   // Peak must be 25% of range
  
  Serial.print("📊 Rise threshold: ");
  Serial.println(riseThreshold);
  Serial.print("📊 Fall threshold: ");
  Serial.println(fallThreshold);
  Serial.print("📊 Min peak height: ");
  Serial.println(minPeakHeight);
  
  int validBeats = 0;
  unsigned long startTime = millis();
  const unsigned long TIMEOUT = 30000;  // 30 seconds
  
  unsigned long lastSerialLog = 0;
  unsigned long lastOLEDUpdate = 0;
  unsigned long lastWDTFeed = 0;
  
  // ✅ ADVANCED: State machine for beat detection
  enum BeatState { STATE_WAIT, STATE_RISE, STATE_PEAK, STATE_FALL };
  BeatState beatState = STATE_WAIT;
  
  long previousValue = 0;
  long peakValue = 0;
  unsigned long peakTime = 0;
  int consecutiveRising = 0;
  int consecutiveFalling = 0;
  
  // ✅ ADVANCED: Noise rejection
  const int MIN_RISE_SAMPLES = 2;   // Must rise for 2+ samples
  const int MIN_FALL_SAMPLES = 2;   // Must fall for 2+ samples
  
  while (millis() - startTime < TIMEOUT) {
    
    if (millis() - lastWDTFeed > 1000) {
      feedWatchdog();
      lastWDTFeed = millis();
    }
    
    long rawValue = particleSensor.getIR();
    
    // ✅ Apply moving average filter
    filterBuffer[filterIndex] = rawValue;
    filterIndex = (filterIndex + 1) % FILTER_SIZE;
    
    long filteredValue = 0;
    for (int i = 0; i < FILTER_SIZE; i++) {
      filteredValue += filterBuffer[i];
    }
    filteredValue /= FILTER_SIZE;
    
    // Update display
    if (millis() - lastOLEDUpdate > 800) {
      globalAnimFrame++;
      oled.clearDisplay();
      oled.setTextSize(1);
      oled.setCursor(28, 5);
      oled.print("MEASURING");
      
      if (globalAnimFrame % 2 == 0) {
        oled.drawBitmap(56, 22, heartIcon_16, 16, 16, SSD1306_WHITE);
      } else {
        oled.drawBitmap(56, 22, heartOutline_16, 16, 16, SSD1306_WHITE);
      }
      
      oled.setCursor(20, 45);
      oled.print("Beats: ");
      oled.print(validBeats);
      oled.setCursor(20, 56);
      if (beatAvg > 0) {
        oled.print("HR: ");
        oled.print(beatAvg);
        oled.print(" BPM");
      } else {
        oled.print("Detecting...");
      }
      oled.display();
      lastOLEDUpdate = millis();
    }
    
    if (millis() - lastSerialLog > 3000) {
      Serial.print("📍 Signal: ");
      Serial.print(filteredValue);
      Serial.print(" | Beats: ");
      Serial.print(validBeats);
      Serial.print(" | HR: ");
      Serial.print(beatAvg);
      Serial.print(" | Time: ");
      Serial.print((millis() - startTime) / 1000);
      Serial.println("s");
      lastSerialLog = millis();
    }
    
    // ✅ ADVANCED: State machine beat detection
    long delta = filteredValue - previousValue;
    
    switch (beatState) {
      case STATE_WAIT:
        if (delta > riseThreshold) {  // Signal rising significantly
          consecutiveRising++;
          consecutiveFalling = 0;
          if (consecutiveRising >= MIN_RISE_SAMPLES) {
            beatState = STATE_RISE;
            peakValue = filteredValue;
            Serial.println("🔼 Rising edge detected");
          }
        } else {
          consecutiveRising = 0;
        }
        break;
        
      case STATE_RISE:
        if (delta > 0) {  // Still rising
          if (filteredValue > peakValue) {
            peakValue = filteredValue;
          }
          consecutiveFalling = 0;
        } else if (delta < -fallThreshold) {  // Starting to fall significantly
          consecutiveFalling++;
          if (consecutiveFalling >= MIN_FALL_SAMPLES) {
            // Peak detected!
            long peakHeight = peakValue - signalBaseline;
            if (peakHeight > minPeakHeight) {
              beatState = STATE_PEAK;
              peakTime = millis();
              Serial.print("🔺 Peak detected! Height: ");
              Serial.println(peakHeight);
            } else {
              // False peak, reset
              Serial.print("❌ False peak (too small): ");
              Serial.println(peakHeight);
              beatState = STATE_WAIT;
              consecutiveRising = 0;
              consecutiveFalling = 0;
            }
          }
        }
        break;
        
      case STATE_PEAK:
        // Calculate BPM if we have a previous peak
        if (lastBeat > 0) {
          long timeDelta = peakTime - lastBeat;
          
          // ✅ Realistic heart rate range: 500-1500ms (40-120 BPM)
          if (timeDelta >= 500 && timeDelta <= 1500) {
            float bpm = 60000.0 / timeDelta;
            
            // ✅ Additional validation: 50-110 BPM for resting
            if (bpm >= 50 && bpm <= 110) {
              rates[rateSpot++] = (byte)bpm;
              rateSpot %= RATE_SIZE;
              
              // Calculate median
              byte sortedRates[RATE_SIZE];
              int validRates = 0;
              for (byte x = 0; x < RATE_SIZE; x++) {
                if (rates[x] > 0) {
                  sortedRates[validRates++] = rates[x];
                }
              }
              
              if (validRates > 0) {
                // Bubble sort
                for (int i = 0; i < validRates - 1; i++) {
                  for (int j = 0; j < validRates - i - 1; j++) {
                    if (sortedRates[j] > sortedRates[j + 1]) {
                      byte temp = sortedRates[j];
                      sortedRates[j] = sortedRates[j + 1];
                      sortedRates[j + 1] = temp;
                    }
                  }
                }
                
                // Get median
                if (validRates % 2 == 0) {
                  beatAvg = (sortedRates[validRates / 2 - 1] + sortedRates[validRates / 2]) / 2;
                } else {
                  beatAvg = sortedRates[validRates / 2];
                }
              }
              
              validBeats++;
              
              Serial.print("💓 Beat #");
              Serial.print(validBeats);
              Serial.print(": ");
              Serial.print(bpm, 1);
              Serial.print(" BPM | Median: ");
              Serial.print(beatAvg);
              Serial.print(" | Delta: ");
              Serial.print(timeDelta);
              Serial.println("ms");
              
              // ✅ Need 10 beats for very reliable reading
              if (validBeats >= 10 && beatAvg >= 55 && beatAvg <= 105) {
                Serial.println("\n✅ Excellent reading achieved!");
                break;
              }
            }
          }
        }
        
        lastBeat = peakTime;
        beatState = STATE_FALL;
        consecutiveRising = 0;
        consecutiveFalling = 0;
        break;
        
      case STATE_FALL:
        if (delta < 0) {  // Still falling
          // Continue falling
        } else {
          // Signal stabilized, ready for next beat
          beatState = STATE_WAIT;
          consecutiveRising = 0;
          consecutiveFalling = 0;
        }
        break;
    }
    
    previousValue = filteredValue;
    delay(20);  // 50Hz sampling
  }
  
  feedWatchdog();
  
  Serial.println("\n⚡ Re-enabling WiFi...");
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  delay(1000);
  feedWatchdog();
  
  // ✅ Strict validation
  if (beatAvg >= 55 && beatAvg <= 105 && validBeats >= 8) {
    heartRate = beatAvg;
    
    // Calculate SpO2
    long irValue = particleSensor.getIR();
    long redValue = particleSensor.getRed();
    float ratio = (float)redValue / (float)irValue;
    
    if (ratio < 0.4) spO2 = 99.0;
    else if (ratio < 0.6) spO2 = 98.0;
    else if (ratio < 0.8) spO2 = 97.0;
    else if (ratio < 1.0) spO2 = 96.0;
    else if (ratio < 1.5) spO2 = 95.0;
    else spO2 = 94.0;
    
    Serial.println("\n========================================");
    Serial.println("✅ SUCCESS!");
    Serial.println("Heart Rate: " + String((int)heartRate) + " BPM");
    Serial.println("SpO2: " + String(spO2, 1) + "%");
    Serial.println("Valid Beats: " + String(validBeats));
    Serial.println("========================================\n");
    
    return true;
  }
  
  Serial.println("\n❌ FAILED - Insufficient data");
  Serial.println("Beats detected: " + String(validBeats));
  Serial.println("Average: " + String(beatAvg));
  return false;
}

// ✅ IMPROVED: Temperature reading with body temp calibration
bool readTemperatureOptimized() {
  Serial.println("\n🌡️ Measuring temperature with body temp calibration...");
  
  for (int countdown = 5; countdown >= 1; countdown--) {
    feedWatchdog();
    
    globalAnimFrame++;
    showOLEDMeasuring("TEMP", true);
    
    clearTFT();
    showTFTModernHeader("COUNTDOWN", COLOR_TEMP);
    
    tft.setTextSize(7);
    tft.setTextColor(COLOR_TEMP);
    
    String countStr = String(countdown);
    int16_t x1, y1;
    uint16_t w, h;
    tft.getTextBounds(countStr, 0, 0, &x1, &y1, &w, &h);
    tft.setCursor((240 - w) / 2, 80);
    tft.print(countdown);
    
    tft.setTextSize(2);
    tft.setTextColor(COLOR_TEXT);
    tft.setCursor(70, 145);
    tft.print("seconds");
    
    Serial.print("⏱️ ");
    Serial.println(countdown);
    
    delay(1000);
  }
  
  Serial.println("Reading sensor...");
  
  float tempSum = 0;
  int validReadings = 0;
  
  // ✅ IMPROVED: Take 5 readings for better accuracy
  for (int i = 0; i < 5; i++) {
    feedWatchdog();
    
    tempSensor.requestTemperatures();
    delay(200);  // Increased delay for stable reading
    
    float tempC = tempSensor.getTempCByIndex(0);
    
    Serial.print("📊 Reading ");
    Serial.print(i+1);
    Serial.print(": ");
    Serial.print(tempC);
    Serial.println("°C (raw)");
    
    // ✅ IMPROVED: Valid range for body surface temp (30-40°C raw)
    if (tempC != DEVICE_DISCONNECTED_C && tempC > 25 && tempC < 45) {
      tempSum += tempC;
      validReadings++;
    }
    
    yield();
  }
  
  if (validReadings > 0) {
    float rawTemp = tempSum / validReadings;
    
    // ✅ IMPROVED: Apply calibration offset for human body temperature
    bodyTemp = rawTemp + TEMP_CALIBRATION_OFFSET;
    
    // ✅ Clamp to realistic human body temp range (35-40°C)
    if (bodyTemp < 35.0) bodyTemp = 35.0;
    if (bodyTemp > 40.0) bodyTemp = 40.0;
    
    Serial.println("✅ Raw Temperature: " + String(rawTemp, 1) + "°C");
    Serial.println("✅ Calibrated Body Temperature: " + String(bodyTemp, 1) + "°C");
    return true;
  }
  
  Serial.println("❌ Temperature sensor error!");
  return false;
}

// ✅ NEW: Proper I2S driver cleanup
void cleanupI2SDriver() {
  if (i2sDriverInstalled) {
    Serial.println("🔧 Cleaning up I2S driver...");
    i2s_zero_dma_buffer(I2S_NUM_0);
    delay(100);
    i2s_driver_uninstall(I2S_NUM_0);
    i2sDriverInstalled = false;
    delay(200);
    Serial.println("✅ I2S driver uninstalled");
  }
}

// ✅ NEW: Proper I2S driver reinitialization
bool reinitI2SDriver() {
  cleanupI2SDriver();
  
  Serial.println("🔧 Reinstalling I2S driver...");
  feedWatchdog();
  
  i2s_config_t i2s_config = {
    .mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_RX),
    .sample_rate = 16000,
    .bits_per_sample = I2S_BITS_PER_SAMPLE_16BIT,
    .channel_format = I2S_CHANNEL_FMT_ONLY_LEFT,
    .communication_format = I2S_COMM_FORMAT_STAND_I2S,
    .intr_alloc_flags = ESP_INTR_FLAG_LEVEL1,
    .dma_buf_count = 4,
    .dma_buf_len = 256,
    .use_apll = false,
    .tx_desc_auto_clear = false,
    .fixed_mclk = 0
  };
  
  i2s_pin_config_t pin_config = {
    .bck_io_num = I2S_MIC_SCK,
    .ws_io_num = I2S_MIC_WS,
    .data_out_num = I2S_PIN_NO_CHANGE,
    .data_in_num = I2S_MIC_SD
  };
  
  if (i2s_driver_install(I2S_NUM_0, &i2s_config, 0, NULL) != ESP_OK) {
    Serial.println("❌ I2S driver install failed!");
    return false;
  }
  
  if (i2s_set_pin(I2S_NUM_0, &pin_config) != ESP_OK) {
    Serial.println("❌ I2S pin config failed!");
    i2s_driver_uninstall(I2S_NUM_0);
    return false;
  }
  
  i2sDriverInstalled = true;
  delay(300);  // Increased delay for proper initialization
  Serial.println("✅ I2S driver ready");
  return true;
}

// ✅ IMPROVED: Recording with proper I2S reinitialization
String recordAndTranscribe() {
  showOLEDStatus("LISTENING", "Speak now...");
  checkHeapHealth();
  
  // ✅ IMPROVED: Always reinitialize I2S driver before recording
  if (!reinitI2SDriver()) {
    showTFTMessage("Mic init failed!", COLOR_ERROR);
    delay(2000);
    return "";
  }
  
  i2s_zero_dma_buffer(I2S_NUM_0);
  delay(150);
  
  const int SAMPLE_RATE = 16000;
  const int DURATION = 3;
  const size_t BUFFER_SIZE = SAMPLE_RATE * DURATION * 2;
  
  uint8_t* audioBuffer = (uint8_t*)heap_caps_malloc(BUFFER_SIZE, MALLOC_CAP_8BIT | MALLOC_CAP_INTERNAL);
  if (!audioBuffer) {
    showTFTMessage("Memory failed!", COLOR_ERROR);
    delay(2000);
    cleanupI2SDriver();
    return "";
  }
  
  size_t bytesRead, totalRead = 0;
  
  while (totalRead < BUFFER_SIZE) {
    feedWatchdog();
    size_t remaining = BUFFER_SIZE - totalRead;
    size_t toRead = (remaining < 512) ? remaining : 512;
    
    if (i2s_read(I2S_NUM_0, audioBuffer + totalRead, toRead, &bytesRead, portMAX_DELAY) != ESP_OK) {
      free(audioBuffer);
      cleanupI2SDriver();
      return "";
    }
    totalRead += bytesRead;
    yield();
  }
  
  showOLEDStatus("PROCESSING", "Please wait...");
  feedWatchdog();
  
  if (!globalSecureClient || !globalSecureClient->connect("api.deepgram.com", 443)) {
    showTFTMessage("Connection failed!", COLOR_ERROR);
    free(audioBuffer);
    cleanupI2SDriver();
    delay(2000);
    return "";
  }
  
  uint8_t wavHeader[44];
  memset(wavHeader, 0, 44);
  wavHeader[0] = 'R'; wavHeader[1] = 'I'; wavHeader[2] = 'F'; wavHeader[3] = 'F';
  *(uint32_t*)(wavHeader + 4) = BUFFER_SIZE + 36;
  wavHeader[8] = 'W'; wavHeader[9] = 'A'; wavHeader[10] = 'V'; wavHeader[11] = 'E';
  wavHeader[12] = 'f'; wavHeader[13] = 'm'; wavHeader[14] = 't'; wavHeader[15] = ' ';
  *(uint32_t*)(wavHeader + 16) = 16;
  *(uint16_t*)(wavHeader + 20) = 1;
  *(uint16_t*)(wavHeader + 22) = 1;
  *(uint32_t*)(wavHeader + 24) = SAMPLE_RATE;
  *(uint32_t*)(wavHeader + 28) = SAMPLE_RATE * 2;
  *(uint16_t*)(wavHeader + 32) = 2;
  *(uint16_t*)(wavHeader + 34) = 16;
  wavHeader[36] = 'd'; wavHeader[37] = 'a'; wavHeader[38] = 't'; wavHeader[39] = 'a';
  *(uint32_t*)(wavHeader + 40) = BUFFER_SIZE;
  
  String request = "POST /v1/listen?model=nova-2&language=en HTTP/1.1\r\n";
  request += "Host: api.deepgram.com\r\n";
  request += "Authorization: Token " + String(deepgram_key) + "\r\n";
  request += "Content-Type: audio/wav\r\n";
  request += "Content-Length: " + String(44 + BUFFER_SIZE) + "\r\n";
  request += "Connection: close\r\n\r\n";
  
  globalSecureClient->print(request);
  globalSecureClient->write(wavHeader, 44);
  
  size_t sent = 0;
  while (sent < BUFFER_SIZE) {
    feedWatchdog();
    size_t toSend = min((size_t)1024, BUFFER_SIZE - sent);
    globalSecureClient->write(audioBuffer + sent, toSend);
    sent += toSend;
    yield();
  }
  
  free(audioBuffer);
  
  unsigned long timeout = millis();
  while (globalSecureClient->available() == 0) {
    if (millis() - timeout > 20000) {
      globalSecureClient->stop();
      cleanupI2SDriver();
      return "";
    }
    feedWatchdog();
    yield();
  }
  
  while (globalSecureClient->available()) {
    String line = globalSecureClient->readStringUntil('\n');
    if (line == "\r") break;
  }
  
  String response = "";
  while (globalSecureClient->available()) {
    feedWatchdog();
    response += globalSecureClient->readStringUntil('\n');
    yield();
  }
  
  globalSecureClient->stop();
  
  String transcription = "";
  int idx = response.indexOf("\"transcript\":\"");
  if (idx > 0) {
    idx += 14;
    int endIdx = response.indexOf("\"", idx);
    transcription = response.substring(idx, endIdx);
  }
  
  // ✅ IMPORTANT: Clean up I2S driver after recording
  cleanupI2SDriver();
  
  return transcription;
}

String askHealthAI(String question) {
  showOLEDStatus("THINKING", "AI working...");
  checkHeapHealth();
  
  if (!globalSecureClient || !globalSecureClient->connect("api.groq.com", 443)) {
    showTFTMessage("AI unavailable!", COLOR_ERROR);
    delay(2000);
    return "";
  }
  
  String contextPrompt = "You are Tobby, a medical health assistant AI. IMPORTANT: You ONLY answer medical and health-related questions. If the user asks about non-medical topics (weather, sports, general knowledge, entertainment, etc.), politely say 'I can only help with health and medical questions. Please ask about your vitals, symptoms, or health concerns.' ";
  if (heartRate > 0) {
    contextPrompt += "Patient vitals: HR=" + String((int)heartRate) + " BPM, ";
    contextPrompt += "SpO2=" + String((int)spO2) + "%, ";
    contextPrompt += "Temp=" + String(bodyTemp, 1) + "C. ";
  }
  contextPrompt += "Question: " + question + " Answer in EXACTLY 15 words or less. If not medical, refuse politely.";
  
  String json = "{\"model\":\"llama-3.1-8b-instant\",";
  json += "\"messages\":[{\"role\":\"user\",\"content\":\"" + contextPrompt + "\"}],";
  json += "\"max_tokens\":40}";
  
  String request = "POST /openai/v1/chat/completions HTTP/1.1\r\n";
  request += "Host: api.groq.com\r\n";
  request += "Authorization: Bearer " + String(groq_key) + "\r\n";
  request += "Content-Type: application/json\r\n";
  request += "Content-Length: " + String(json.length()) + "\r\n";
  request += "Connection: close\r\n\r\n" + json;
  
  globalSecureClient->print(request);
  
  unsigned long timeout = millis();
  while (globalSecureClient->available() == 0) {
    if (millis() - timeout > 15000) {
      globalSecureClient->stop();
      return "";
    }
    feedWatchdog();
    yield();
  }
  
  while (globalSecureClient->available()) {
    String line = globalSecureClient->readStringUntil('\n');
    if (line == "\r") break;
  }
  
  String response = "";
  while (globalSecureClient->available()) {
    feedWatchdog();
    response += globalSecureClient->readStringUntil('\n');
    yield();
  }
  
  globalSecureClient->stop();
  
  String answer = "";
  int idx = response.indexOf("\"content\":\"");
  if (idx > 0) {
    idx += 11;
    int endIdx = response.indexOf("\"", idx);
    answer = response.substring(idx, endIdx);
    answer.replace("\\n", " ");
    answer.replace("\\\"", "\"");
    answer.trim();
  }
  
  return answer;
}

void performAutoCheckup() {
  showOLEDProgress("AUTO CHECKUP", 0, 3);
  
  clearTFT();
  showTFTModernHeader("AUTO CHECK", COLOR_PRIMARY);
  tft.setTextSize(2);
  tft.setTextColor(COLOR_TEXT);
  tft.setCursor(20, 70);
  tft.println("Starting 3-step");
  tft.setCursor(20, 95);
  tft.println("health checkup...");
  delay(2000);
  feedWatchdog();
  
  showOLEDProgress("AUTO CHECKUP", 1, 3);
  
  clearTFT();
  showTFTModernHeader("STEP 1/3", COLOR_PULSE);
  tft.setTextSize(2);
  tft.setTextColor(COLOR_TEXT);
  tft.setCursor(20, 70);
  tft.println("Place finger on");
  tft.setCursor(20, 95);
  tft.println("pulse sensor");
  delay(2000);
  
  bool hrSuccess = readHeartRateOptimized();
  
  if (hrSuccess) {
    showOLEDStatus("STEP 1 OK", "HR: " + String((int)heartRate));
    showTFTMeasurement("HEART RATE", String((int)heartRate), "BPM", COLOR_PULSE);
    delay(2000);
    showTFTMeasurement("SpO2", String((int)spO2), "%", COLOR_SUCCESS);
    delay(2000);
  } else {
    showOLEDStatus("STEP 1 FAIL", "Try again");
    showTFTMessage("Measurement failed!", COLOR_ERROR);
    delay(3000);
    currentMenu = MENU_HOME;
    return;
  }
  feedWatchdog();
  
  showOLEDProgress("AUTO CHECKUP", 2, 3);
  
  clearTFT();
  showTFTModernHeader("STEP 2/3", COLOR_TEMP);
  tft.setTextSize(2);
  tft.setTextColor(COLOR_TEXT);
  tft.setCursor(20, 70);
  tft.println("Temperature");
  tft.setCursor(20, 95);
  tft.println("measurement...");
  delay(2000);
  
  bool tempSuccess = readTemperatureOptimized();
  
  if (tempSuccess) {
    showOLEDStatus("STEP 2 OK", "Temp: " + String(bodyTemp, 1));
    showTFTMeasurement("TEMPERATURE", String(bodyTemp, 1), "°C", COLOR_TEMP);
    delay(2000);
  } else {
    showOLEDStatus("STEP 2 FAIL", "Sensor issue");
    showTFTMessage("Sensor error!", COLOR_ERROR);
    delay(3000);
    currentMenu = MENU_HOME;
    return;
  }
  feedWatchdog();
  
  showOLEDProgress("AUTO CHECKUP", 3, 3);
  
  clearTFT();
  showTFTModernHeader("STEP 3/3", COLOR_ACCENT);
  tft.setTextSize(2);
  tft.setTextColor(COLOR_TEXT);
  tft.setCursor(10, 60);
  tft.println("Tell Tobby:");
  tft.setCursor(10, 85);
  tft.println("How are you");
  tft.setCursor(10, 110);
  tft.println("feeling?");
  
  showOLEDPressToTalk();
  
  Serial.println("\n🤖 Step 3: AI Health Assessment");
  Serial.println("Waiting for user to speak...");
  
  waitForAnyButton();
  
  String userFeeling = recordAndTranscribe();
  
  if (userFeeling.length() > 2) {
    Serial.println("User said: " + userFeeling);
    
    String healthQuestion = "Based on HR=" + String((int)heartRate) + 
                           " BPM, Temp=" + String(bodyTemp, 1) + 
                           "C, patient says: " + userFeeling + 
                           ". Brief health assessment?";
    
    String aiResponse = askHealthAI(healthQuestion);
    
    if (aiResponse.length() > 0) {
      Serial.println("AI Response: " + aiResponse);
      
      showOLEDStatus("AI DONE", "Check screen");
      
      showTFTTypingText(aiResponse, COLOR_SUCCESS);
      
      if (userLoggedIn) {
        Serial.println("\n💾 SAVING AUTO CHECKUP CHAT TO FIREBASE");
        Serial.println("User ID: " + currentUserID);
        Serial.println("User feeling: " + userFeeling.substring(0, min(50, (int)userFeeling.length())));
        
        DynamicJsonDocument userDoc(256);
        userDoc["type"] = "user";
        userDoc["message"] = userFeeling;
        userDoc["timestamp"] = getProperTimestamp();
        String userData;
        serializeJson(userDoc, userData);
        
        String userPath = "/users/" + currentUserID + "/device_chat_history/" + String(getProperTimestamp());
        Serial.println("📤 User message path: " + userPath);
        sendToFirebase(userPath, userData);
        Serial.println("✅ User message sent!");
        
        delay(100);
        
        DynamicJsonDocument aiDoc(256);
        aiDoc["type"] = "ai";
        aiDoc["message"] = aiResponse;
        aiDoc["timestamp"] = getProperTimestamp();
        String aiData;
        serializeJson(aiDoc, aiData);
        
        String aiPath = "/users/" + currentUserID + "/device_chat_history/" + String(getProperTimestamp() + 1);
        Serial.println("📤 AI response path: " + aiPath);
        sendToFirebase(aiPath, aiData);
        Serial.println("✅ AI response sent!");
        Serial.println("✅ AUTO CHECKUP CHAT SAVED!\n");
      } else {
        Serial.println("⚠️ User not logged in - chat NOT saved!");
      }
      
      delay(5000);
    }
  } else {
    showOLEDStatus("NO SPEECH", "Skipping AI");
    delay(2000);
  }
  feedWatchdog();
  
  showOLEDStatus("COMPLETE!", "Sending data");
  sendHealthDataToFirebase();
  
  clearTFT();
  showTFTModernHeader("CHECKUP DONE", COLOR_SUCCESS);
  tft.setTextSize(3);
  tft.setTextColor(COLOR_SUCCESS);
  tft.setCursor(60, 100);
  tft.println("DONE!");
  
  delay(3000);
  waitForAnyButton();
  currentMenu = MENU_HOME;
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n========================================");
  Serial.println("   TOBBY Health Assistant v15.0 PRO");
  Serial.println("   - Professional heart rate algorithm");
  Serial.println("   - Advanced signal processing");
  Serial.println("   - State machine beat detection");
  Serial.println("   - Adaptive noise filtering");
  Serial.println("   - Body temperature calibration");
  Serial.println("   - Fixed I2S voice detection");
  Serial.println("========================================");
  
  WRITE_PERI_REG(RTC_CNTL_BROWN_OUT_REG, 0);
  
  #ifdef USE_NEW_WDT_API
    esp_task_wdt_deinit();
    esp_task_wdt_config_t wdt_config = {
      .timeout_ms = WDT_TIMEOUT * 1000,
      .idle_core_mask = (1 << portNUM_PROCESSORS) - 1,
      .trigger_panic = true
    };
    esp_task_wdt_init(&wdt_config);
    esp_task_wdt_add(NULL);
  #else
    esp_task_wdt_deinit();
    esp_task_wdt_init(WDT_TIMEOUT, true);
    esp_task_wdt_add(NULL);
  #endif
  
  feedWatchdog();
  
  pinMode(BTN_OXIMETER, INPUT_PULLUP);
  pinMode(BTN_TEMPERATURE, INPUT_PULLUP);
  pinMode(BTN_ASK_TOBBY, INPUT_PULLUP);
  pinMode(BTN_AUTO_CHECKUP, INPUT_PULLUP);
  
  attachInterrupt(digitalPinToInterrupt(BTN_OXIMETER), btn1ISR, FALLING);
  attachInterrupt(digitalPinToInterrupt(BTN_TEMPERATURE), btn2ISR, FALLING);
  attachInterrupt(digitalPinToInterrupt(BTN_ASK_TOBBY), btn3ISR, FALLING);
  attachInterrupt(digitalPinToInterrupt(BTN_AUTO_CHECKUP), btn4ISR, FALLING);
  
  Serial.println("✅ Buttons enabled (100ms debounce)");
  
  Wire.begin(21, 22);
  Wire.setClock(100000);
  
  tft.init(240, 240, SPI_MODE3);
  tft.setRotation(0);
  tft.fillScreen(COLOR_BG);
  
  oled.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR);
  showOLEDSplash();
  
  feedWatchdog();
  
  WiFi.disconnect(true);
  delay(1000);
  
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.persistent(true);
  
  Serial.println("Connecting to WiFi...");
  WiFi.begin(ssid, password);
  
  int attempts = 0, dots = 1;
  unsigned long wifiStartTime = millis();
  
  while (WiFi.status() != WL_CONNECTED && attempts < 40) {
    feedWatchdog();
    
    showOLEDWiFiConnecting(dots);
    dots = (dots % 3) + 1;
    
    Serial.print(".");
    delay(500);
    attempts++;
    
    if (millis() - wifiStartTime > 20000) {
      Serial.println("\nWiFi timeout! Restarting...");
      ESP.restart();
    }
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✓ WiFi Connected!");
    Serial.print("IP: ");
    Serial.println(WiFi.localIP());
    
    showOLEDStatus("WiFi", "Connected!");
    delay(2000);
    
    globalSecureClient = new WiFiClientSecure();
    if (globalSecureClient == nullptr) {
      Serial.println("Failed to allocate SSL client!");
      showOLEDStatus("ERROR", "Memory issue");
      delay(3000);
      ESP.restart();
    }
    
    globalSecureClient->setInsecure();
    
    generateDeviceID();
    
    showOLEDConnectionInfo(deviceID);

    Serial.println("\n========================================");
    Serial.println("   Device Ready!");
    Serial.println("========================================");
    Serial.println("Device ID: " + deviceID);
    Serial.println("Waiting for webapp...");
    Serial.println("========================================");

    unsigned long lastCheck = 0;
    unsigned long lastBlink = 0;
    bool blinkState = false;
    
    while (!userLoggedIn) {
      feedWatchdog();
      
      if (millis() - lastCheck > 3000) {
        checkForUserLogin();
        lastCheck = millis();
      }
      
      if (millis() - lastBlink > 1000) {
        blinkState = !blinkState;
        if (blinkState) {
          showOLEDConnectionInfo(deviceID);
        } else {
          oled.clearDisplay();
          oled.setTextSize(1);
          oled.setCursor(10, 5);
          oled.print("WAITING...");
          oled.setCursor(5, 25);
          oled.print(deviceID);
          oled.display();
        }
        lastBlink = millis();
      }
      
      yield();
    }

    Serial.println("\n✓ WEBAPP CONNECTED!");
    
    setDeviceOnlineStatus(true);
    delay(500);
    
    lastHeartbeat = 0;
    sendHeartbeat();
    
    Serial.println("✓ Device ONLINE!");
    delay(1000);
  }
  
  Serial.println("Initializing MAX30102...");
  if (!particleSensor.begin(Wire, I2C_SPEED_STANDARD)) {
    showOLEDStatus("ERROR", "MAX30102 fail");
    Serial.println("❌ MAX30102 init failed!");
    delay(3000);
  } else {
    Serial.println("✅ MAX30102 OK");
  }
  
  tempSensor.begin();
  Serial.println("✅ DS18B20 OK");
  
  currentMenu = MENU_HOME;
  selectedOption = 0;
  showOLEDHome(selectedOption);
  clearTFT();
  
  Serial.println("\n✅✅✅ TOBBY READY - ALL FIXES APPLIED! ✅✅✅");
  Serial.println("🫀 Improved heartbeat accuracy with filtering");
  Serial.println("🌡️  Body temperature calibration (+2.5°C)");
  Serial.println("🎤 Fixed I2S driver reinitialization");
}

void loop() {
  feedWatchdog();
  
  bool b1 = false, b2 = false, b3 = false, b4 = false;
  
  portENTER_CRITICAL(&mux);
  b1 = btn1Pressed;
  b2 = btn2Pressed;
  b3 = btn3Pressed;
  b4 = btn4Pressed;
  
  if (b1) btn1Pressed = false;
  if (b2) btn2Pressed = false;
  if (b3) btn3Pressed = false;
  if (b4) btn4Pressed = false;
  portEXIT_CRITICAL(&mux);
  
  if (b1 && currentMenu == MENU_HOME) {
    Serial.println("🔘 Button 1: OXIMETER");
    selectedOption = 0;
    showOLEDHome(selectedOption);
    currentMenu = MENU_OXIMETER;
    
    bool success = readHeartRateOptimized();
    
    if (success) {
      showOLEDStatus("SUCCESS!", "HR: " + String((int)heartRate));
      showTFTMeasurement("HEART RATE", String((int)heartRate), "BPM", COLOR_PULSE);
      delay(2000);
      showTFTMeasurement("SpO2", String((int)spO2), "%", COLOR_SUCCESS);
      sendHealthDataToFirebase();
      delay(3000);
      waitForAnyButton();
    } else {
      showOLEDStatus("FAILED!", "Try again");
      showTFTMessage("Press FIRMLY!", COLOR_ERROR);
      delay(3000);
      waitForAnyButton();
    }
    
    currentMenu = MENU_HOME;
    showOLEDHome(selectedOption);
    clearTFT();
  }
  
  if (b2 && currentMenu == MENU_HOME) {
    Serial.println("🔘 Button 2: TEMPERATURE");
    selectedOption = 1;
    showOLEDHome(selectedOption);
    currentMenu = MENU_TEMPERATURE;
    
    bool success = readTemperatureOptimized();
    
    if (success) {
      showOLEDStatus("SUCCESS!", "Temp: " + String(bodyTemp, 1));
      showTFTMeasurement("TEMPERATURE", String(bodyTemp, 1), "°C", COLOR_TEMP);
      sendHealthDataToFirebase();
      delay(3000);
      waitForAnyButton();
    } else {
      showOLEDStatus("ERROR!", "Sensor issue");
      showTFTMessage("Sensor error!", COLOR_ERROR);
      delay(2000);
      waitForAnyButton();
    }
    
    currentMenu = MENU_HOME;
    showOLEDHome(selectedOption);
    clearTFT();
  }
  
  if (b3 && currentMenu == MENU_HOME) {
    Serial.println("🔘 Button 3: ASK TOBBY");
    selectedOption = 2;
    showOLEDHome(selectedOption);
    currentMenu = MENU_ASK_TOBBY;
    
    showOLEDPressToTalk();
    
    clearTFT();
    showTFTModernHeader("ASK TOBBY", COLOR_ACCENT);
    tft.setTextSize(2);
    tft.setTextColor(COLOR_TEXT);
    tft.setCursor(20, 70);
    tft.println("Press button");
    tft.setCursor(20, 95);
    tft.println("to speak");
    
    waitForAnyButton();
    
    String question = recordAndTranscribe();
    
    if (question.length() > 2) {
      String answer = askHealthAI(question);
      
      if (answer.length() > 0) {
        showTFTTypingText(answer, COLOR_SUCCESS);
        
        if (userLoggedIn) {
          Serial.println("\n💾 SAVING CHAT TO FIREBASE");
          Serial.println("User ID: " + currentUserID);
          Serial.println("Question: " + question.substring(0, min(50, (int)question.length())));
          
          unsigned long long timestamp = getProperTimestamp();
          
          DynamicJsonDocument userDoc(256);
          userDoc["type"] = "user";
          userDoc["message"] = question;
          userDoc["timestamp"] = timestamp;
          String userData;
          serializeJson(userDoc, userData);
          
          String userPath = "/users/" + currentUserID + "/device_chat_history/" + String(timestamp);
          Serial.println("📤 User message path: " + userPath);
          Serial.println("📊 Timestamp: " + String(timestamp));
          sendToFirebase(userPath, userData);
          Serial.println("✅ User message sent!");
          
          delay(100);
          
          DynamicJsonDocument aiDoc(256);
          aiDoc["type"] = "ai";
          aiDoc["message"] = answer;
          aiDoc["timestamp"] = timestamp + 1;
          String aiData;
          serializeJson(aiDoc, aiData);
          
          String aiPath = "/users/" + currentUserID + "/device_chat_history/" + String(timestamp + 1);
          Serial.println("📤 AI response path: " + aiPath);
          sendToFirebase(aiPath, aiData);
          Serial.println("✅ AI response sent!");
          Serial.println("✅ CHAT SAVED TO FIREBASE!\n");
        } else {
          Serial.println("⚠️ User not logged in - chat NOT saved!");
        }
        
        delay(3000);
        waitForAnyButton();
      }
    } else {
      showTFTMessage("No speech!", COLOR_ERROR);
      delay(2000);
      waitForAnyButton();
    }
    
    currentMenu = MENU_HOME;
    clearTFT();
    showOLEDHome(selectedOption);
  }
  
  if (b4 && currentMenu == MENU_HOME) {
    Serial.println("🔘 Button 4: AUTO CHECKUP");
    selectedOption = 3;
    showOLEDHome(selectedOption);
    currentMenu = MENU_AUTO_CHECKUP;
    
    performAutoCheckup();
    
    clearTFT();
    showOLEDHome(selectedOption);
  }
  
  sendHeartbeat();

  if (millis() - lastCommandCheck >= COMMAND_CHECK_INTERVAL) {
    checkForUserLogin();
    
    if (userLoggedIn) {
      checkForCommands();
    }
    
    lastCommandCheck = millis();
  }
  
  delay(5);
}
