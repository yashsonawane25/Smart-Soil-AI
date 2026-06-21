import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Plus, Trash2, Key, Eye, EyeOff, Copy, Check, Radio, Clock } from 'lucide-react';

export default function Devices() {
  const { api } = useAuth();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [customToken, setCustomToken] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [revealTokens, setRevealTokens] = useState({});

  const fetchDevices = async () => {
    try {
      const response = await api.get('/devices/');
      setDevices(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch devices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { name, token: customToken || undefined };
      const response = await api.post('/devices/', payload);
      setDevices([response.data, ...devices]);
      setName('');
      setCustomToken('');
      setShowAddModal(false);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create device');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this device? This will resolve all active alerts and wipe its telemetry history.')) {
      return;
    }
    try {
      await api.delete(`/devices/${id}`);
      setDevices(devices.filter(d => d.id !== id));
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete device');
    }
  };

  const copyToClipboard = (token, id) => {
    navigator.clipboard.writeText(token);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleReveal = (id) => {
    setRevealTokens(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">IoT Gateway Devices</h1>
          <p className="text-slate-500 dark:text-gray-400 text-xs mt-1 uppercase tracking-wider font-semibold">Register and manage hardware telemetry nodes sending metrics to the AI engines</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-sentry-primary flex items-center gap-2"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>Add New Node</span>
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-accent-danger/10 border border-accent-danger/20 rounded-lg text-accent-danger text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-panel h-48 rounded-xl p-6 animate-pulse">
              <div className="h-6 w-1/3 bg-gray-700 rounded mb-4"></div>
              <div className="h-4 w-1/2 bg-gray-700 rounded mb-2"></div>
              <div className="h-4 w-2/3 bg-gray-700 rounded"></div>
            </div>
          ))}
        </div>
      ) : devices.length === 0 ? (
        <div className="glass-panel text-center py-16 rounded-2xl">
          <Cpu className="w-12 h-12 text-[#6a5fc1] dark:text-[#fa7faa] mx-auto mb-4" />
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">No IoT devices registered</h2>
          <p className="text-slate-500 dark:text-gray-400 text-xs mt-2 max-w-md mx-auto">
            Get started by registering a hardware gateway. You'll receive a secure access token to configure your ESP32.
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="mt-6 btn-sentry-ghost"
          >
            Register Gateway Node
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {devices.map(device => (
            <motion.div
              key={device.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.01 }}
              className="glass-panel rounded-xl p-6 relative overflow-hidden flex flex-col justify-between transition-all duration-150"
            >
              {/* Online/Offline status light indicator */}
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-gray-800 flex items-center justify-center">
                    <Cpu className="w-5 h-5 text-accent-lime" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">{device.name}</h3>
                    <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500 dark:text-gray-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{device.last_seen_at ? `Active ${new Date(device.last_seen_at).toLocaleTimeString()}` : 'Never active'}</span>
                    </div>
                  </div>
                </div>
                <div className={`px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                  device.status === 'online' ? 'bg-accent-lime/10 text-[#10B981] dark:text-accent-lime border border-accent-lime/20' : 'bg-slate-200/50 dark:bg-gray-850 text-slate-500 dark:text-gray-400 border border-slate-250 dark:border-gray-700'
                }`}>
                  <Radio className={`w-3 h-3 ${device.status === 'online' ? 'pulse-green' : ''}`} />
                  <span className="capitalize">{device.status}</span>
                </div>
              </div>

              {/* Secure Token display */}
              <div className="bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border/50 rounded-lg p-3 mb-6">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-gray-500 flex items-center gap-1">
                    <Key className="w-3 h-3" />
                    <span>Secret API Key</span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <span className="font-mono text-xs text-slate-700 dark:text-gray-300 truncate select-all">
                    {revealTokens[device.id] ? device.token : '••••••••••••••••••••••••••••••••'}
                  </span>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button
                      onClick={() => toggleReveal(device.id)}
                      className="p-1 hover:text-slate-900 dark:text-white text-slate-500 dark:text-gray-400 transition-colors"
                      title={revealTokens[device.id] ? 'Hide Token' : 'Reveal Token'}
                    >
                      {revealTokens[device.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => copyToClipboard(device.token, device.id)}
                      className="p-1 hover:text-slate-900 dark:text-white text-slate-500 dark:text-gray-400 transition-colors relative"
                      title="Copy Token"
                    >
                      {copiedId === device.id ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex justify-between items-center border-t border-slate-200 dark:border-border pt-4">
                <span className="text-xs text-slate-400 dark:text-gray-500">ID: {device.id.substring(0, 8)}...</span>
                <button
                  onClick={() => handleDelete(device.id)}
                  className="text-accent-danger/80 hover:text-accent-danger p-1 rounded hover:bg-accent-danger/10 transition-all cursor-pointer"
                  title="Remove Device"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Slide-in Overlay for Add Device */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md glass-panel rounded-2xl p-6 relative overflow-hidden"
            >
              <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-2">Register Telemetry Gateway</h3>
              <p className="text-slate-500 dark:text-gray-400 text-xs mb-6">Create a gateway registration node. Enter name details to generate your integration token keys.</p>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">Device Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Greenhouse 3 Sector North"
                    className="w-full focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">Custom Token Key (Optional)</label>
                  <input
                    type="text"
                    value={customToken}
                    onChange={(e) => setCustomToken(e.target.value)}
                    placeholder="Leave blank to auto-generate a secure key"
                    className="w-full focus:outline-none"
                  />
                </div>

                <div className="flex gap-3 justify-end mt-8 border-t border-slate-200 dark:border-border pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="btn-sentry-ghost"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-sentry-primary"
                  >
                    Create Node
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
