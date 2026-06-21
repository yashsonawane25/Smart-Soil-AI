import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, LogIn, UserPlus, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SoilMonsterSticker } from '../components/Stickers';
import BackgroundParticles from '../components/BackgroundParticles';

export default function Login() {
  const { login, register } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('farmer'); // farmer, agronomist
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isRegistering) {
        await register(email, password, name, role);
        setSuccess('Registration successful! Please login.');
        setIsRegistering(false);
        setPassword('');
      } else {
        await login(email, password);
        navigate('/');
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark text-slate-900 dark:text-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle grid mesh overlay */}
      <div className="absolute inset-0 grid-bg opacity-35 pointer-events-none" />
      
      {/* Sentry animated starfield and ambient glow particles */}
      <BackgroundParticles />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md glass-panel rounded-2xl p-8 relative overflow-visible"
      >
        {/* Top visual green accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-accent-lime rounded-t-2xl"></div>

        {/* Floating Mascot Sticker */}
        <SoilMonsterSticker className="absolute -top-12 -right-8 w-24 h-24 hidden sm:block rotate-12 z-20" size={96} />

        <div className="flex flex-col items-center mb-8 relative">
          <div className="w-14 h-14 rounded-xl bg-accent-lime/10 border border-accent-lime/20 flex items-center justify-center mb-4">
            <Leaf className="w-7 h-7 text-accent-lime pulse-green" />
          </div>
          <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white tracking-tight flex items-center">
            Smart Soil <span className="chip-lime-highlight ml-1.5 text-xs">AI</span>
          </h1>
          <p className="text-slate-500 dark:text-gray-400 text-xs mt-2 text-center">
            {isRegistering 
              ? 'Create an AgriTech SaaS platform account' 
              : 'Sign in to access your farm advisory dashboard'}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 p-3 bg-accent-danger/10 border border-accent-danger/20 rounded-lg flex items-center gap-2 text-accent-danger text-sm"
            >
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {success && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 p-3 bg-primary/10 border border-primary/20 rounded-lg flex items-center gap-2 text-primary text-sm"
            >
              <Leaf className="w-4 h-4 flex-shrink-0" />
              <span>{success}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-of-y-4 flex flex-col gap-4">
          {isRegistering && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400 mb-1.5">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400 mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. farmer@smartsoil.ai"
              className="w-full bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border rounded-lg pl-4 pr-10 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {isRegistering && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400 mb-1.5">Platform Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-100/50 dark:bg-input border border-slate-200 dark:border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
              >
                <option value="farmer">Farmer / Grower</option>
                <option value="agronomist">Professional Agronomist</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 btn-sentry-primary"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-primary dark:border-white border-t-transparent rounded-full animate-spin"></div>
            ) : isRegistering ? (
              <>
                <UserPlus className="w-4 h-4 flex-shrink-0" />
                <span>Create Account</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 flex-shrink-0" />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 dark:border-border pt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError('');
              setSuccess('');
            }}
            className="text-xs uppercase font-bold tracking-wider text-[#6a5fc1] dark:text-[#fa7faa] hover:underline bg-transparent border-none cursor-pointer"
          >
            {isRegistering 
              ? 'Already have an account? Sign in instead' 
              : "Don't have an account? Sign up here"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
