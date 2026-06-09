import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Briefcase, 
  PlusCircle, 
  FolderKanban, 
  Users, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  ChevronRight, 
  LayoutDashboard,
  User
} from 'lucide-react';
import { jwtDecode } from 'jwt-decode';
import { useToastStore } from '../store/useToastStore';

interface LayoutProps {
  children: React.ReactNode;
}

// FIX #7: Safe user extraction from JWT (supports Supabase JWT payload)
const getUserFromToken = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const decoded: any = jwtDecode(token);
    return {
      email: decoded.email || decoded.sub || '',
      role: decoded.user_metadata?.role || decoded.role || '',
      id: decoded.sub || 0,
    };
  } catch {
    return null;
  }
};

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const user = useMemo(() => getUserFromToken(), []);
  const { addToast } = useToastStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Apply Theme
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    addToast("Logged out successfully", "success");
    navigate('/login');
  };

  // Define sidebar navigation items based on role
  const hrNavItems = [
    { name: 'Dashboard', path: '/hr/dashboard', icon: LayoutDashboard },
    { name: 'Create Job', path: '/hr/create-job', icon: PlusCircle },
    { name: 'Manage Jobs', path: '/hr/manage-jobs', icon: FolderKanban },
  ];

  const candidateNavItems = [
    { name: 'Find Jobs', path: '/candidate/dashboard', icon: Briefcase },
    { name: 'My Applications', path: '/candidate/applications', icon: Users },
  ];

  const navItems = user?.role === 'HR' ? hrNavItems : candidateNavItems;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* 1. DESKTOP SIDEBAR */}
      <aside 
        className={`hidden md:flex flex-col border-r border-slate-200/60 dark:border-slate-800/60 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md transition-all duration-300 z-20 ${
          isSidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Brand Logo Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200/60 dark:border-slate-800/60">
          <Link to="/" className="flex items-center gap-2.5 font-display font-bold text-[15px] tracking-tight text-brand-600 dark:text-brand-400">
            <svg className="h-7 w-7 shrink-0 text-brand-500 animate-pulse-slow" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" />
              <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="12" cy="5" r="1" fill="currentColor" />
              <circle cx="19" cy="12" r="1" fill="currentColor" />
              <circle cx="12" cy="19" r="1" fill="currentColor" />
              <circle cx="5" cy="12" r="1" fill="currentColor" />
              <path d="M10 12h4M12 10v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            {!isSidebarCollapsed && (
              <motion.span 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="bg-gradient-to-r from-brand-600 to-accent-600 dark:from-brand-400 dark:to-accent-400 bg-clip-text text-transparent flex flex-col font-extrabold uppercase leading-none"
              >
                <span>Goodrich Gasket</span>
                <span className="text-[10px] tracking-widest text-slate-500 font-medium lowercase">Careers</span>
              </motion.span>
            )}
          </Link>
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className={`h-5 w-5 transition-transform duration-300 ${isSidebarCollapsed ? '' : 'rotate-180'}`} />
          </button>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="flex-1 py-6 px-3 flex flex-col gap-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link 
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${
                  isActive 
                    ? 'active-nav-item font-semibold' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-50 hover:bg-slate-100/60 dark:hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 transition-transform group-hover:scale-105 ${
                  isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'
                }`} />
                {!isSidebarCollapsed && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm">
                    {item.name}
                  </motion.span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer (Profile / Logout) */}
        <div className="p-3 border-t border-slate-200/60 dark:border-slate-800/60">
          {!isSidebarCollapsed ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 p-2 bg-slate-100/50 dark:bg-slate-800/40 rounded-xl">
                <div className="h-9 w-9 rounded-full bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-sm shrink-0">
                  {user?.email[0].toUpperCase()}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {user?.role}
                  </span>
                  <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                    {user?.email}
                  </span>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-rose-500/10 text-rose-600 hover:bg-rose-500/5 dark:hover:bg-rose-500/10 hover:border-rose-500/20 font-semibold text-sm transition-all"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 py-2">
              <div className="h-9 w-9 rounded-full bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-sm">
                {user?.email[0].toUpperCase()}
              </div>
              <button 
                onClick={handleLogout}
                title="Sign Out"
                className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* 2. MOBILE DRAWER NAVIGATION */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black z-30 md:hidden"
            />
            {/* Drawer Container */}
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed top-0 bottom-0 left-0 w-72 bg-white dark:bg-slate-900 z-40 border-r border-slate-200 dark:border-slate-800 p-6 flex flex-col md:hidden"
            >
              <div className="flex items-center justify-between mb-8">
                <Link to="/" className="flex items-center gap-2.5 font-display font-bold text-lg text-brand-600 dark:text-brand-400">
                  <svg className="h-7 w-7 text-brand-500 animate-pulse-slow" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" />
                    <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
                    <circle cx="12" cy="5" r="1" fill="currentColor" />
                    <circle cx="19" cy="12" r="1" fill="currentColor" />
                    <circle cx="12" cy="19" r="1" fill="currentColor" />
                    <circle cx="5" cy="12" r="1" fill="currentColor" />
                    <path d="M10 12h4M12 10v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  <span className="flex flex-col font-extrabold uppercase leading-none text-brand-600 dark:text-brand-400 text-sm tracking-tight">
                    <span>Goodrich Gasket</span>
                    <span className="text-[10px] tracking-widest text-slate-500 font-medium lowercase">Careers</span>
                  </span>
                </Link>
                <button 
                  onClick={() => setIsMobileOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Navigation */}
              <nav className="flex-1 flex flex-col gap-2">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;
                  return (
                    <Link 
                      key={item.name}
                      to={item.path}
                      onClick={() => setIsMobileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                        isActive 
                          ? 'active-nav-item font-semibold' 
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-sm">{item.name}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Profile and Logout */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col gap-4">
                <div className="flex items-center gap-3 p-3 bg-slate-100/50 dark:bg-slate-800/40 rounded-xl">
                  <div className="h-10 w-10 rounded-full bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-sm shrink-0">
                    {user?.email[0].toUpperCase()}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                      {user?.role}
                    </span>
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {user?.email}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-rose-500/20 text-rose-600 hover:bg-rose-500/5 font-semibold text-sm transition-all"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 3. MAIN CONTENT VIEWPORT */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* TOP BAR / NAVBAR */}
        <header className="h-16 border-b border-slate-200/60 dark:border-slate-800/60 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md flex items-center justify-between px-6 z-10">
          
          {/* Left: Mobile Nav Trigger & Page Context */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-widest">
              <span>Goodrich Gasket Careers</span>
              <ChevronRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-700" />
              <span className="text-brand-500 dark:text-brand-400">
                {location.pathname.split('/').pop()?.replace('-', ' ')}
              </span>
            </div>
          </div>

          {/* Right: Theme Toggle & Mini Actions */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700 text-slate-500 dark:text-slate-400 transition-all duration-200"
              title="Toggle Theme"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
            </button>

            {/* Quick Profile Badge */}
            <div className="hidden sm:flex items-center gap-2 border border-slate-200/60 dark:border-slate-800/60 px-3 py-1.5 rounded-xl bg-slate-50/50 dark:bg-slate-950/20">
              <User className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {user?.role === 'HR' ? 'HR Panel' : 'Candidate Panel'}
              </span>
            </div>
          </div>
        </header>

        {/* PAGE BODY VIEWPORT */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 relative">
          {/* Subtle Ambient Background Gradients */}
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] glow-accent-purple pointer-events-none -translate-x-1/2 -translate-y-1/2 z-0" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] glow-accent-blue pointer-events-none translate-x-1/2 translate-y-1/2 z-0" />
          
          <div className="relative z-10 max-w-7xl mx-auto h-full">
            {children}
          </div>
        </main>
      </div>
      
    </div>
  );
};

export default Layout;
