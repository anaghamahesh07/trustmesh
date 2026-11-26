# VIDYAVAHINI FIRST GRADE COLLEGE (TUMKUR UNIVERSITY)
## DEPARTMENT OF COMPUTER SCIENCE / APPLICATIONS
### FIFTH SEMESTER MINOR PROJECT REPORT DOSSIER & MASTER GEMINI AI PROMPT

---

```
========================================================================================
                      MASTER PROMPT FOR GEMINI AI (COPY & PASTE)
========================================================================================
Copy everything between the dashed lines below and paste it directly into Gemini AI
(gemini.google.com). Gemini will generate your complete, word-for-word, print-ready
academic project report formatted to VidyaVahini First Grade College / Tumkur University
specifications.
========================================================================================
```

---

### 📋 COPY THE PROMPT BELOW THIS LINE FOR GEMINI AI 👇

```text
Act as a distinguished Professor of Computer Science and Senior Technical Project Guide at Tumkur University. 

I need you to generate a complete, print-ready, professional Academic Minor Project Report for the Fifth Semester curriculum at VidyaVahini First Grade College, Tumkur. 

The project title is: 
"TRUSTMESH: Autonomous Zero-Trust IoT Device Continuous Verification & Anomaly Detection Orchestrator"

You must strictly follow the VidyaVahini First Grade College / Tumkur University Minor Project Guidelines and Syllabus Structure given below. Generate exhaustive, high-quality, academic prose for every single section, complete with tables, ASCII diagrams (DFD Level 0/1/2, ER Diagrams, UML Sequence & State Diagrams, Gantt Chart), mathematical equations, test case matrices, and standard code listings.

================================================================================
REPORT STRUCTURE & FORMATTING REQUIREMENTS:
- Font Specification: Times New Roman, 1.5 line spacing.
- Chapter Headings: 14pt Bold, Capitalized.
- Sub-headings: 12pt Bold. Body text: 12pt Regular.
- Margins: Left 1.5 inches; Top, Bottom, Right 1.0 inch.
- All diagrams and tables must have proper numbered captions (e.g., Table 2.1, Figure 2.3).
================================================================================

HERE IS THE COMPLETE TECHNICAL REPOSITORY DATA & ARCHITECTURE OF MY PROJECT:
--------------------------------------------------------------------------------
1. PROJECT TITLE: TRUSTMESH: Autonomous Zero-Trust IoT Device Continuous Verification & Anomaly Detection Orchestrator
2. CATEGORY: IoT Security / Cyber-Physical Systems (CPS) / Zero-Trust Architecture (ZTA) / Applied Machine Learning / Full-Stack Web Systems.
3. HARDWARE SPECIFICATIONS:
   - Microcontroller: ESP32-WROOM-32D (Tensilica Xtensa Dual-Core 32-bit LX6 @ 240MHz, 520KB SRAM, 4MB Flash, 2.4GHz 802.11 b/g/n Wi-Fi).
   - Sensors: DHT11 Digital Temperature & Humidity Sensor (GPIO 4), HC-SR501 PIR Motion Detector (GPIO 5).
   - Actuators/Indicators: Green Normal Status LED (GPIO 18), Red Quarantine LED (GPIO 19), 5V/3.3V Active Piezo Buzzer (GPIO 21).
4. SOFTWARE & PLATFORM SPECIFICATIONS:
   - Operating System: Windows 11 / Linux compatible.
   - Firmware: Arduino C++ (PubSubClient, ArduinoJson v6, DHT sensor library, WiFi.h).
   - Ingestion & Messaging: MQTT Protocol on Port 1883, Mosquitto Broker, Asynchronous Python LAN Bridge (mqtt_bridge.py).
   - Backend Server: Python 3.10+, FastAPI (ASGI Framework), Uvicorn, WebSockets (/ws/telemetry), SQLAlchemy ORM, SQLite database.
   - AI / Machine Learning: Scikit-Learn IsolationForest (Unsupervised multivariate anomaly detection), NumPy statistical engine.
   - Frontend Operations Dashboard: React 18, Vite 5, TailwindCSS 3, Recharts, Lucide Icons, Web Audio API sound synthesis.
5. MATHEMATICAL TRUST ENGINE:
   - Multi-Factor Formula: Trust(t) = 0.30*C_auth + 0.25*C_freq + 0.25*C_data + 0.20*C_avail
   - C_auth: 100.0 if token matches, else 0.0 (CRITICAL AUTH_FAILURE).
   - C_freq: Penalty to 10.0 if Delta_t < 1.0s (Rate Flooding / DoS), 50.0 if Delta_t > 15.0s.
   - C_data: Physical bounds check (-10 to 65 C, 0 to 100% hum). Differential check: Delta_Temp > 12 C triggers penalty.
   - Machine Learning: IsolationForest fitted on feature vector [Delta_t, Delta_Temp, Delta_Hum]. If predict() == -1, flags BEHAVIORAL_ANOMALY (-20 pts).
   - Autonomous Quarantine Trigger: If Trust < 50.0 or any CRITICAL alert, system publishes reverse MQTT command {"action": "QUARANTINE"} to physical ESP32, triggering Red LED and buzzer alert.
--------------------------------------------------------------------------------

NOW, GENERATE THE REPORT COVERING ALL OF THE FOLLOWING SECTIONS IN ORDER:

1. PRELIMINARY PAGES:
   - Cover Page Template (Title, Student Reg No, Guide Name, Department of Computer Science, VidyaVahini First Grade College, Tumkur University, Year 2026).
   - Certificate of Originality & College Guide Approval.
   - Student Declaration Page.
   - Acknowledgements Page.
   - Table of Contents with Page References.

2. CHAPTER 1: INTRODUCTION
   1.1 Project Objective (Continuous zero-trust verification, unsupervised anomaly detection, automated physical hardware isolation).
   1.2 Project Benefits (Real-time cyber defense, hardware feedback loop, prevents masquerade attacks and DoS).
   1.3 Project Scope (Applicable to Smart Cities, Industrial SCADA, Medical IoT, Server Room monitoring).
   1.4 Project Limitations (Local network boundary, resource constraints of ESP32).

3. CHAPTER 2: SYSTEM ANALYSIS
   2.1 Project Planning (Feasibility study: Technical, Operational, Economic).
   2.2 Project Scheduling (Full ASCII Gantt Chart / Timeline across 12 weeks: Requirements, Hardware Prototyping, Backend Engine, ML Training, React Frontend, System Integration, Testing).
   2.3 Software Requirement Specifications (SRS) (Detailed Functional Requirements FR1-FR8, Non-Functional Requirements NFR1-NFR5, Hardware & Software Requirements).
   2.4 Software Engineering Paradigm Applied (Agile Iterative Spiral Model with justification).
   2.5 Data Model & System Diagrams (Provide complete ASCII text diagrams):
       - Data Flow Diagram (DFD Level 0 - Context Level).
       - Data Flow Diagram (DFD Level 1 - Subsystem Decomposition).
       - Data Flow Diagram (DFD Level 2 - Detailed Trust Evaluation Engine).
       - UML Sequence Diagram (Node Telemetry -> Broker -> Trust Engine -> WebSocket -> React UI & Reverse Quarantine Loop).
       - UML State Machine Diagram (States: INITIALIZING -> ACTIVE -> WARNING -> QUARANTINED -> REINSTATED).
       - Entity-Relationship (ER) Diagram (Entities: Device, TelemetryLog, SecurityAlert).

4. CHAPTER 3: SYSTEM DESIGN
   3.1 Modularization Details (Module 1: Edge Telemetry Perception, Module 2: MQTT Routing Bridge, Module 3: Zero-Trust Scoring & ML Isolation Forest, Module 4: Live WebSocket Broadcast, Module 5: React Cyber SOC Dashboard, Module 6: Autonomous Reverse Isolation Loop). Include student effort estimation table.
   3.2 Data Integrity and Constraints (Primary Keys, Foreign Keys, Range Constraints, Cryptographic Tokens).
   3.3 Database & Object-Oriented Design (Complete DDL / Schema definitions for devices, telemetry_logs, security_alerts).
   3.4 User Interface Design (Layout wireframes of the SOC Dashboard: Tactical HUD Header, Radial SVG Trust Meter, Sensor Telemetry Pods, Spatial PIR Sweep Radar, Recharts Dual Horizon, Attack Simulation Deck).

5. CHAPTER 4: CODING
   4.1 Complete Core Coding Modules (Key logic excerpts for trust_engine.py, main.py, mqtt_bridge.py, esp32_firmware.ino).
   4.2 Comments and Technical Description for each code block.
   4.3 Standardization of Coding & Code Efficiency (Asynchronous I/O, O(1) in-memory scoring, vectorized numpy operations).
   4.4 Error Handling & Fault Tolerance (Exception trapping, auto-reconnection on MQTT drop, WebSocket heartbeat).
   4.5 Parameters Calling / Passing (JSON telemetry payloads, control topic serialization).
   4.6 Validation Checks (Schema validation via Pydantic, numeric bounds, null-checks).

6. CHAPTER 5: TESTING & DEBUGGING
   5.1 Functional Testing (Test Cases Table: TC01 Normal Baseline, TC02 Temperature Spike Anomaly, TC03 Packet Flood DoS Attack, TC04 Physical Bounds Breach, TC05 Unauthorized Token Injection, TC06 Manual Kill-Switch Override).
   5.2 Structural / White-Box Testing (Path coverage of trust evaluation conditionals).
   5.3 Unit Testing (Isolated verification of TrustEngine.evaluate and ML Isolation Forest).
   5.4 Integration Testing (ESP32 -> MQTT Broker -> FastAPI -> WebSocket -> React Dashboard pipeline).
   5.5 System Testing (End-to-end stress testing under rapid packet delivery).
   5.6 Debugging Log & Resolution (Resolving Windows Mosquitto localhost-only binding via custom TCP Bridge, fixing baud rate latency).

7. CHAPTER 6: CONCLUSION & FUTURE ENHANCEMENTS
   6.1 Conclusion (Summary of achievements, performance metrics, zero-trust enforcement success).
   6.2 Future Scope (Edge-ML deployment via TinyML on ESP32, Blockchain-based decentralized ledger for audit logs, Elliptic Curve Cryptography ECDSA).

8. CHAPTER 7: SCREENSHOTS & PROOF OF EXECUTION
   Detailed descriptive layout of the 6 essential project screenshots to include:
   - Fig 7.1: Active Cyber SOC Operations Dashboard (Healthy Node, Trust Score 100).
   - Fig 7.2: Automated Red Alert Quarantine Triggered (Trust Score < 50, Red LED & Buzzer Activated).
   - Fig 7.3: Interactive Attack Simulation & Defense Test Deck.
   - Fig 7.4: FastAPI Interactive Swagger Documentation (http://localhost:8000/docs).
   - Fig 7.5: Arduino IDE Serial Monitor Telemetry Logs @ 115200 baud.
   - Fig 7.6: Real-time Recharts Trust vs. Temperature Dual Trend Horizon.

9. CHAPTER 8: BIBLIOGRAPHY & REFERENCES
   Complete academic references in standard IEEE citation format (NIST SP 800-207 Zero-Trust Architecture, Liu et al. Isolation Forest paper, FastAPI, MQTT v5.0 OASIS standard, React documentation).

Please generate the report thoroughly, rigorously, and without skipping sections, following formal technical university prose suitable for final minor project submission.
```

---

### 📋 END OF PROMPT — COMPLETE REFERENCE DATA FOR REPORT

The sections below contain the exact raw engineering facts, mathematical models, circuit pinouts, code listings, and test case tables ready for your report.

---

## 1. College Title & Preliminary Template Data

### Cover Page Header:
- **Institution**: VIDYAVAHINI FIRST GRADE COLLEGE
- **Affiliation**: Affiliated to Tumkur University
- **Location**: B.H. Road, Tumkur - 572102, Karnataka, India
- **Department**: Department of Computer Science & Applications
- **Degree**: Bachelor of Computer Applications (BCA) / B.Sc (Computer Science) - V Semester
- **Course**: Minor Project Report (Course Code: BCA-505 / Practical Project)
- **Project Title**: **TRUSTMESH: Autonomous Zero-Trust IoT Endpoint Continuous Verification and Anomaly Detection Orchestrator**

### Certificate Page Verbiage:
> *"This is to certify that the Minor Project Report entitled **TRUSTMESH: Autonomous Zero-Trust IoT Endpoint Continuous Verification and Anomaly Detection Orchestrator** is a bonafide work carried out by the student team in partial fulfillment of the requirements for the award of the Degree of Bachelor of Computer Applications by Tumkur University during the academic year 2026. The project has been approved as it satisfies the academic requirements in respect of project work prescribed for the Minor Project."*

---

## 2. Comprehensive System Analysis & Diagrams

### 2.1 Project Scheduling & Gantt Chart (12-Week Academic Lifecycle)

```text
+----------------------------------------------------+--------------------------------------------------+
| TASK NAME                                          | W1  W2  W3  W4  W5  W6  W7  W8  W9  W10 W11 W12 |
+----------------------------------------------------+--------------------------------------------------+
| 1. Literature Survey & Zero-Trust Formulation      | [====]                                           |
| 2. Hardware Circuit Design & Pin Mapping (ESP32)   |     [====]                                       |
| 3. Mosquitto MQTT Broker & Protocol Configuration  |         [====]                                   |
| 4. Mathematical Trust Engine & Isolation Forest AI |             [========]                           |
| 5. FastAPI Backend & WebSocket Ingestion Pipeline  |                 [========]                       |
| 6. React Cyber SOC Dashboard Development           |                         [========]               |
| 7. Bi-Directional Quarantine Feedback Integration  |                             [====]               |
| 8. Adversarial Attack Testing & Anomaly Tuning     |                                 [====]           |
| 9. Documentation, Report Compilation & Final Viva  |                                     [========]   |
+----------------------------------------------------+--------------------------------------------------+
```

---

### 2.2 Data Flow Diagrams (DFDs)

#### Level 0 DFD (Context Level Diagram)
```text
  +------------------+                    +------------------------------------+                    +------------------+
  |                  |    Telemetry JSON  |                                    |   WebSocket Stream |                  |
  |  ESP32 Edge Node | -----------------> |       TRUSTMESH ORCHESTRATOR       | -----------------> |    Cyber SOC     |
  | (Hardware Node)  | <----------------- |    (Zero-Trust Security Engine)    | <----------------- | Operations Center|
  |                  |   Quarantine /     |                                    |    Admin Manual    | (React Dashboard)|
  +------------------+   Reinstate Action +------------------------------------+    Intervention    +------------------+
```

#### Level 1 DFD (Subsystem Decomposition)
```text
 [ESP32 Node]
      |
      | 1.0 Telemetry Stream (JSON over MQTT:1883)
      v
+-----------------------------+
| 1.0 MQTT Ingestion Bridge   |
+-----------------------------+
      |
      | 2.0 Parsed Payload (device_id, token, temp, hum, motion, timestamp)
      v
+-----------------------------+       Query Device       +---------------------+
| 2.0 Trust Evaluation Engine | <----------------------> | D1: Devices Table   |
|     (Isolation Forest ML)   |                          +---------------------+
+-----------------------------+
      |               |
      | Alerts & Log  | Evaluation Result (Trust Score, Anomaly Status)
      v               v
+------------------+  +------------------------------------+
| D2: Alert Logs   |  | 3.0 Quarantine Decision Controller |
| D3: Telemetry Log|  +------------------------------------+
+------------------+       |                          |
                           | Should Quarantine == True| Broadcast Stream
                           v                          v
                   +-------------------+      +-------------------------+
                   | 4.0 Reverse MQTT  |      | 5.0 WebSocket Manager   |
                   | Control Publisher |      +-------------------------+
                   +-------------------+                  |
                           | Reverse Control Packet       v
                           v                       [React SOC Dashboard]
                     [ESP32 Hardware]
```

#### Level 2 DFD (Detailed Trust Evaluation Engine)
```text
 [Raw Payload: token, temp, hum, delta_t]
      |
      +---> [P2.1 Token Verifier] ---------> Output C_auth (100.0 or 0.0)
      |
      +---> [P2.2 Timing / Cadence Calc] --> Output C_freq (10.0, 50.0, 100.0)
      |
      +---> [P2.3 Range Bounds Validator] -> Output C_data Base (20.0 or 100.0)
      |
      +---> [P2.4 Isolation Forest AI] ----> Feature Vector [delta_t, |Delta_T|, |Delta_H|]
      |                                              |
      |                                              v
      |                                      Output: y in {-1, 1}
      |                                      If -1 (Anomaly): Deduct 20 pts
      v
 [P2.5 Weighted Multi-Factor Combiner]
      |
      | Trust = 0.30*C_auth + 0.25*C_freq + 0.25*C_data + 0.20*C_avail
      v
 [Trust Score: 0.0 - 100.0] ---> [P2.6 Threshold Policy (Trust < 50?)] ---> Action
```

---

### 2.3 UML Sequence Diagram (End-to-End Pipeline)

```text
ESP32 Node           MQTT Broker          FastAPI Core          SQLite DB          SOC Dashboard
    |                     |                     |                   |                    |
    |-- Publish Telemetry>|                     |                   |                    |
    |   trustmesh/telemetry                     |                   |                    |
    |                     |--- On Message ----->|                   |                    |
    |                     |    deliver payload  |                   |                    |
    |                     |                     |-- Query Device -->|                    |
    |                     |                     |<- Device Record --|                    |
    |                     |                     |                                        |
    |                     |                     |-- [Execute Trust Formula & ML]         |
    |                     |                     |   Trust = 0.30*Ca + 0.25*Cf + ...      |
    |                     |                     |                                        |
    |                     |                     |-- Insert Log & Alerts ---------------->|
    |                     |                     |                                        |
    |                     |                     |-- Broadcast WebSocket Stream --------->|
    |                     |                     |   {"type":"TELEMETRY_UPDATE",...}      | [Update UI Gauge,
    |                     |                     |                                        |  Radar, Trendline]
    |                     |                     |-- [If Trust < 50.0 (ANOMALY)]          |
    |                     |<- Publish Control --|                                        |
    |                     |   {"action":"QUARANTINE"}                                    |
    |<- Forward Control --|                     |                                        |
    |   trustmesh/control |                     |                                        |
    |                                           |                                        |
    |-- [Physical Feedback]:                    |                                        |
    |   - Turn OFF Green LED (GPIO 18)          |                                        |
    |   - Turn ON Red LED (GPIO 19)             |                                        |
    |   - Pulse Buzzer 2x (GPIO 21)             |                                        |
    v                                           v                                        v
```

---

### 2.4 Entity-Relationship (ER) Diagram

```text
+-----------------------+              +-----------------------+
|        DEVICES        | 1          * |    TELEMETRY_LOGS     |
+-----------------------+--------------+-----------------------+
| PK  id (Integer)      |              | PK  id (Integer)      |
|     device_id (String)|              | FK  device_id (String)|
|     name (String)     |              |     temperature (Real)|
|     auth_token(String)|              |     humidity (Real)   |
|     status (String)   |              |     motion (Integer)  |
|     current_trust(Real|              |     trust_score (Real)|
|     last_seen (Date)  |              |     timestamp (Date)  |
+-----------------------+              +-----------------------+
            | 1
            |
            | *
+-----------------------+
|    SECURITY_ALERTS    |
+-----------------------+
| PK  id (Integer)      |
| FK  device_id (String)|
|     alert_type(String)|
|     severity (String) |
|     description(Text) |
|     resolved (Boolean)|
|     timestamp (Date)  |
+-----------------------+
```

---

## 3. Hardware Circuit Specifications

| Component | ESP32 GPIO Pin | Description | Purpose |
| :--- | :--- | :--- | :--- |
| **DHT11 Data** | **GPIO 4** | Bidirectional 1-Wire Serial Data | Reads Ambient Temperature & Humidity |
| **PIR Motion Out** | **GPIO 5** | Digital Input Logic (HIGH / LOW) | Detects Spatial Human Motion / Intrusion |
| **Green Status LED**| **GPIO 18** | Digital Output (220Ω series resistor) | Normal Healthy Operation Indicator |
| **Red Alert LED** | **GPIO 19** | Digital Output (220Ω series resistor) | Active Zero-Trust Quarantine Indicator |
| **Active Buzzer** | **GPIO 21** | Digital Output (Active HIGH) | Audible Security Alarm on Isolation |
| **Power & Ground** | **3.3V / GND** | Regulated DC Bus Rail | Power distribution for sensors & indicators|

---

## 4. Complete Mathematical Trust Engine Formulation

### Equation 1: Multi-Factor Weighted Trust Score
$$T(t) = w_{\text{auth}} \cdot C_{\text{auth}} + w_{\text{freq}} \cdot C_{\text{freq}} + w_{\text{data}} \cdot C_{\text{data}} + w_{\text{avail}} \cdot C_{\text{avail}}$$

Where:
- $w_{\text{auth}} = 0.30$ (Cryptographic Identity Verification Weight)
- $w_{\text{freq}} = 0.25$ (Transmission Cadence & Rate Compliance Weight)
- $w_{\text{data}} = 0.25$ (Sensor Boundary & Isolation Forest AI Weight)
- $w_{\text{avail}} = 0.20$ (Node Availability & Heartbeat Continuity Weight)

### Equation 2: Authentication Compliance Vector
$$C_{\text{auth}} = \begin{cases} 100.0 & \text{if } \text{token}_{\text{received}} == \text{token}_{\text{registered}} \\ 0.0 & \text{otherwise} \quad (\text{Triggers CRITICAL Alert}) \end{cases}$$

### Equation 3: Frequency / Packet Timing Compliance Vector
Let $\Delta t = t_{\text{current}} - t_{\text{previous}}$ in seconds:
$$C_{\text{freq}} = \begin{cases} 10.0 & \text{if } \Delta t < 1.0\text{s} \quad (\text{Flooding / DoS Violation}) \\ 50.0 & \text{if } \Delta t > 15.0\text{s} \quad (\text{Intermittent Timeout}) \\ 100.0 & \text{if } 1.0\text{s} \le \Delta t \le 15.0\text{s} \quad (\text{Nominal Interval}) \end{cases}$$

### Equation 4: Sensor Physical & Machine Learning Variance Vector
$$C_{\text{data}} = 100.0$$
- **Physical Boundary Penalty**:
  $$\text{If } (T < -10^\circ\text{C} \lor T > 65^\circ\text{C} \lor H < 0\% \lor H > 100\%) \implies C_{\text{data}} = 20.0$$
- **Differential Rate of Change Penalty**:
  $$\text{If } |T_{\text{current}} - T_{\text{previous}}| > 12.0^\circ\text{C} \implies C_{\text{data}} = \min(C_{\text{data}}, 30.0)$$
- **Unsupervised Isolation Forest Scoring**:
  $$\text{Feature Vector: } \mathbf{x} = [\Delta t, |\Delta T|, |\Delta H|]$$
  $$\text{If } \text{IsolationForest.predict}(\mathbf{x}) == -1 \implies C_{\text{data}} = \max(0.0, C_{\text{data}} - 20.0)$$

### Equation 5: Autonomous Quarantine Trigger Function
$$\text{Policy}(\mathbf{X}) = \begin{cases} \text{ISOLATE} & \text{if } T(t) < 50.0 \lor \exists a \in \text{Alerts} \text{ with } \text{severity} = \text{CRITICAL} \\ \text{PERMIT} & \text{otherwise} \end{cases}$$

---

## 5. Testing & Verification Matrices (Chapter 5 Data)

| Test ID | Test Scenario | Input Stimulus | Expected Trust Score | AI / Rule Detection Flag | Physical Hardware Reaction |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC01** | Nominal Cadence | $\Delta t = 4.0\text{s}, T = 24.5^\circ\text{C}, H = 55\%$ | $100.0$ (Nominal) | Clustered in baseline | Green LED ON, Red LED OFF |
| **TC02** | Temperature Spike | Sudden Jump of $+22.0^\circ\text{C}$ in $<4\text{s}$ | $65.0$ (Warning) | `TEMPERATURE_SPIKE` | Warning badge on SOC UI |
| **TC03** | Packet Flood DoS | 4 bursts arriving at $\Delta t < 0.2\text{s}$ | $37.5$ (Breached) | `RATE_ANOMALY` | **Quarantined**: Red LED ON, Buzzer 2x |
| **TC04** | Range Violation | $T = 96.5^\circ\text{C}$ (Exceeds $65^\circ\text{C}$) | $42.5$ (Breached) | `SENSOR_RANGE_BREACH` | **Quarantined**: Red LED ON, Buzzer 2x |
| **TC05** | Unauthorized Token | `token = "ROGUE_TOKEN_99"` | $20.0$ (Critical) | `AUTH_FAILURE` (CRITICAL) | **Quarantined**: Immediate Isolation |
| **TC06** | Manual Kill-Switch | User clicks "Emergency Quarantine" | $20.0$ (Override) | `MANUAL_QUARANTINE` | Reverse MQTT dispatched, Red LED ON |
| **TC07** | Node Reinstatement | User clicks "Reinstate Device" | $100.0$ (Restored) | `NODE_REINSTATED` | Red LED OFF, Green LED Restored |

---

## 6. Official Tumkur University Syllabus Requirements Checklist

- [x] **Project Category Defined**: IoT Cyber-Physical Security, Zero-Trust Architecture, Unsupervised ML.
- [x] **Project Planning & Scheduling**: Complete 12-week ASCII Gantt Chart provided.
- [x] **Software Engineering Paradigm**: Agile Iterative Spiral Model detailed with rationale.
- [x] **System Modeling**: Context DFD (Level 0), Level 1, Level 2 DFDs, Sequence Diagram, State Diagram, ER Diagram included.
- [x] **Modular Structure & Effort Estimation**: 6 distinct modules identified with student development effort mapped.
- [x] **Data Integrity & Constraints**: Database schema, primary/foreign keys, token verification detailed.
- [x] **Testing Methodologies**: Functional, Structural, Unit, Integration, System, and Debugging logged with full test case table.
- [x] **Security Implementations**: Multi-layer defense (cryptographic token, behavioral rate limiting, physical hardware kill-switch).
- [x] **Screenshots Guidance**: Clear layout describing all 6 operational figures.
- [x] **Bibliography**: IEEE citation format provided.
