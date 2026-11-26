# TRUSTMESH - Autonomous IoT Device Trust & Anomaly Orchestrator

TRUSTMESH is a zero-trust continuous verification and anomaly detection framework for IoT endpoints (ESP32 and simulated nodes). It monitors node telemetry over MQTT, analyzes telemetry intervals, sensor variance, and statistical behavioral vectors using unsupervised machine learning (Isolation Forest), evaluates trust scores in real time, and broadcasts updates over WebSockets to a React-based live operations dashboard.

---

## 📁 Repository Structure

```text
all trustmesh/
├── backend/
│   ├── main.py               # FastAPI server, WebSockets & MQTT subscriber/publisher
│   ├── models.py             # SQLAlchemy models & SQLite database initialization
│   ├── requirements.txt      # Python dependencies
│   ├── simulate_device.py    # Simulated ESP32 node with anomaly injection options
│   └── trust_engine.py       # Trust scoring engine & Isolation Forest anomaly detector
├── frontend/
│   ├── index.html            # Vite HTML template
│   ├── package.json          # Node dependencies & scripts
│   ├── postcss.config.js     # PostCSS configuration
│   ├── tailwind.config.js    # TailwindCSS styling configuration
│   ├── vite.config.js        # Vite build tool configuration
│   └── src/
│       ├── App.jsx           # Real-time React Operations Dashboard & Session Guard
│       ├── LoginGateway.jsx  # Zero-Trust SOC Authentication Portal
│       ├── index.css         # Tailwind styles & theme variables
│       └── main.jsx          # React DOM entry point
└── esp32_firmware/
    └── esp32_firmware.ino    # Arduino C++ firmware for ESP32 with DHT11, PIR, LEDs & Buzzer
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Python**: 3.9+
- **Node.js**: 18+ and `npm`
- **MQTT Broker**: Mosquitto or any local/cloud MQTT broker listening on port `1883`

---

### 2. Backend Setup

1. Open a terminal in the `backend/` directory:
   ```bash
   cd backend
   ```
2. (Optional but recommended) Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On Linux/macOS:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   - API endpoints will be accessible at: `http://localhost:8000`
   - WebSocket stream: `ws://localhost:8000/ws/telemetry`
   - Interactive Swagger API docs: `http://localhost:8000/docs`

---

### 3. Frontend Dashboard Setup

1. Open another terminal in the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

---

### 4. SOC Authentication & Operator Access

TRUSTMESH features an Air-Gapped Zero-Trust Authentication Gateway. To access the live tactical dashboard, authenticate with authorized operator credentials:

| Role / Level | Operator ID | Clearance Passcode | Clearance Tier |
| :--- | :--- | :--- | :--- |
| **SOC Security Analyst** *(Default)* | `admin` | `trustmesh2026` | Tier-3 Continuous Monitoring |
| **Incident Response Lead** | `operator` | `soc123` | Tier-4 Device Quarantine |
| **Zero-Trust Policy Architect** | `analyst` | `defense2026` | Tier-5 Override Authority |
| **Guest Auditor (Observer)** | `guest` | *(Any / 1-Click)* | Tier-1 Read-Only Telemetry |

> **Evaluation / Viva Quick Access**:
> The login portal features **1-Click "Demo Admin"** and **"Guest Auditor"** buttons for instant console access during demonstrations and viva assessments. Session state persists in `localStorage` with a 1-click **"Lock Console"** termination button on the top HUD.

---

### 5. Running the Node (ESP32 Hardware or Virtual Simulator)

#### Option A: Using the Virtual Python Device Simulator (No hardware needed)
In a new terminal window inside `backend/`:
```bash
python simulate_device.py
```

To test anomaly detection and automatic device quarantine:
- **Temperature Spike Anomaly**:
  ```bash
  python simulate_device.py --anomaly temp_spike
  ```
- **Packet Flood Attack**:
  ```bash
  python simulate_device.py --anomaly packet_flood
  ```
- **Out of Range Sensor Breach**:
  ```bash
  python simulate_device.py --anomaly range_breach
  ```
- **Unauthorized Authentication Token**:
  ```bash
  python simulate_device.py --anomaly auth_failure
  ```

#### Option B: Flashing the Physical ESP32
1. Open `esp32_firmware/esp32_firmware.ino` in Arduino IDE or PlatformIO.
2. Install required Arduino libraries:
   - `WiFi` (built-in for ESP32)
   - `PubSubClient` by Nick O'Leary
   - `ArduinoJson` (v6+) by Benoît Blanchon
   - `DHT sensor library` by Adafruit
3. Update the credentials in `esp32_firmware.ino`:
   ```cpp
   const char* ssid        = "Anagha'sA35";
   const char* password    = "12345678";
   const char* mqtt_server = "192.168.1.X"; // IP of your MQTT broker machine
   ```
4. Connect hardware pins:
   - **DHT11 Data Pin**: GPIO 4
   - **PIR Sensor Out**: GPIO 5
   - **Green Status LED**: GPIO 18
   - **Red Quarantine LED**: GPIO 19
   - **Buzzer (+)**: GPIO 21
5. Flash the sketch to the ESP32 board.
