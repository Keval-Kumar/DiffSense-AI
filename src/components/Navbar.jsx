import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitCompareArrows,
  FileText,
  Code2,
  Sun,
  Moon,
  Menu,
  X,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleAnchorClick = (hash) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
      isActive
        ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/5'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#060918]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 p-[1px] shadow-glow-violet group-hover:scale-105 transition-transform">
            <div className="w-full h-full rounded-[11px] bg-[#060918] flex items-center justify-center">
              <GitCompareArrows className="w-5 h-5 text-cyan-300" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-lg tracking-tight leading-none text-slate-900 dark:text-white">
              DiffSense <span className="gradient-text-light">AI</span>
            </span>
            <span className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-medium">
              Intelligent Diff Studio
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/documents" className={navLinkClass}>
            <FileText className="w-4 h-4" />
            Document Compare
          </NavLink>
          <NavLink to="/code" className={navLinkClass}>
            <Code2 className="w-4 h-4" />
            Code Compare
          </NavLink>
          <button
            type="button"
            onClick={() => handleAnchorClick('features')}
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/5 transition-all"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => handleAnchorClick('about')}
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/5 transition-all"
          >
            About
          </button>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark/light theme"
            className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:border-violet-500/40 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-violet-600" />}
          </button>

          <Link
            to="/documents"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 shadow-glow-violet transition-all active:scale-[0.98]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Get Started
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#060918]/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-2">
              <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/documents" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                <FileText className="w-4 h-4" />
                Document Compare
              </NavLink>
              <NavLink to="/code" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                <Code2 className="w-4 h-4" />
                Code Compare
              </NavLink>
              <button
                type="button"
                onClick={() => handleAnchorClick('features')}
                className="text-left px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => handleAnchorClick('about')}
                className="text-left px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300"
              >
                About
              </button>
              <Link
                to="/documents"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-cyan-500"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
