#include "DHT.h"
#include <ArduinoJson.h>
#include <PubSubClient.h>
#include <WiFi.h>

#define DHTPIN 4
#define DHTTYPE DHT11
#define PIRPIN 5
#define GREEN_LED 18
#define RED_LED 19
#define BUZZER 21

// Wi-Fi Configuration
// NOTE: Ensure your phone's hotspot is set to 2.4 GHz (or "Extend
// compatibility" is enabled)
const char *ssid = "Anagha's A35";
const char *password = "12345678";
const char *mqtt_server = "172.20.145.182";
const int mqtt_port = 1883;

const char *device_id = "ESP32_NODE_01";
const char *auth_token = "TRUSTMESH_SECURE_TOKEN_01";

const char *telemetry_topic = "trustmesh/telemetry/ESP32_NODE_01";
const char *control_topic = "trustmesh/control/ESP32_NODE_01";

WiFiClient espClient;
PubSubClient client(espClient);
DHT dht(DHTPIN, DHTTYPE);

bool isQuarantined = false;

void setNormalState() {
  digitalWrite(GREEN_LED, HIGH);
  digitalWrite(RED_LED, LOW);
  digitalWrite(BUZZER, LOW);
}

void setQuarantineState() {
  digitalWrite(GREEN_LED, LOW);
  digitalWrite(RED_LED, HIGH);
  for (int i = 0; i < 2; i++) {
    digitalWrite(BUZZER, HIGH);
    delay(150);
    digitalWrite(BUZZER, LOW);
    delay(100);
  }
}

void mqttCallback(char *topic, byte *payload, unsigned int length) {
  String message = "";
  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  StaticJsonDocument<256> doc;
  DeserializationError err = deserializeJson(doc, message);
  if (!err) {
    const char *action = doc["action"];
    if (String(action) == "QUARANTINE") {
      isQuarantined = true;
      setQuarantineState();
    } else if (String(action) == "REINSTATE") {
      isQuarantined = false;
      setNormalState();
    }
  }
}

void reconnect() {
  while (!client.connected()) {
    Serial.print("Attempting MQTT connection to ");
    Serial.print(mqtt_server);
    Serial.print("... ");
    if (client.connect(device_id)) {
      Serial.println("Connected to TRUSTMESH MQTT Broker!");
      client.subscribe(control_topic);
      if (!isQuarantined)
        setNormalState();
    } else {
      Serial.print("failed, rc=");
      Serial.print(client.state());
      Serial.println(" (retrying in 4s)...");
      delay(4000);
    }
  }
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\n--- TRUSTMESH ESP32 Node Initializing ---");

  pinMode(PIRPIN, INPUT);
  pinMode(GREEN_LED, OUTPUT);
  pinMode(RED_LED, OUTPUT);
  pinMode(BUZZER, OUTPUT);

  dht.begin();

  Serial.print("Connecting to Wi-Fi: ");
  Serial.println(ssid);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\n[Wi-Fi] Connected! ESP32 IP: ");
  Serial.println(WiFi.localIP());

  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(mqttCallback);
}

void loop() {
  if (!client.connected()) {
    reconnect();
  }
  client.loop();

  static unsigned long lastSend = 0;
  if (millis() - lastSend > 4000) {
    lastSend = millis();

    float temp = dht.readTemperature();
    float hum = dht.readHumidity();
    int motion = digitalRead(PIRPIN);

    if (isnan(temp))
      temp = 0.0;
    if (isnan(hum))
      hum = 0.0;

    StaticJsonDocument<256> doc;
    doc["device_id"] = device_id;
    doc["token"] = auth_token;
    doc["temperature"] = temp;
    doc["humidity"] = hum;
    doc["motion"] = motion;
    doc["timestamp"] = millis();

    char buffer[256];
    serializeJson(doc, buffer);
    client.publish(telemetry_topic, buffer);
    Serial.print("[Telemetry Sent] Temp: ");
    Serial.print(temp);
    Serial.print("C | Hum: ");
    Serial.print(hum);
    Serial.print("% | Motion: ");
    Serial.println(motion);
  }
}
