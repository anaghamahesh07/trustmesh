"""
TRUSTMESH IoT Node Simulator
Simulates ESP32 node telemetry and provides options to inject anomalies.
"""

import time
import json
import random
import argparse
import paho.mqtt.client as mqtt

DEVICE_ID = "ESP32_NODE_01"
AUTH_TOKEN = "TRUSTMESH_SECURE_TOKEN_01"
TELEMETRY_TOPIC = f"trustmesh/telemetry/{DEVICE_ID}"
CONTROL_TOPIC = f"trustmesh/control/{DEVICE_ID}"

is_quarantined = False

def on_connect(client, userdata, flags, rc):
    print(f"[Simulator] Connected to MQTT broker (RC: {rc})")
    client.subscribe(CONTROL_TOPIC)
    print(f"[Simulator] Subscribed to control topic: {CONTROL_TOPIC}")

def on_message(client, userdata, msg):
    global is_quarantined
    try:
        payload = json.loads(msg.payload.decode())
        action = payload.get("action")
        if action == "QUARANTINE":
            is_quarantined = True
            print("\n🚨 [ALERT] Node received QUARANTINE command from TRUSTMESH Engine!")
        elif action == "REINSTATE":
            is_quarantined = False
            print("\n✅ [STATUS] Node received REINSTATE command. Back in normal operational mode.")
    except Exception as e:
        print(f"[Simulator Error handling message] {e}")

def run_simulation(broker="localhost", port=1883, anomaly_type="none"):
    client = mqtt.Client()
    client.on_connect = on_connect
    client.on_message = on_message

    try:
        client.connect(broker, port, 60)
        client.loop_start()
    except Exception as e:
        print(f"[Simulator Error] Could not connect to MQTT broker at {broker}:{port}: {e}")
        return

    current_temp = 24.0
    current_hum = 55.0

    print("=" * 60)
    print(" TRUSTMESH ESP32 Virtual Device Simulator")
    print(f" Target Device: {DEVICE_ID}")
    print(f" Telemetry Topic: {TELEMETRY_TOPIC}")
    print(f" Mode: {anomaly_type}")
    print("=" * 60)

    try:
        step = 0
        while True:
            step += 1
            now_ms = int(time.time() * 1000)
            token = AUTH_TOKEN
            interval = 4.0

            # Default normal slight fluctuation
            current_temp += random.uniform(-0.4, 0.4)
            current_temp = round(current_temp, 1)
            current_hum += random.uniform(-0.5, 0.5)
            current_hum = round(current_hum, 1)
            motion = random.choice([0, 0, 0, 1])

            # Anomaly injection modes
            if anomaly_type == "temp_spike" and step % 4 == 0:
                print("⚡ Injecting Temperature Spike Anomaly (+18°C)!")
                current_temp += 18.0
            elif anomaly_type == "range_breach" and step % 3 == 0:
                print("⚡ Injecting Out-Of-Bounds Sensor Reading (95°C)!")
                current_temp = 95.0
            elif anomaly_type == "packet_flood":
                print("⚡ Injecting Packet Flood (< 0.5s interval)!")
                interval = 0.3
            elif anomaly_type == "auth_failure" and step % 3 == 0:
                print("⚡ Injecting Invalid Authentication Token!")
                token = "WRONG_UNAUTHORIZED_TOKEN"

            payload = {
                "device_id": DEVICE_ID,
                "token": token,
                "temperature": current_temp,
                "humidity": current_hum,
                "motion": motion,
                "timestamp": now_ms
            }

            client.publish(TELEMETRY_TOPIC, json.dumps(payload))
            status_tag = "QUARANTINED" if is_quarantined else "HEALTHY"
            print(f"[{status_tag}] Published Telemetry #{step} -> Temp: {current_temp}°C, Hum: {current_hum}%, Motion: {motion}")

            time.sleep(interval)

    except KeyboardInterrupt:
        print("\nStopping simulator...")
        client.loop_stop()
        client.disconnect()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="TRUSTMESH IoT Device Simulator")
    parser.add_argument("--broker", default="localhost", help="MQTT Broker host")
    parser.add_argument("--port", type=int, default=1883, help="MQTT Broker port")
    parser.add_argument(
        "--anomaly",
        choices=["none", "temp_spike", "range_breach", "packet_flood", "auth_failure"],
        default="none",
        help="Type of anomaly to inject"
    )
    args = parser.parse_args()
    run_simulation(args.broker, args.port, args.anomaly)
