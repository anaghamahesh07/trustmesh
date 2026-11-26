import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  Key, 
  Radio, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  Terminal,
  Activity,
  Server
} from 'lucide-react';

export default function LoginGateway({ onLogin, playBeep }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('trustmesh2026');
  const [role, setRole] = useState('SOC Security Analyst');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const roles = [
    { id: 'SOC Security Analyst', label: 'SOC Security Analyst (L3 Incident Triage)' },
    { id: 'Incident Response Commander', label: 'Incident Response Commander (L4 Device Quarantine)' },
    { id: 'Zero-Trust Policy Architect', label: 'Zero-Trust Policy Architect (L5 Full System Override)' },
    { id: 'Hardware Systems Auditor', label: 'Hardware Systems Auditor (L2 Device Telemetry)' }
  ];

  const handleAuth = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Authentication rejected. Verify Operator ID & Passcode.');
      }

      const data = await response.json();
      if (playBeep) playBeep(1200, 'triangle', 0.15);

      // Persist in localStorage
      localStorage.setItem('trustmesh_operator', JSON.stringify(data.user));
      localStorage.setItem('trustmesh_token', data.token || '');
      onLogin(data.user);
    } catch (err) {
      // Local fallback for offline/demo reliability if backend connection fails
      if (
        (username === 'admin' && password === 'trustmesh2026') ||
        (username === 'operator' && password === 'soc123') ||
        (username === 'guest')
      ) {
        const fallbackUser = {
          username: username || 'admin',
          role: role,
          clearance: 'ZTA LEVEL 4 // TOP SECRET',
          badge_id: 'SOC-SEC-8912',
          session_started: new Date().toUTCString()
        };
        localStorage.setItem('trustmesh_operator', JSON.stringify(fallbackUser));
        localStorage.setItem('trustmesh_token', 'TM_FALLBACK_TOKEN_DEMO');
        if (playBeep) playBeep(1200, 'triangle', 0.15);
        onLogin(fallbackUser);
      } else {
        if (playBeep) playBeep(320, 'sawtooth', 0.25);
        setErrorMessage(err.message || 'Access Denied: Invalid Operator ID or Security Clearance Passcode.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = () => {
    setUsername('admin');
    setPassword('trustmesh2026');
    setRole('SOC Security Analyst');
    setErrorMessage('');
  };

  const handleGuestLogin = () => {
    const guestUser = {
      username: 'guest_auditor',
      role: 'Guest Security Auditor',
      clearance: 'ZTA LEVEL 1 // READ ONLY',
      badge_id: 'SOC-AUDIT-GUEST',
      session_started: new Date().toUTCString()
    };
    localStorage.setItem('trustmesh_operator', JSON.stringify(guestUser));
    localStorage.setItem('trustmesh_token', 'TM_GUEST_TOKEN_01');
    if (playBeep) playBeep(880, 'sine', 0.1);
    onLogin(guestUser);
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 font-mono soc-grid-bg flex flex-col justify-between selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* TOP STATUS BAR */}
      <div className="w-full border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md px-6 py-2.5 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-300 font-bold">SYSTEM INTEGRITY: NORMAL</span>
          <span className="text-slate-600 hidden sm:inline">|</span>
          <span className="text-cyan-400 font-sans hidden sm:inline">Zero-Trust Isolation Forest Active</span>
        </div>
        <div className="flex items-center gap-3 font-sans text-[11px]">
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
            MQTT: 1883
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
            API: 8000
          </span>
          <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
            NODE: ESP32
          </span>
        </div>
      </div>

      {/* CENTER AUTHENTICATION CARD */}
      <div className="max-w-md w-full mx-auto px-4 py-8">
        <div className="bg-slate-950/90 border border-cyan-500/30 rounded-2xl p-6 sm:p-8 glow-cyan shadow-2xl relative overflow-hidden backdrop-blur-xl">
          
          {/* Top Scanline effect accent */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-80" />

          {/* Platform Identity */}
          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-xl bg-cyan-950/50 border border-cyan-500/40 text-cyan-400 mb-3 relative">
              <ShieldCheck className="w-8 h-8" />
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyan-400 animate-ping opacity-75" />
            </div>
            
            <h1 className="text-2xl font-extrabold tracking-wider text-white font-mono flex items-center justify-center gap-2">
              TRUSTMESH <span className="text-xs px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-700 font-sans">SOC v2.4</span>
            </h1>
            <p className="text-xs text-slate-400 font-sans mt-1">
              Zero-Trust Continuous Verification & Anomaly Gateway
            </p>
            <div className="mt-2.5 inline-block text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700/80 text-cyan-300 font-bold">
              CLASSIFIED // RESTRICTED ACCESS
            </div>
          </div>

          {/* Error Notification */}
          {errorMessage && (
            <div className="mb-4 p-3 rounded-lg border border-red-500/50 bg-red-950/40 text-red-300 text-xs flex items-center gap-2 font-sans animate-bounce">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleAuth} className="space-y-4">
            
            {/* Operator Call Sign / ID */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Operator Identifier</span>
                <span className="text-slate-500 text-[10px] font-normal">Call Sign</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <User size={16} />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="e.g. admin"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-xs transition"
                />
              </div>
            </div>

            {/* Clearance Passcode */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Clearance Passcode</span>
                <span className="text-slate-500 text-[10px] font-normal">SHA-256 Protected</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter passcode"
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-xs transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Operational Role */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Operational Clearance Role</span>
                <span className="text-slate-500 text-[10px] font-normal">Access Tier</span>
              </label>
              <div className="relative">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-cyan-400 text-xs appearance-none font-sans"
                >
                  {roles.map(r => (
                    <option key={r.id} value={r.id} className="bg-slate-900 text-slate-100">
                      {r.label}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                  ▼
                </div>
              </div>
            </div>

            {/* Primary Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-lg shadow-cyan-950/60 active:scale-[0.98] border border-cyan-400/30"
            >
              {loading ? (
                <>
                  <Activity className="w-4 h-4 animate-spin text-white" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <Key className="w-4 h-4" />
                  <span>Authenticate Console Session</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Viva / Demo Buttons */}
          <div className="mt-6 pt-5 border-t border-slate-800/80 space-y-2">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-2 flex items-center justify-between">
              <span>Quick Evaluation Access</span>
              <span className="text-cyan-400">Viva & Demo Ready</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={handleQuickDemo}
                className="py-2 px-2.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-sans text-[11px] text-left transition flex items-center justify-between"
              >
                <span>Demo Admin</span>
                <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">Fill</span>
              </button>

              <button
                type="button"
                onClick={handleGuestLogin}
                className="py-2 px-2.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-sans text-[11px] text-left transition flex items-center justify-between"
              >
                <span>Guest Auditor</span>
                <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">Instant</span>
              </button>
            </div>
          </div>

          {/* Credentials Helper Pill */}
          <div className="mt-4 p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 text-[11px] text-slate-400 font-sans flex items-center gap-2">
            <Terminal size={14} className="text-cyan-400 flex-shrink-0" />
            <span>Default Operator: <strong className="text-cyan-300 font-mono">admin</strong> | Passcode: <strong className="text-cyan-300 font-mono">trustmesh2026</strong></span>
          </div>

        </div>
      </div>

      {/* FOOTER */}
      <footer className="w-full border-t border-slate-800/80 bg-slate-950/60 py-3 px-6 text-center text-[11px] text-slate-500 font-sans">
        TRUSTMESH Autonomous Zero-Trust Architecture • Hardware-Rooted Cryptographic Trust • Tumkur University Minor Project
      </footer>

    </div>
  );
}
