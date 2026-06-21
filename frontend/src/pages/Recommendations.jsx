import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Sprout, HelpCircle, Activity, Thermometer, Droplet, CloudRain, ShieldCheck, RefreshCw, BarChart2 } from 'lucide-react';
import { SproutAstronautSticker } from '../components/Stickers';

export default function Recommendations() {
  const { api } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);

  // Form states initialized to typical mid-range crop values
  const [formData, setFormData] = useState({
    n: 80,
    p: 45,
    k: 45,
    ph: 6.5,
    temperature: 28.0,
    humidity: 60.0,
    moisture: 38.0,
    rainfall: 120.0,
    soil_type: 'Loamy',
    crop_type: 'Maize'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['soil_type', 'crop_type'].includes(name) ? value : parseFloat(value) || 0
    }));
  };

  const handleCalculate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResults(null);

    try {
      const response = await api.post('/recommendations/calculate', formData);
      setResults(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to calculate recommendations. Check input parameters.');
    } finally {
      setLoading(false);
    }
  };

  const getSoilScoreColor = (score) => {
    if (score >= 90) return 'text-primary border-primary bg-primary/5';
    if (score >= 70) return 'text-accent border-accent bg-accent/5';
    if (score >= 50) return 'text-accent-warning border-accent-warning bg-accent-warning/5';
    return 'text-accent-danger border-accent-danger bg-accent-danger/5';
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">AI Crop & Fertilizer Engine</h1>
        <p className="text-slate-500 dark:text-gray-400 text-xs mt-1 uppercase tracking-wider font-semibold">Simulate what-if agronomic conditions to compute instant, production-grade recommendations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side Inputs Form */}
        <div className="lg:col-span-4 glass-panel rounded-2xl p-6 h-fit">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2 border-b border-slate-200 dark:border-border pb-3">
            <Activity className="w-5 h-5 text-primary" />
            <span>Soil & Environment Inputs</span>
          </h2>

          <form onSubmit={handleCalculate} className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-1.5" title="Nitrogen">N (mg/kg)</label>
                <input
                  type="number"
                  name="n"
                  value={formData.n}
                  onChange={handleChange}
                  min="0" max="200" required
                  className="w-full bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border rounded-lg p-2 text-center text-sm focus:outline-none focus:border-primary/50"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-1.5" title="Phosphorus">P (mg/kg)</label>
                <input
                  type="number"
                  name="p"
                  value={formData.p}
                  onChange={handleChange}
                  min="0" max="150" required
                  className="w-full bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border rounded-lg p-2 text-center text-sm focus:outline-none focus:border-primary/50"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-1.5" title="Potassium">K (mg/kg)</label>
                <input
                  type="number"
                  name="k"
                  value={formData.k}
                  onChange={handleChange}
                  min="0" max="150" required
                  className="w-full bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border rounded-lg p-2 text-center text-sm focus:outline-none focus:border-primary/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 mb-1.5">Soil pH Level</label>
                <input
                  type="number"
                  name="ph"
                  step="0.1"
                  value={formData.ph}
                  onChange={handleChange}
                  min="0" max="14" required
                  className="w-full bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 mb-1.5">Soil Moisture (%)</label>
                <input
                  type="number"
                  name="moisture"
                  value={formData.moisture}
                  onChange={handleChange}
                  min="0" max="100" required
                  className="w-full bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 mb-1.5">Temperature (°C)</label>
                <input
                  type="number"
                  name="temperature"
                  step="0.1"
                  value={formData.temperature}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 mb-1.5">Humidity (%)</label>
                <input
                  type="number"
                  name="humidity"
                  value={formData.humidity}
                  onChange={handleChange}
                  min="0" max="100" required
                  className="w-full bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 mb-1.5">Rainfall Volume (mm)</label>
              <input
                type="number"
                name="rainfall"
                value={formData.rainfall}
                onChange={handleChange}
                min="0" required
                className="w-full bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-200 dark:border-border pt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 mb-1.5">Soil Type</label>
                <select
                  name="soil_type"
                  value={formData.soil_type}
                  onChange={handleChange}
                  className="w-full text-sm focus:outline-none"
                >
                  {['Black', 'Clayey', 'Loamy', 'Red', 'Sandy'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 mb-1.5">Target Crop</label>
                <select
                  name="crop_type"
                  value={formData.crop_type}
                  onChange={handleChange}
                  className="w-full text-sm focus:outline-none"
                >
                  {['Barley', 'Cotton', 'Ground Nuts', 'Maize', 'Millets', 'Oil seeds', 'Paddy', 'Pulses', 'Sugarcane', 'Tobacco', 'Wheat'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 btn-sentry-primary flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Calculating...</span>
                </>
              ) : (
                <>
                  <Sprout className="w-4 h-4" />
                  <span>Analyze Crop Profile</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Side Outputs Displays */}
        <div className="lg:col-span-8">
          {error && (
            <div className="p-4 bg-accent-danger/10 border border-accent-danger/20 rounded-xl text-accent-danger text-sm mb-6">
              {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            {!results && !loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[400px] glass-panel rounded-2xl flex flex-col items-center justify-center text-center p-8 relative overflow-hidden"
              >
                <HelpCircle className="w-12 h-12 text-[#6a5fc1] dark:text-[#fa7faa] mb-4" />
                <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Advisory Engine Idle</h3>
                <p className="text-slate-500 dark:text-gray-400 text-xs mt-2 max-w-sm">
                  Adjust inputs on the left side panel and submit to query the ML models for recommendations.
                </p>
              </motion.div>
            )}

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[400px] glass-panel rounded-2xl flex flex-col items-center justify-center p-8 space-y-6"
              >
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <div className="text-center">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white animate-pulse">Running Soil Classifications</h3>
                  <p className="text-slate-500 dark:text-gray-400 text-sm mt-1">Interrogating Random Forest algorithms & compiling agronomic safety rules...</p>
                </div>
              </motion.div>
            )}

            {results && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
                className="space-y-6 relative"
              >
                {/* Floating Mascot Sprout Astronaut */}
                <SproutAstronautSticker className="absolute -top-12 -right-8 w-24 h-24 hidden lg:block rotate-12 z-20" size={96} />

                {/* Top split: Crop Recommendation & Soil Health score card */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Crop advisory card */}
                  <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-accent-lime"></div>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400">Crop Recommendation</h3>
                      <span className="chip-lime-highlight">
                        {Math.round(results.crop_confidence * 100)}% Match
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mb-3">
                      <Sprout className="w-8 h-8 text-accent-lime" />
                      <h4 className="text-2xl font-display font-bold text-slate-900 dark:text-white capitalize">{results.crop_recommended}</h4>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed">{results.why_crop}</p>
                  </div>

                  {/* Soil Health card */}
                  <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-[#6a5fc1]"></div>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400">Soil Health Score</h3>
                      <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${getSoilScoreColor(results.soil_score)}`}>
                        {results.soil_health_category}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-4xl font-display font-extrabold text-slate-900 dark:text-white">{results.soil_score}</span>
                      <span className="text-slate-500 dark:text-gray-400 text-sm">/ 100</span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed mb-4">{results.soil_improvements[0]}</p>
                  </div>
                </div>

                {/* Fertilizer Advisories */}
                <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-accent-pink"></div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400">Fertilizer Treatment Plan</h3>
                    <div className="flex gap-4 text-xs font-semibold">
                      <div>
                        <span className="text-slate-500 dark:text-gray-400 mr-1.5">QTY:</span>
                        <span className="text-slate-900 dark:text-white">{results.fertilizer_quantity}</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 border-r border-slate-200 dark:border-border/50 pr-4">
                      <span className="text-[9px] text-slate-400 dark:text-gray-500 uppercase font-bold tracking-wider block mb-1">Prescription</span>
                      <span className="text-xl font-display font-bold text-slate-900 dark:text-white">{results.fertilizer_recommended}</span>
                      <span className="text-xs text-slate-500 dark:text-gray-400 block mt-2">Application: {results.fertilizer_method}</span>
                    </div>
                    <div className="md:col-span-2">
                      <span className="text-[10px] text-slate-400 dark:text-gray-500 uppercase font-bold tracking-wider block mb-1">Agronomic Reasoning</span>
                      <p className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed">{results.fertilizer_reasoning}</p>
                    </div>
                  </div>
                </div>

                {/* Irrigation Advisories */}
                <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-[#6a5fc1]"></div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400">Irrigation Scheduling</h3>
                    <span className={`px-2 py-0.5 text-[9px] uppercase font-bold tracking-wider rounded-full ${
                      results.urgency_level === 'Critical' ? 'bg-accent-danger/10 text-accent-danger border border-accent-danger/20' : 'bg-accent-lime/10 text-primary border border-accent-lime/20'
                    }`}>
                      {results.urgency_level} Urgency
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <span className="text-[9px] text-slate-400 dark:text-gray-500 uppercase font-bold tracking-wider block mb-1">Estimated Water Volume</span>
                      <span className="text-2xl font-display font-bold text-slate-900 dark:text-white">{results.estimated_water_volume}</span>
                      <span className="text-xs text-slate-500 dark:text-gray-400 block mt-1">Based on local evapotranspiration.</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 dark:text-gray-500 uppercase font-bold tracking-wider block mb-1">Watering Schedule</span>
                      <p className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed">{results.irrigation_schedule}</p>
                    </div>
                  </div>
                </div>

                {/* Detailed Improvements List */}
                <div className="glass-panel rounded-2xl p-6">
                  <h3 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400 mb-4">Recommended Soil Remediation Steps</h3>
                  <ul className="space-y-3">
                    {results.soil_improvements.map((improvement, index) => (
                      <li key={index} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-gray-300">
                        <ShieldCheck className="w-5 h-5 text-accent-lime flex-shrink-0 mt-0.5" />
                        <span>{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
