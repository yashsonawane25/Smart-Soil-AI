import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, Thermometer, Droplet, Wind, Sun, Clock, 
  AlertTriangle, ShieldCheck, Cpu, Send, CheckCircle2, ChevronRight, Zap
} from 'lucide-react';
import { LimeSquigglyDivider, HydrationConeSticker } from '../components/Stickers';

export default function Dashboard() {
  const { api } = useAuth();
  const { telemetry, alerts, setAlerts, isConnected } = useSocket();
  const [deviceStats, setDeviceStats] = useState({ online: 0, offline: 0 });
  const [dbAlerts, setDbAlerts] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submittingSim, setSubmittingSim] = useState(false);
  const [alertFilter, setAlertFilter] = useState('unread');

  // Load initial historical records and device counts
  const loadDashboardData = async () => {
    try {
      const [devicesRes, alertsRes] = await Promise.all([
        api.get('/devices/'),
        api.get('/alerts/?status=unread')
      ]);
      
      const devices = devicesRes.data;
      const onlineCount = devices.filter(d => d.status === 'online').length;
      setDeviceStats({
        online: onlineCount,
        offline: devices.length - onlineCount
      });
      setDbAlerts(alertsRes.data);
    } catch (e) {
      console.error('Error loading dashboard statistics:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Sync historical chart list from WebSocket updates
  useEffect(() => {
    if (telemetry) {
      setHistory(prev => {
        const timeStr = new Date(telemetry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const newPoint = {
          time: timeStr,
          temperature: telemetry.temperature,
          humidity: telemetry.humidity,
          moisture: telemetry.moisture,
          ph: telemetry.ph
        };
        const updated = [...prev, newPoint];
        // Cap the scrolling timeline to the last 10 elements
        if (updated.length > 10) updated.shift();
        return updated;
      });

      // Update online counts
      setDeviceStats(prev => ({
        ...prev,
        online: Math.max(prev.online, 1)
      }));
    }
  }, [telemetry]);

  // Sync WebSocket alerts with active state
  useEffect(() => {
    if (alerts.length > 0) {
      // De-duplicate with database alerts
      setDbAlerts(prev => {
        const socketIds = new Set(alerts.map(a => a.id));
        const filteredPrev = prev.filter(a => !socketIds.has(a.id));
        return [...alerts, ...filteredPrev].filter(a => a.status === 'unread');
      });
    }
  }, [alerts]);

  const handleResolveAlert = async (id) => {
    try {
      await api.post(`/alerts/${id}/resolve`);
      setDbAlerts(prev => prev.filter(a => a.id !== id));
      // Clean context alerts as well
      setAlerts(prev => prev.filter(a => a.id !== id));
    } catch (e) {
      console.error('Failed to resolve alert:', e);
    }
  };

  // REST Simulator to push telemetry and trigger WS live updates
  const triggerSimulation = async () => {
    setSubmittingSim(true);
    try {
      // Simulate random fluctuations
      const simulatedData = {
        temperature: parseFloat((22 + Math.random() * 12).toFixed(1)),
        humidity: parseFloat((45 + Math.random() * 30).toFixed(1)),
        moisture: parseFloat((15 + Math.random() * 65).toFixed(1)), // Can trigger moisture alerts
        soil_type: 'Loamy',
        crop_type: 'Maize',
        n: Math.round(30 + Math.random() * 100),
        p: Math.round(20 + Math.random() * 60),
        k: Math.round(20 + Math.random() * 60),
        ph: parseFloat((4.5 + Math.random() * 5).toFixed(1)), // Can trigger pH alerts
        rainfall: parseFloat((50 + Math.random() * 180).toFixed(1))
      };
      
      // Post telemetry using our test device secret token
      await api.post('/telemetry/', simulatedData, {
        headers: {
          'X-Device-Token': 'dev-token-secret-xyz-123'
        }
      });
      // Re-fetch device statuses
      loadDashboardData();
    } catch (e) {
      console.error('Simulation telemetry push failed:', e);
      alert('Simulation failed. Ensure init.sql seeds have run and the test device is active.');
    } finally {
      setSubmittingSim(false);
    }
  };

  const currentMoisture = telemetry ? telemetry.moisture : 38.0;
  const currentTemp = telemetry ? telemetry.temperature : 26.5;
  const currentHumidity = telemetry ? telemetry.humidity : 52.0;
  const currentPH = telemetry ? telemetry.ph : 6.4;
  const soilScore = telemetry ? telemetry.soil_score : 82.0;
  const soilCategory = telemetry ? telemetry.soil_category : 'Good';
  const deviceName = telemetry ? telemetry.device_name : 'Greenhouse Gateway Alpha';

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 relative">
      {/* Top Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Smart Soil AI
            <span className={`w-2.5 h-2.5 rounded-full ${isConnected ? 'bg-accent-lime pulse-green' : 'bg-accent-danger animate-pulse'}`} />
          </h1>
          <p className="text-slate-500 dark:text-gray-400 text-xs mt-1 uppercase tracking-wider font-semibold">Real-time farm advisory telemetry command console</p>
        </div>
        
        {/* Simulation trigger */}
        <button
          onClick={triggerSimulation}
          disabled={submittingSim}
          className="btn-sentry-ghost flex items-center gap-2"
        >
          <Zap className="w-4 h-4 text-accent-lime pulse-green" />
          <span>{submittingSim ? 'Transmitting...' : 'Simulate Sensor Push'}</span>
        </button>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Moisture KPI */}
        <motion.div 
          layout
          whileHover={{ scale: 1.01 }}
          className="glass-panel rounded-xl p-5 relative overflow-hidden transition-all duration-150"
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400">Soil Moisture</span>
            <Droplet className="w-5 h-5 text-accent-violet" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-display font-bold text-slate-900 dark:text-white">{currentMoisture}%</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-gray-400 mt-2 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-violet" />
            <span>Optimal range: 35% - 65%</span>
          </div>
        </motion.div>

        {/* Temperature KPI */}
        <motion.div 
          layout
          whileHover={{ scale: 1.01 }}
          className="glass-panel rounded-xl p-5 relative overflow-hidden transition-all duration-150"
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400">Temperature</span>
            <Thermometer className="w-5 h-5 text-accent-pink" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-display font-bold text-slate-900 dark:text-white">{currentTemp}°C</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-gray-400 mt-2 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-pink" />
            <span>Optimal range: 18°C - 35°C</span>
          </div>
        </motion.div>

        {/* pH KPI */}
        <motion.div 
          layout
          whileHover={{ scale: 1.01 }}
          className="glass-panel rounded-xl p-5 relative overflow-hidden transition-all duration-150"
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400">Soil pH</span>
            <Activity className="w-5 h-5 text-accent-lime" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-display font-bold text-slate-900 dark:text-white">{currentPH}</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-gray-400 mt-2 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-lime" />
            <span>Optimal range: 6.0 - 7.2</span>
          </div>
        </motion.div>

        {/* Device indicator KPI */}
        <motion.div 
          layout
          whileHover={{ scale: 1.01 }}
          className="glass-panel rounded-xl p-5 relative overflow-hidden transition-all duration-150"
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400">IoT Gateway Nodes</span>
            <Cpu className="w-5 h-5 text-slate-500 dark:text-gray-400" />
          </div>
          <div className="flex gap-4">
            <div>
              <span className="text-2xl font-display font-bold text-slate-900 dark:text-white">{deviceStats.online}</span>
              <span className="text-[9px] text-slate-400 dark:text-gray-500 block uppercase font-bold tracking-wide">Online</span>
            </div>
            <div className="border-r border-slate-200 dark:border-border/50 h-8 self-center" />
            <div>
              <span className="text-2xl font-display font-bold text-slate-500 dark:text-gray-400">{deviceStats.offline}</span>
              <span className="text-[9px] text-slate-400 dark:text-gray-500 block uppercase font-bold tracking-wide">Offline</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Main split: Recharts Graph & Alerts Center */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Real-time Graph area */}
        <div className="lg:col-span-8 glass-panel rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-900 dark:text-white">Live Telemetry Timeline</h3>
              <p className="text-slate-500 dark:text-slate-500 dark:text-gray-400 text-xs mt-0.5">Active monitoring from gateway: {deviceName}</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-500 dark:text-gray-400">
              <Clock className="w-4 h-4 text-primary" />
              <span>Refreshes dynamically via WebSockets</span>
            </div>
          </div>

          <div className="h-72">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 dark:text-gray-500 border border-dashed border-slate-200 dark:border-border rounded-xl">
                <Zap className="w-8 h-8 text-accent-lime mb-2 pulse-green" />
                <p className="text-sm">Waiting for incoming telemetry packets...</p>
                <p className="text-xs mt-1 text-slate-500 dark:text-gray-400">Click the 'Simulate Sensor Push' button above to send a payload.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="moistColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6a5fc1" stopOpacity={0.35}/>
                      <stop offset="95%" stopColor="#6a5fc1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="tempColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#fa7faa" stopOpacity={0.35}/>
                      <stop offset="95%" stopColor="#fa7faa" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#64748B" fontSize={10} />
                  <YAxis stroke="#64748B" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#150f23', 
                      borderColor: 'rgba(255, 255, 255, 0.1)',
                      color: 'white',
                      borderRadius: '8px'
                    }} 
                  />
                  <Area type="monotone" dataKey="moisture" stroke="#6a5fc1" strokeWidth={2.5} fillOpacity={1} fill="url(#moistColor)" name="Moisture (%)" />
                  <Area type="monotone" dataKey="temperature" stroke="#fa7faa" strokeWidth={2.5} fillOpacity={1} fill="url(#tempColor)" name="Temp (°C)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Live Alerts sidebar */}
        <div className="lg:col-span-4 glass-panel rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-accent-danger animate-pulse" />
                <span>Active Alarms</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent-danger/10 text-accent-danger border border-accent-danger/20">
                {dbAlerts.length} Active
              </span>
            </div>
            
            <div className="space-y-3 overflow-y-auto max-h-[300px] pr-1">
              <AnimatePresence initial={false}>
                {dbAlerts.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-12 text-center text-slate-400 dark:text-slate-400 dark:text-gray-500 border border-dashed border-slate-200 dark:border-slate-200 dark:border-border rounded-xl"
                  >
                    <ShieldCheck className="w-8 h-8 text-primary mx-auto mb-2" />
                    <p className="text-sm">All parameters safe</p>
                    <p className="text-xs text-slate-500 dark:text-slate-500 dark:text-gray-400">No active anomalies detected.</p>
                  </motion.div>
                ) : (
                  dbAlerts.map(alert => (
                    <motion.div
                      key={alert.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="p-3.5 bg-slate-100/50 dark:bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-slate-200 dark:border-border/80 rounded-xl relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className={`px-2 py-0.5 text-[9px] uppercase font-bold tracking-wider rounded-full ${
                            alert.severity === 'critical' 
                              ? 'bg-accent-danger/15 text-accent-danger border border-accent-danger/25' 
                              : 'bg-accent-warning/15 text-accent-warning border border-accent-warning/25'
                          }`}>
                            {alert.severity}
                          </span>
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-900 dark:text-white mt-1.5 capitalize">{alert.type}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-500 dark:text-gray-400 mt-1 leading-relaxed">{alert.message}</p>
                        </div>
                        <button
                          onClick={() => handleResolveAlert(alert.id)}
                          className="text-primary hover:text-primary-hover p-1 rounded hover:bg-primary/5 transition-all text-xs font-semibold cursor-pointer"
                        >
                          Resolve
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-200 dark:border-border pt-4 mt-4 text-center">
            <span className="text-[10px] text-slate-400 dark:text-slate-400 dark:text-gray-500 font-bold uppercase tracking-wider">
              Smart Soil AI Alert Engine
            </span>
          </div>
        </div>
      </div>

      {/* Lower split: Soil Health Gauge & Weather widget */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
        {/* Mascot Traffic Cone floating */}
        <HydrationConeSticker className="absolute -top-16 -right-6 w-20 h-20 hidden lg:block rotate-12 z-20" size={80} />

        {/* Soil Score Card */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row gap-6 items-center">
          {/* Conic score gauge */}
          <div className="relative w-32 h-32 flex-shrink-0 flex items-center justify-center rounded-full" style={{
            background: `conic-gradient(#c2ef4e ${soilScore * 3.6}deg, rgba(255, 255, 255, 0.05) 0deg)`
          }}>
            {/* Center mask */}
            <div className="absolute inset-2 bg-background-light dark:bg-background-dark rounded-full flex flex-col items-center justify-center">
              <span className="text-3xl font-display font-bold text-slate-900 dark:text-white">{soilScore}</span>
              <span className="text-[9px] uppercase font-bold text-slate-500 dark:text-gray-400 tracking-wider">Score</span>
            </div>
          </div>
          
          <div className="flex-1 space-y-2">
            <span className="text-xs font-bold text-[#6a5fc1] dark:text-[#fa7faa] uppercase tracking-wider block">Soil Quality Category: {soilCategory}</span>
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">General Agronomic Diagnostics</h3>
            <p className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed">
              {telemetry ? telemetry.soil_category_explanation || 'Soil health index is stable. Check advisory panel for fertilizer treatments.' : 'No active gateway reading recorded. Run simulated telemetry pushes to evaluate agronomic profiles.'}
            </p>
          </div>
        </div>

        {/* Weather Widget */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden flex justify-between items-center">
          <div className="space-y-4">
            <div>
              <span className="text-[9px] text-slate-400 dark:text-gray-500 uppercase font-bold tracking-wider block">Local Weather Sync</span>
              <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white mt-1">Nairobi, Kenya</h3>
              <p className="text-xs text-slate-500 dark:text-gray-400">Coordinates: 1.2921° S, 36.8219° E</p>
            </div>
            
            <div className="flex gap-6 text-sm text-slate-700 dark:text-gray-300">
              <div className="flex items-center gap-1.5">
                <Sun className="w-4 h-4 text-accent-lime" />
                <span>Sunny</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Wind className="w-4 h-4 text-slate-500 dark:text-gray-400" />
                <span>12 km/h</span>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <span className="text-4xl font-display font-extrabold text-slate-900 dark:text-white">28°C</span>
            <span className="text-xs text-slate-500 dark:text-gray-400 block mt-1">Humidity: 48%</span>
          </div>
        </div>
      </div>

      {/* Sentry Footer Section */}
      <div className="pt-6 space-y-4">
        <LimeSquigglyDivider />
        <div className="flex justify-between items-center text-[10px] text-slate-400 dark:text-gray-500 uppercase tracking-widest font-bold">
          <span>Smart Soil AI Advisory Console</span>
          <span>© 2026 Smart Soil. All rights reserved.</span>
        </div>
      </div>
    </div>
  );
}
