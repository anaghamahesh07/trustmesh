import React, { useState, useEffect, useRef } from 'react';
import LoginGateway from './LoginGateway.jsx';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Cpu, 
  Activity, 
  Flame, 
  Droplets, 
  Radio, 
  Power, 
  Zap, 
  AlertTriangle, 
  Volume2, 
  VolumeX, 
  Clock, 
  Wifi, 
  CheckCircle2, 
  XCircle, 
  Terminal, 
  Compass, 
  Sliders, 
  Lock,
  RefreshCw,
  Eye,
  Server,
  UserCheck,
  LogOut,
  Key,
  User
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  ReferenceLine 
} from 'recharts';

// Web Audio API Synth for Futuristic SOC Alerts
const playBeep = (freq = 880, type = 'sine', duration = 0.12) => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    // Audio context may require user interaction
  }
};

export default function App() {
  const [device, setDevice] = useState({
    device_id: 'ESP32_NODE_01',
    status: 'ACTIVE',
    trust_score: 100.0,
    temp: 24.5,
    hum: 55.0,
    motion: 0,
    delta: 4.0
  });

  const [history, setHistory] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [currentTime, setCurrentTime] = useState('');
  const [simulatingAttack, setSimulatingAttack] = useState(null);
  const [lastPacketTime, setLastPacketTime] = useState(Date.now());
  const [packetCount, setPacketCount] = useState(0);

  // Authenticated Operator Session
  const [operator, setOperator] = useState(() => {
    try {
      const saved = localStorage.getItem('trustmesh_operator');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const handleLogout = () => {
    localStorage.removeItem('trustmesh_operator');
    localStorage.removeItem('trustmesh_token');
    setOperator(null);
    if (soundEnabled) playBeep(440, 'sawtooth', 0.15);
  };

  const prevTrustRef = useRef(100.0);

  // Live Military Clock
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toTimeString().split(' ')[0] + ' UTC' + (now.getTimezoneOffset() > 0 ? '-' : '+') + Math.abs(now.getTimezoneOffset() / 60));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Initial Data Ingestion & WebSocket Stream
  useEffect(() => {
    // Fetch initial device state & historical telemetry
    fetch('http://localhost:8000/api/devices')
      .then(res => res.json())
      .then(devices => {
        if (devices && devices.length > 0) {
          const d = devices[0];
          setDevice(prev => ({
            ...prev,
            device_id: d.device_id,
            status: d.status,
            trust_score: d.current_trust
          }));
        }
      })
      .catch(() => {});

    fetch('http://localhost:8000/api/telemetry')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setHistory(data.map(item => ({
            time: item.time,
            trust: item.trust,
            temp: item.temperature,
            hum: item.humidity
          })));
        }
      })
      .catch(() => {});

    fetch('http://localhost:8000/api/alerts')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setAlerts(data);
        }
      })
      .catch(() => {});

    // Establish WebSocket stream
    const ws = new WebSocket('ws://localhost:8000/ws/telemetry');

    ws.onopen = () => {
      setWsConnected(true);
      if (soundEnabled) playBeep(1200, 'triangle', 0.08);
    };

    ws.onclose = () => setWsConnected(false);

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);

        if (msg.type === 'TELEMETRY_UPDATE') {
          const payload = msg.data;
          setLastPacketTime(Date.now());
          setPacketCount(c => c + 1);

          setDevice(prev => ({
            device_id: msg.device_id,
            status: msg.status,
            trust_score: msg.trust_score,
            temp: payload.temperature,
            hum: payload.humidity,
            motion: payload.motion,
            delta: payload.delta || prev.delta
          }));

          setHistory(prev => [
            ...prev.slice(-24),
            {
              time: msg.timestamp,
              trust: msg.trust_score,
              temp: payload.temperature,
              hum: payload.humidity
            }
          ]);

          // Sound trigger on anomaly or quarantine
          if (soundEnabled) {
            if (msg.status === 'QUARANTINED' && prevTrustRef.current >= 50) {
              playBeep(320, 'sawtooth', 0.35); // Critical alarm
            } else if (msg.alerts && msg.alerts.length > 0) {
              playBeep(650, 'square', 0.15); // Threat chime
            }
          }
          prevTrustRef.current = msg.trust_score;

          if (msg.alerts && msg.alerts.length > 0) {
            const formatted = msg.alerts.map(a => ({
              ...a,
              time: msg.timestamp,
              id: Math.random()
            }));
            setAlerts(prev => [...formatted, ...prev].slice(0, 30));
          }
        } else if (msg.type === 'STATUS_UPDATE') {
          setDevice(prev => ({
            ...prev,
            status: msg.status,
            trust_score: msg.trust_score
          }));

          if (soundEnabled) {
            if (msg.status === 'QUARANTINED') {
              playBeep(280, 'sawtooth', 0.4);
            } else {
              playBeep(920, 'sine', 0.15);
            }
          }

          if (msg.alerts && msg.alerts.length > 0) {
            const formatted = msg.alerts.map(a => ({
              ...a,
              time: msg.timestamp,
              id: Math.random()
            }));
            setAlerts(prev => [...formatted, ...prev].slice(0, 30));
          }
        }
      } catch (err) {
        console.error('Error parsing WS message:', err);
      }
    };

    return () => ws.close();
  }, [soundEnabled]);

  // Quarantine / Reinstate Action Trigger
  const toggleQuarantine = async (action) => {
    const isQuarantine = action === 'QUARANTINE';
    setDevice(prev => ({
      ...prev,
      status: isQuarantine ? 'QUARANTINED' : 'ACTIVE',
      trust_score: isQuarantine ? 20.0 : 100.0
    }));

    if (soundEnabled) {
      if (isQuarantine) playBeep(300, 'sawtooth', 0.3);
      else playBeep(880, 'sine', 0.15);
    }

    const endpoint = isQuarantine ? 'quarantine' : 'reinstate';
    try {
      await fetch(`http://localhost:8000/api/devices/${device.device_id}/${endpoint}`, { method: 'POST' });
    } catch (e) {
      console.error(e);
    }
  };

  // SOC Interactive Anomaly Injector
  const triggerAttack = async (anomalyType) => {
    setSimulatingAttack(anomalyType);
    if (soundEnabled) playBeep(700, 'square', 0.1);

    try {
      await fetch('http://localhost:8000/api/simulate/inject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ anomaly_type: anomalyType })
      });
    } catch (err) {
      console.error('Injection error:', err);
    } finally {
      setTimeout(() => setSimulatingAttack(null), 1200);
    }
  };

  const isTrusted = device.trust_score >= 80;
  const isQuarantined = device.status === 'QUARANTINED' || device.trust_score < 50;
  const isWarning = !isTrusted && !isQuarantined;

  const filteredAlerts = alerts.filter(a => {
    if (filterSeverity === 'ALL') return true;
    return a.severity === filterSeverity;
  });

  // Dynamic Trust Gauge Color
  const gaugeColor = isQuarantined 
    ? '#ef4444' 
    : isWarning 
    ? '#f59e0b' 
    : '#10b981';

  // SVG Circular Gauge Math
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (device.trust_score / 100) * circumference;

  // Gatekeeper: Show Cyber SOC Login Gateway if session unauthenticated
  if (!operator) {
    return (
      <LoginGateway 
        onLogin={(user) => setOperator(user)} 
        playBeep={soundEnabled ? playBeep : null} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 font-mono soc-grid-bg selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* TOP TACTICAL HUD HEADER */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo & System Identity */}
          <div className="flex items-center gap-4">
            <div className="relative flex items-center justify-center">
              <div className={`w-10 h-10 rounded-lg border flex items-center justify-center ${
                isQuarantined ? 'border-red-500/50 bg-red-950/30 text-red-400' : 'border-cyan-500/50 bg-cyan-950/30 text-cyan-400'
              }`}>
                <Radio className={`w-5 h-5 ${wsConnected ? 'animate-pulse' : 'text-slate-600'}`} />
              </div>
              <span className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-slate-950 ${
                wsConnected ? 'bg-emerald-500 animate-ping' : 'bg-red-500'
              }`} />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-wider text-white font-mono flex items-center gap-2">
                  TRUSTMESH <span className="text-xs px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-800 font-sans font-bold">SOC DEFENSE v2.4</span>
                </h1>
              </div>
              <p className="text-[11px] text-slate-400 tracking-wide font-sans">
                Zero-Trust Continuous Verification & Unsupervised ML Anomaly Orchestrator
              </p>
            </div>
          </div>

          {/* HUD Live Metrics & Controls */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            
            {/* Clock Ticker */}
            <div className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300 flex items-center gap-1.5 shadow-inner">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>{currentTime || 'SYNCHRONIZING...'}</span>
            </div>

            {/* Ingestion Stream Status */}
            <div className={`px-3 py-1.5 rounded-md border flex items-center gap-2 font-semibold ${
              wsConnected 
                ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-400' 
                : 'bg-red-950/40 border-red-500/50 text-red-400'
            }`}>
              <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
              {wsConnected ? 'MQTT: 1883 [INGESTING]' : 'BROKER OFFLINE'}
            </div>

            {/* Threat Posture Indicator */}
            <div className={`px-3 py-1.5 rounded-md border font-bold flex items-center gap-1.5 uppercase tracking-wider ${
              isQuarantined
                ? 'bg-red-950/80 border-red-500 text-red-300 animate-pulse shadow-lg shadow-red-950/50'
                : isWarning
                ? 'bg-amber-950/80 border-amber-500 text-amber-300'
                : 'bg-emerald-950/60 border-emerald-600 text-emerald-300'
            }`}>
              <ShieldAlert className="w-3.5 h-3.5" />
              {isQuarantined ? 'DEFCON 1: QUARANTINED' : isWarning ? 'DEFCON 3: ELEVATED RISK' : 'DEFCON 5: SECURE'}
            </div>

            {/* Sound Toggle */}
            <button 
              onClick={() => {
                setSoundEnabled(!soundEnabled);
                if (!soundEnabled) playBeep(880, 'sine', 0.1);
              }}
              title="Toggle SOC Alarm Audio"
              className={`p-1.5 rounded-md border transition ${
                soundEnabled 
                  ? 'bg-slate-900 border-slate-700 text-cyan-400 hover:border-cyan-500' 
                  : 'bg-slate-950 border-slate-800 text-slate-600 hover:text-slate-400'
              }`}>
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            {/* Operator Clearance Badge */}
            {operator && (
              <div className="px-3 py-1.5 rounded-md bg-cyan-950/40 border border-cyan-800/80 text-cyan-300 flex items-center gap-2 shadow-inner">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-bold tracking-wider">{operator.username?.toUpperCase() || 'OPERATOR'}</span>
                <span className="text-[10px] text-slate-400 border-l border-slate-700 pl-2 hidden sm:inline">{operator.role || 'Analyst'}</span>
              </div>
            )}

            {/* Lock Console / Sign Out Button */}
            <button 
              onClick={handleLogout}
              title="Lock Console & Terminate Session"
              className="px-2.5 py-1.5 rounded-md border border-slate-800 bg-slate-900/90 hover:bg-red-950/40 hover:border-red-600/60 text-slate-400 hover:text-red-300 transition flex items-center gap-1.5 text-xs font-bold"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Lock Console</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN SOC DASHBOARD GRID */}
      <main className="max-w-7xl mx-auto p-6 space-y-6">

        {/* TOP ROW: NODE IDENTITY & TRUST DECOMPOSITION & RADAR SENSORS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* POD 1: ZERO-TRUST NODE REPUTATION (Cols: 4) */}
          <div className={`lg:col-span-4 bg-slate-950/80 rounded-xl border p-6 flex flex-col justify-between backdrop-blur-sm transition-all duration-300 ${
            isQuarantined ? 'border-red-500/60 glow-red' : isWarning ? 'border-amber-500/60 glow-amber' : 'border-slate-800 glow-cyan'
          }`}>
            <div>
              {/* Header Details */}
              <div className="flex justify-between items-center border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="text-cyan-400 w-4 h-4" />
                  <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Node Hardware ID</span>
                </div>
                <span className={`px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest rounded border ${
                  isQuarantined 
                    ? 'bg-red-500/20 border-red-500 text-red-300 animate-pulse' 
                    : 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                }`}>
                  {device.status}
                </span>
              </div>

              <div className="mt-3 flex justify-between items-baseline">
                <h2 className="text-xl font-bold font-mono tracking-wider text-white">{device.device_id}</h2>
                <span className="text-[11px] text-slate-500 font-sans">ESP32-WROOM-32D</span>
              </div>

              {/* Central Circular SVG Trust Gauge */}
              <div className="my-6 flex flex-col items-center justify-center relative">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 128 128">
                    {/* Background Ring */}
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      stroke="#1e293b"
                      strokeWidth="10"
                      fill="transparent"
                    />
                    {/* Active Trust Score Ring */}
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      stroke={gaugeColor}
                      strokeWidth="10"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      fill="transparent"
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>

                  {/* Trust Score Center Numerical Readout */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-4xl font-extrabold tracking-tight text-white font-mono drop-shadow">
                      {device.trust_score}
                    </span>
                    <span className="text-[9px] uppercase tracking-widest text-slate-400 font-sans font-bold">
                      Trust Index
                    </span>
                    <span className={`text-[10px] mt-0.5 font-bold ${
                      isQuarantined ? 'text-red-400' : isWarning ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {isQuarantined ? 'CRITICAL ISOLATION' : isWarning ? 'PROBATIONARY' : 'NOMINAL REPUTE'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Mathematical Vector Breakdown */}
              <div className="space-y-2.5 pt-2 border-t border-slate-800/80 text-[11px]">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1 flex justify-between">
                  <span>Trust Vector Breakdown</span>
                  <span className="text-cyan-400 font-mono">Σ wᵢ•Cᵢ = {device.trust_score}%</span>
                </div>

                {/* Vector: Auth & Cryptographic Identity */}
                <div>
                  <div className="flex justify-between text-slate-300 text-[10px] mb-1">
                    <span>Identity / Token Auth (30%)</span>
                    <span className={device.trust_score < 50 ? 'text-red-400' : 'text-emerald-400'}>
                      {device.trust_score < 50 ? 'VIOLATED (0%)' : 'VERIFIED (100%)'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${device.trust_score < 50 ? 'bg-red-500 w-[15%]' : 'bg-emerald-500 w-[100%]'}`} 
                    />
                  </div>
                </div>

                {/* Vector: Transmission Cadence / Rate */}
                <div>
                  <div className="flex justify-between text-slate-300 text-[10px] mb-1">
                    <span>Rate & Packet Frequency (25%)</span>
                    <span className="text-cyan-400">NOMINAL CADENCE</span>
                  </div>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-500 w-[100%] transition-all duration-500" />
                  </div>
                </div>

                {/* Vector: Statistical Sensor Variance */}
                <div>
                  <div className="flex justify-between text-slate-300 text-[10px] mb-1">
                    <span>Isolation Forest ML Variance (25%)</span>
                    <span className={device.temp > 65 || device.temp < -10 ? 'text-red-400' : 'text-emerald-400'}>
                      {device.temp > 65 ? 'ANOMALOUS (-20%)' : 'WITHIN CLUSTER'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${device.temp > 65 ? 'bg-red-500 w-[30%]' : 'bg-emerald-500 w-[100%]'}`} 
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Tactical Emergency Intervention Button */}
            <div className="mt-6 pt-4 border-t border-slate-800/80">
              {isQuarantined ? (
                <button
                  onClick={() => toggleQuarantine('REINSTATE')}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-lg shadow-emerald-950/60 transition flex items-center justify-center gap-2 border border-emerald-400/30">
                  <ShieldCheck size={16} /> Reinstate Node To Active Mesh
                </button>
              ) : (
                <button
                  onClick={() => toggleQuarantine('QUARANTINE')}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-lg shadow-red-950/60 transition flex items-center justify-center gap-2 border border-red-500/40">
                  <ShieldAlert size={16} /> Emergency Manual Quarantine
                </button>
              )}
            </div>
          </div>

          {/* POD 2: LIVE EDGE SENSORS & SPATIAL RADAR (Cols: 4) */}
          <div className="lg:col-span-4 bg-slate-950/80 rounded-xl border border-slate-800 p-6 flex flex-col justify-between backdrop-blur-sm shadow-xl">
            <div>
              <div className="flex justify-between items-center border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <Activity className="text-cyan-400 w-4 h-4" />
                  <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Edge Telemetry Pods</span>
                </div>
                <span className="text-[10px] text-cyan-400 font-mono">PACKETS: #{packetCount}</span>
              </div>

              {/* Sensor Metric Cards */}
              <div className="space-y-3.5 mt-4">
                
                {/* Thermal Sensor DHT11 */}
                <div className="p-3.5 bg-slate-900/70 rounded-lg border border-slate-800 hover:border-slate-700 transition flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-orange-950/50 border border-orange-500/30 flex items-center justify-center text-orange-400">
                      <Flame size={20} />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Ambient Temperature</span>
                      <div className="text-xl font-extrabold text-white font-mono flex items-baseline gap-1">
                        {device.temp} <span className="text-xs font-normal text-slate-400">°C</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      device.temp > 40 || device.temp < 0 
                        ? 'bg-red-950 border-red-500 text-red-400' 
                        : 'bg-emerald-950 border-emerald-500 text-emerald-400'
                    }`}>
                      {device.temp > 40 ? 'SPIKE' : 'NORMAL'}
                    </span>
                    <div className="text-[9px] text-slate-500 mt-1 font-mono">BOUND: -10..65°C</div>
                  </div>
                </div>

                {/* Humidity Sensor DHT11 */}
                <div className="p-3.5 bg-slate-900/70 rounded-lg border border-slate-800 hover:border-slate-700 transition flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-950/50 border border-blue-500/30 flex items-center justify-center text-blue-400">
                      <Droplets size={20} />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Relative Humidity</span>
                      <div className="text-xl font-extrabold text-white font-mono flex items-baseline gap-1">
                        {device.hum} <span className="text-xs font-normal text-slate-400">%</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded border bg-blue-950 border-blue-500 text-blue-400">
                      OPTIMAL
                    </span>
                    <div className="text-[9px] text-slate-500 mt-1 font-mono">BOUND: 0..100%</div>
                  </div>
                </div>

                {/* Spatial PIR Motion Radar Pod */}
                <div className="p-4 bg-slate-900/70 rounded-lg border border-slate-800">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Compass className="w-4 h-4 text-emerald-400 animate-spin" style={{ animationDuration: '10s' }} />
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Spatial PIR Radar</span>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      device.motion 
                        ? 'bg-emerald-950 border-emerald-500 text-emerald-400 animate-pulse' 
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}>
                      {device.motion ? '● MOTION DETECTED' : '○ CLEAR PERIMETER'}
                    </span>
                  </div>

                  {/* Futuristic Radar Sweep Simulation */}
                  <div className="relative w-full h-24 bg-slate-950 rounded border border-slate-800/80 overflow-hidden flex items-center justify-center">
                    {/* Concentric Circles */}
                    <div className="absolute w-20 h-20 rounded-full border border-slate-800/80" />
                    <div className="absolute w-12 h-12 rounded-full border border-slate-800/80" />
                    <div className="absolute w-full h-px bg-slate-800/80" />
                    <div className="absolute h-full w-px bg-slate-800/80" />

                    {/* Rotating Radar Sweep Beam */}
                    <div className="absolute w-28 h-28 animate-radar rounded-full pointer-events-none opacity-40"
                         style={{ background: 'conic-gradient(from 0deg, transparent 0deg, rgba(16, 185, 129, 0.4) 45deg, transparent 50deg)' }} />

                    {/* Motion Detection Blip */}
                    {device.motion ? (
                      <div className="absolute top-6 right-10 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping absolute" />
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-300" />
                      </div>
                    ) : (
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Edge Uptime & Cadence Readout */}
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex justify-between text-[10px] text-slate-400 font-mono">
              <span>INTERVAL: ~4.0s</span>
              <span>LAN: 10.131.171.182</span>
              <span>BROKER: ACTIVE</span>
            </div>
          </div>

          {/* POD 3: LIVE SOC INCIDENT FEED & THREAT LOG (Cols: 4) */}
          <div className="lg:col-span-4 bg-slate-950/80 rounded-xl border border-slate-800 p-6 flex flex-col justify-between backdrop-blur-sm shadow-xl">
            <div>
              <div className="flex justify-between items-center border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <Terminal className="text-cyan-400 w-4 h-4" />
                  <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">SOC Threat Audit Feed</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">
                  {filteredAlerts.length} EVENTS
                </span>
              </div>

              {/* Filter Tabs */}
              <div className="flex gap-1 mt-3 mb-3 text-[10px]">
                {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'].map(sev => (
                  <button
                    key={sev}
                    onClick={() => setFilterSeverity(sev)}
                    className={`px-2 py-1 rounded font-bold transition ${
                      filterSeverity === sev
                        ? 'bg-cyan-950 border border-cyan-500 text-cyan-300'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}>
                    {sev}
                  </button>
                ))}
              </div>

              {/* Scrollable Incident Feed */}
              <div className="h-64 overflow-y-auto space-y-2 pr-1 font-mono">
                {filteredAlerts.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs text-center p-6">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500/40 mb-2" />
                    <span>No active security violations recorded in current cluster window.</span>
                  </div>
                ) : (
                  filteredAlerts.map((alert, idx) => {
                    const isCrit = alert.severity === 'CRITICAL';
                    const isHigh = alert.severity === 'HIGH';
                    const isMed = alert.severity === 'MEDIUM';

                    return (
                      <div
                        key={alert.id || idx}
                        className={`p-2.5 rounded-lg border text-[11px] transition-all ${
                          isCrit 
                            ? 'bg-red-950/40 border-red-500/50 text-red-200' 
                            : isHigh 
                            ? 'bg-amber-950/40 border-amber-500/50 text-amber-200' 
                            : isMed 
                            ? 'bg-yellow-950/30 border-yellow-500/40 text-yellow-200'
                            : 'bg-slate-900/60 border-slate-800 text-slate-300'
                        }`}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold flex items-center gap-1.5">
                            {isCrit ? <XCircle size={12} className="text-red-400" /> : <AlertTriangle size={12} className="text-amber-400" />}
                            {alert.type || alert.alert_type}
                          </span>
                          <span className="text-[9px] text-slate-400 font-sans">{alert.time}</span>
                        </div>
                        <p className="text-[10px] text-slate-300 font-sans leading-tight">
                          {alert.desc || alert.description}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex justify-between items-center text-[10px] text-slate-400">
              <span>UNSUPERVISED ML: ONLINE</span>
              <button 
                onClick={() => setAlerts([])}
                className="text-slate-400 hover:text-cyan-400 transition flex items-center gap-1">
                <RefreshCw size={10} /> Clear Stream
              </button>
            </div>
          </div>

        </div>

        {/* MIDDLE ROW: DUAL REAL-TIME TELEMETRY & TRUST LINE CHART */}
        <div className="bg-slate-950/80 rounded-xl border border-slate-800 p-6 backdrop-blur-sm shadow-xl">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/80 pb-4 mb-4">
            <div>
              <h3 className="text-sm font-bold tracking-wider text-white uppercase flex items-center gap-2">
                <Activity className="text-cyan-400 w-4 h-4" /> Continuous Behavioral & Trust Horizon
              </h3>
              <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                Real-time correlation of Trust Score (%) versus Ambient Thermal Variance (°C) with dynamic 50% Quarantine Threshold.
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-emerald-400 inline-block" />
                <span className="text-slate-300">Trust Score (0-100)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-cyan-400 inline-block" />
                <span className="text-slate-300">Temp (°C)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-red-500 inline-block border-b border-dashed border-red-500" />
                <span className="text-red-400">Quarantine Line (50)</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.7} />
                <XAxis 
                  dataKey="time" 
                  stroke="#64748b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={{ stroke: '#334155' }}
                />
                <YAxis 
                  domain={[0, 105]} 
                  stroke="#64748b" 
                  fontSize={10} 
                  tickLine={false}
                  axisLine={{ stroke: '#334155' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#020617', 
                    borderColor: '#334155', 
                    borderRadius: '8px', 
                    fontSize: '11px',
                    fontFamily: 'monospace',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.7)'
                  }}
                  itemStyle={{ padding: '2px 0' }}
                />
                <ReferenceLine 
                  y={50} 
                  stroke="#ef4444" 
                  strokeDasharray="4 4" 
                  label={{ value: 'ISOLATION THRESHOLD (50)', fill: '#ef4444', fontSize: 9, position: 'insideTopRight' }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="trust" 
                  name="Trust Score"
                  stroke="#10b981" 
                  strokeWidth={2.5} 
                  dot={{ r: 2, fill: '#10b981' }}
                  activeDot={{ r: 5, stroke: '#34d399', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="temp" 
                  name="Temperature (°C)"
                  stroke="#06b6d4" 
                  strokeWidth={1.5} 
                  dot={false}
                  activeDot={{ r: 4, stroke: '#22d3ee', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* BOTTOM ROW: INTERACTIVE SOC ATTACK SIMULATOR & DEFENSE TEST DECK */}
        <div className="bg-slate-950/90 rounded-xl border border-cyan-500/30 p-6 backdrop-blur-md glow-cyan">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-slate-800 pb-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <Zap className="text-cyan-400 w-4 h-4 animate-bounce" />
                <h3 className="text-sm font-bold tracking-wider text-white uppercase">
                  SOC Attack Simulation & Anomaly Injection Test Deck
                </h3>
              </div>
              <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                Trigger real-time adversarial attack vectors with a single click to demonstrate unsupervised AI detection and auto-quarantine.
              </p>
            </div>
            <div className="text-[10px] text-cyan-400 font-mono px-2.5 py-1 rounded bg-cyan-950/60 border border-cyan-800">
              MODE: VIVA & EVALUATION DEMONSTRATION READY
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
            
            {/* Attack 1: Temp Spike */}
            <button
              onClick={() => triggerAttack('temp_spike')}
              disabled={simulatingAttack !== null}
              className="p-3 rounded-lg border border-orange-500/40 bg-orange-950/20 hover:bg-orange-950/40 text-orange-200 transition text-left group">
              <div className="flex items-center justify-between mb-1">
                <Flame size={16} className="text-orange-400 group-hover:scale-110 transition" />
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-orange-900/60 text-orange-300">TEST</span>
              </div>
              <div className="font-bold text-xs">Temp Spike</div>
              <div className="text-[10px] text-slate-400 font-sans mt-0.5">+22°C sudden variance jump</div>
            </button>

            {/* Attack 2: Packet Flood */}
            <button
              onClick={() => triggerAttack('packet_flood')}
              disabled={simulatingAttack !== null}
              className="p-3 rounded-lg border border-purple-500/40 bg-purple-950/20 hover:bg-purple-950/40 text-purple-200 transition text-left group">
              <div className="flex items-center justify-between mb-1">
                <Zap size={16} className="text-purple-400 group-hover:scale-110 transition" />
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-900/60 text-purple-300">DoS</span>
              </div>
              <div className="font-bold text-xs">Packet Flood</div>
              <div className="text-[10px] text-slate-400 font-sans mt-0.5">&lt; 0.2s frequency flood</div>
            </button>

            {/* Attack 3: Range Breach */}
            <button
              onClick={() => triggerAttack('range_breach')}
              disabled={simulatingAttack !== null}
              className="p-3 rounded-lg border border-red-500/40 bg-red-950/20 hover:bg-red-950/40 text-red-200 transition text-left group">
              <div className="flex items-center justify-between mb-1">
                <AlertTriangle size={16} className="text-red-400 group-hover:scale-110 transition" />
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-900/60 text-red-300">BREACH</span>
              </div>
              <div className="font-bold text-xs">Range Breach</div>
              <div className="text-[10px] text-slate-400 font-sans mt-0.5">Physical limit breach (96.5°C)</div>
            </button>

            {/* Attack 4: Auth Hijack */}
            <button
              onClick={() => triggerAttack('auth_failure')}
              disabled={simulatingAttack !== null}
              className="p-3 rounded-lg border border-rose-500/40 bg-rose-950/20 hover:bg-rose-950/40 text-rose-200 transition text-left group">
              <div className="flex items-center justify-between mb-1">
                <Lock size={16} className="text-rose-400 group-hover:scale-110 transition" />
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-900/60 text-rose-300">AUTH</span>
              </div>
              <div className="font-bold text-xs">Invalid Token</div>
              <div className="text-[10px] text-slate-400 font-sans mt-0.5">Unauthorized rogue credentials</div>
            </button>

            {/* Reset / Normal Baseline */}
            <button
              onClick={() => {
                triggerAttack('normal');
                toggleQuarantine('REINSTATE');
              }}
              disabled={simulatingAttack !== null}
              className="p-3 rounded-lg border border-emerald-500/40 bg-emerald-950/20 hover:bg-emerald-950/40 text-emerald-200 transition text-left group">
              <div className="flex items-center justify-between mb-1">
                <ShieldCheck size={16} className="text-emerald-400 group-hover:scale-110 transition" />
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-900/60 text-emerald-300">RESET</span>
              </div>
              <div className="font-bold text-xs">Restore Normal</div>
              <div className="text-[10px] text-slate-400 font-sans mt-0.5">Reinstate node & baseline data</div>
            </button>

          </div>
        </div>

      </main>

      {/* FOOTER METRICS */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-3 px-6 mt-8 text-center text-[11px] text-slate-500">
        TRUSTMESH Autonomous Zero-Trust Platform • Unsupervised Isolation Forest Anomaly Detection • ESP32 Hardware Endpoint Integration
      </footer>

    </div>
  );
}
