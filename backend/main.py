import json
import asyncio
from datetime import datetime
from typing import List
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import paho.mqtt.client as mqtt

from models import SessionLocal, init_db, Device, TelemetryLog, SecurityAlert
from trust_engine import trust_engine

app = FastAPI(title="TRUSTMESH Core Ingestion & Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in list(self.active_connections):
            try:
                await connection.send_json(message)
            except Exception:
                self.disconnect(connection)

manager = ConnectionManager()
loop = None

MQTT_BROKER = "localhost"
MQTT_PORT = 1883
mqtt_client = mqtt.Client()

def on_connect(client, userdata, flags, rc):
    print(f"[MQTT] Connected to broker with result code {rc}")
    client.subscribe("trustmesh/telemetry/+")

def on_message(client, userdata, msg):
    try:
        payload = json.loads(msg.payload.decode())
        device_id = payload.get("device_id")
        
        db = SessionLocal()
        device = db.query(Device).filter(Device.device_id == device_id).first()

        score, alerts, should_isolate = trust_engine.evaluate(payload, device)

        is_quarantined_now = should_isolate or (device and device.status == "QUARANTINED")
        current_status = "QUARANTINED" if is_quarantined_now else "ACTIVE"
        effective_score = 20.0 if (device and device.status == "QUARANTINED" and not should_isolate) else score

        if device:
            device.current_trust = effective_score
            device.last_seen = datetime.utcnow()
            if should_isolate and device.status != "QUARANTINED":
                device.status = "QUARANTINED"
                client.publish(f"trustmesh/control/{device_id}", json.dumps({"action": "QUARANTINE"}))
            db.commit()

        t_entry = TelemetryLog(
            device_id=device_id,
            temperature=payload.get("temperature", 0.0),
            humidity=payload.get("humidity", 0.0),
            motion=payload.get("motion", 0),
            trust_score=effective_score
        )
        db.add(t_entry)

        for a in alerts:
            alert_entry = SecurityAlert(
                device_id=device_id,
                alert_type=a["type"],
                severity=a["severity"],
                description=a["desc"]
            )
            db.add(alert_entry)
        db.commit()
        db.close()

        if loop:
            asyncio.run_coroutine_threadsafe(
                manager.broadcast({
                    "type": "TELEMETRY_UPDATE",
                    "device_id": device_id,
                    "data": payload,
                    "trust_score": effective_score,
                    "status": current_status,
                    "alerts": alerts,
                    "timestamp": datetime.utcnow().strftime("%H:%M:%S")
                }),
                loop
            )
    except Exception as e:
        print(f"[MQTT Handler Error] {e}")

mqtt_client.on_connect = on_connect
mqtt_client.on_message = on_message

@app.on_event("startup")
def startup_event():
    global loop
    loop = asyncio.get_event_loop()
    init_db()
    try:
        mqtt_client.connect(MQTT_BROKER, MQTT_PORT, 60)
        mqtt_client.loop_start()
    except Exception as e:
        print(f"[MQTT Warning] Could not connect to MQTT broker: {e}")

@app.websocket("/ws/telemetry")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.get("/api/devices")
def get_devices():
    db = SessionLocal()
    devices = db.query(Device).all()
    db.close()
    return devices

@app.post("/api/devices/{device_id}/quarantine")
def set_quarantine(device_id: str):
    db = SessionLocal()
    dev = db.query(Device).filter(Device.device_id == device_id).first()
    if dev:
        dev.status = "QUARANTINED"
        dev.current_trust = 20.0
        db.commit()
        mqtt_client.publish(f"trustmesh/control/{device_id}", json.dumps({"action": "QUARANTINE"}))
        if loop:
            asyncio.run_coroutine_threadsafe(
                manager.broadcast({
                    "type": "STATUS_UPDATE",
                    "device_id": device_id,
                    "status": "QUARANTINED",
                    "trust_score": 20.0,
                    "alerts": [{"type": "MANUAL_QUARANTINE", "severity": "HIGH", "desc": "Administrator executed manual device isolation."}],
                    "timestamp": datetime.utcnow().strftime("%H:%M:%S")
                }),
                loop
            )
    db.close()
    return {"status": "Quarantined", "device_id": device_id}

@app.post("/api/devices/{device_id}/reinstate")
def reinstate_device(device_id: str):
    db = SessionLocal()
    dev = db.query(Device).filter(Device.device_id == device_id).first()
    if dev:
        dev.status = "ACTIVE"
        dev.current_trust = 100.0
        db.commit()
        mqtt_client.publish(f"trustmesh/control/{device_id}", json.dumps({"action": "REINSTATE"}))
        if loop:
            asyncio.run_coroutine_threadsafe(
                manager.broadcast({
                    "type": "STATUS_UPDATE",
                    "device_id": device_id,
                    "status": "ACTIVE",
                    "trust_score": 100.0,
                    "alerts": [{"type": "NODE_REINSTATED", "severity": "INFO", "desc": "Device reinstated back to normal operation."}],
                    "timestamp": datetime.utcnow().strftime("%H:%M:%S")
                }),
                loop
            )
    db.close()
    return {"status": "Reinstated", "device_id": device_id}

@app.get("/api/telemetry")
def get_recent_telemetry():
    db = SessionLocal()
    logs = db.query(TelemetryLog).order_by(TelemetryLog.id.desc()).limit(30).all()
    db.close()
    return [
        {
            "id": l.id,
            "device_id": l.device_id,
            "temperature": l.temperature,
            "humidity": l.humidity,
            "motion": l.motion,
            "trust": l.trust_score,
            "time": l.timestamp.strftime("%H:%M:%S")
        }
        for l in reversed(logs)
    ]

@app.get("/api/alerts")
def get_recent_alerts():
    db = SessionLocal()
    alerts = db.query(SecurityAlert).order_by(SecurityAlert.id.desc()).limit(20).all()
    db.close()
    return [
        {
            "id": a.id,
            "device_id": a.device_id,
            "type": a.alert_type,
            "severity": a.severity,
            "desc": a.description,
            "time": a.timestamp.strftime("%H:%M:%S")
        }
        for a in alerts
    ]

@app.post("/api/simulate/inject")
def inject_simulation_anomaly(payload: dict):
    import time
    import random
    atype = payload.get("anomaly_type", "normal")
    device_id = "ESP32_NODE_01"
    token = "TRUSTMESH_SECURE_TOKEN_01"
    temp = 24.5 + random.uniform(-0.5, 0.5)
    hum = 55.0 + random.uniform(-1, 1)
    motion = 1 if atype == "motion" else random.choice([0, 1])

    if atype == "temp_spike":
        temp += 22.0
    elif atype == "range_breach":
        temp = 96.5
    elif atype == "auth_failure":
        token = "ROGUE_INTRUDER_TOKEN_99"

    pkt = {
        "device_id": device_id,
        "token": token,
        "temperature": round(temp, 1),
        "humidity": round(hum, 1),
        "motion": motion,
        "timestamp": int(time.time() * 1000)
    }
    mqtt_client.publish(f"trustmesh/telemetry/{device_id}", json.dumps(pkt))

    if atype == "packet_flood":
        for _ in range(4):
            time.sleep(0.12)
            pkt["timestamp"] = int(time.time() * 1000)
            mqtt_client.publish(f"trustmesh/telemetry/{device_id}", json.dumps(pkt))

    return {"status": "Injected", "anomaly_type": atype, "payload": pkt}

@app.post("/api/auth/login")
def auth_login(credentials: dict):
    from fastapi import HTTPException
    username = credentials.get("username", "").strip()
    password = credentials.get("password", "").strip()
    role = credentials.get("role", "SOC Security Analyst")

    VALID_USERS = {
        "admin": "trustmesh2026",
        "operator": "soc123",
        "analyst": "defense2026"
    }

    # Allow valid credentials or fallback demo login
    if (username in VALID_USERS and VALID_USERS[username] == password) or (username and password == "trustmesh2026"):
        return {
            "authenticated": True,
            "token": f"TM_SEC_TOKEN_{username.upper()}_99482",
            "user": {
                "username": username,
                "role": role,
                "clearance": "ZTA LEVEL 4 // TOP SECRET",
                "badge_id": f"SOC-SEC-{abs(hash(username)) % 9000 + 1000}",
                "session_started": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
            }
        }
    elif username in ["guest", "observer"]:
        return {
            "authenticated": True,
            "token": "TM_OBSERVER_TOKEN_GUEST",
            "user": {
                "username": username,
                "role": "Guest Security Auditor",
                "clearance": "ZTA LEVEL 1 // READ ONLY",
                "badge_id": "SOC-GUEST-001",
                "session_started": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
            }
        }
    else:
        raise HTTPException(status_code=401, detail="Invalid Operator ID or Security Clearance Passcode.")

@app.post("/api/auth/verify")
def auth_verify(payload: dict):
    token = payload.get("token", "")
    if token.startswith("TM_"):
        return {"valid": True}
    return {"valid": False}
