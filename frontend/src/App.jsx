import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Recommendations from './pages/Recommendations';
import Devices from './pages/Devices';
import { LayoutDashboard, Sprout, Cpu, LogOut, Leaf, User, Sun, Moon } from 'lucide-react';
import { LimeSquigglyDivider } from './components/Stickers';
import BackgroundParticles from './components/BackgroundParticles';

function AppContent() {
  const { user, logout, loading } = useAuth();
  const location = useLocation();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background-dark text-white flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<Login />} />
      </Routes>
    );
  }

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  // Active link helper
  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark text-slate-800 dark:text-white flex transition-colors duration-300">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-slate-200 dark:border-border bg-slate-50 dark:bg-card-dark backdrop-blur flex flex-col justify-between flex-shrink-0 transition-colors duration-300">
        <div>
          {/* Logo brand & Theme Toggle */}
          <div className="p-6 flex items-center gap-2.5 border-b border-slate-200 dark:border-border">
            <div className="w-9 h-9 rounded-xl bg-accent-lime/10 border border-accent-lime/20 flex items-center justify-center">
              <Leaf className="w-5 h-5 text-accent-lime pulse-green" />
            </div>
            <div>
              <h2 className="font-display font-bold text-slate-900 dark:text-white text-base leading-tight flex items-center">
                Smart Soil
                <span className="chip-lime-highlight ml-1 text-[9px] px-1 py-0.5 leading-none">AI</span>
              </h2>
              <span className="text-[9px] text-slate-400 dark:text-gray-500 uppercase tracking-widest font-bold">Advisory SaaS</span>
            </div>
            <button
              onClick={toggleTheme}
              className="p-1.5 ml-auto rounded-lg text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/5 transition-colors cursor-pointer"
              title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-2">
            <Link
              to="/"
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-150 cursor-pointer ${
                isActive('/') 
                  ? 'bg-accent-lime text-primary font-bold' 
                  : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/5'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
              <span>Dashboard</span>
            </Link>

            <Link
              to="/recommendations"
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-150 cursor-pointer ${
                isActive('/recommendations') 
                  ? 'bg-accent-lime text-primary font-bold' 
                  : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/5'
              }`}
            >
              <Sprout className="w-4 h-4 flex-shrink-0" />
              <span>AI Advisory Engine</span>
            </Link>

            <Link
              to="/devices"
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-150 cursor-pointer ${
                isActive('/devices') 
                  ? 'bg-accent-lime text-primary font-bold' 
                  : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/5'
              }`}
            >
              <Cpu className="w-4 h-4 flex-shrink-0" />
              <span>IoT Gateways</span>
            </Link>
          </nav>
        </div>

        {/* Squiggle divider above profile */}
        <div className="px-4">
          <LimeSquigglyDivider className="opacity-60" />
        </div>

        {/* Profile Card and Logout */}
        <div className="p-4 border-t border-slate-200 dark:border-border bg-slate-100/50 dark:bg-black/20">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div className="truncate">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate capitalize">{user.name}</h4>
              <span className="text-[10px] text-slate-500 dark:text-gray-400 uppercase font-semibold">{user.role}</span>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-accent-danger hover:bg-accent-danger/10 border border-transparent hover:border-accent-danger/25 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-gradient-to-br from-background-light to-white dark:from-background-dark dark:to-[#0f0a1c] relative transition-colors duration-300">
        {/* Subtle grid mesh overlay */}
        <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
        {/* Sentry animated starfield and ambient glow particles */}
        <BackgroundParticles />
        <div className="relative z-10">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/devices" element={<Devices />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <AppContent />
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}
