import numpy as np
from datetime import datetime
from sklearn.ensemble import IsolationForest

class TrustEngine:
    def __init__(self):
        self.device_history = {}
        normal_samples = np.array([
            [4.0, 0.1, 0.2],
            [4.2, 0.0, -0.1],
            [3.9, -0.2, 0.1],
            [4.5, 0.3, -0.3],
            [4.1, 0.0, 0.0],
            [5.0, 0.2, 0.1],
            [3.8, -0.1, 0.0],
        ])
        self.clf = IsolationForest(contamination=0.1, random_state=42)
        self.clf.fit(normal_samples)

    def evaluate(self, payload: dict, registered_device):
        device_id = payload.get("device_id")
        token = payload.get("token")
        temp = float(payload.get("temperature", 0.0))
        hum = float(payload.get("humidity", 0.0))
        now = datetime.utcnow()

        alerts = []

        if registered_device and registered_device.auth_token == token:
            c_auth = 100.0
        else:
            c_auth = 0.0
            alerts.append({"type": "AUTH_FAILURE", "severity": "CRITICAL", "desc": "Invalid token or unauthorized node."})

        prev = self.device_history.get(device_id)
        if prev:
            delta_sec = (now - prev["timestamp"]).total_seconds()
            prev_temp = prev["temperature"]
            prev_hum = prev["humidity"]
        else:
            delta_sec = 4.0
            prev_temp = temp
            prev_hum = hum

        c_freq = 100.0
        if delta_sec < 1.0:
            c_freq = 10.0
            alerts.append({"type": "RATE_ANOMALY", "severity": "HIGH", "desc": f"Packet flood detected ({delta_sec:.2f}s interval)."})
        elif delta_sec > 15.0:
            c_freq = 50.0

        c_data = 100.0
        if not (-10.0 <= temp <= 65.0) or not (0.0 <= hum <= 100.0):
            c_data = 20.0
            alerts.append({"type": "SENSOR_RANGE_BREACH", "severity": "HIGH", "desc": f"Out of bounds reading: {temp}°C, {hum}%."})

        temp_diff = abs(temp - prev_temp)
        hum_diff = abs(hum - prev_hum)
        if temp_diff > 12.0:
            c_data = min(c_data, 30.0)
            alerts.append({"type": "TEMPERATURE_SPIKE", "severity": "MEDIUM", "desc": f"Sudden temperature jump of {temp_diff:.1f}°C."})

        features = np.array([[delta_sec, temp_diff, hum_diff]])
        ml_prediction = self.clf.predict(features)[0]
        if ml_prediction == -1:
            c_data = max(0.0, c_data - 20.0)
            alerts.append({"type": "BEHAVIORAL_ANOMALY", "severity": "MEDIUM", "desc": "Unsupervised ML flagged anomalous communication vector."})

        c_avail = 100.0

        final_trust = (0.30 * c_auth) + (0.25 * c_freq) + (0.25 * c_data) + (0.20 * c_avail)
        final_trust = round(max(0.0, min(100.0, final_trust)), 1)

        self.device_history[device_id] = {
            "timestamp": now,
            "temperature": temp,
            "humidity": hum
        }

        should_quarantine = final_trust < 50.0 or any(a["severity"] == "CRITICAL" for a in alerts)
        return final_trust, alerts, should_quarantine

trust_engine = TrustEngine()
