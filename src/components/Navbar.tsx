/**
 * IQ Express — Header & Navigation Bar
 */

import React from 'react';
import { User } from '../types';
import { authStorage } from '../lib/api';
import { Award, BookOpen, LayoutDashboard, LogIn, LogOut, Trophy, User as UserIcon, Sparkles, Calculator, Home } from 'lucide-react';

interface NavbarProps {
  user: User | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuth: (mode?: 'login' | 'register' | 'admin') => void;
  onOpenGoogleSheets?: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeTab,
  setActiveTab,
  onOpenAuth,
  onOpenGoogleSheets,
  onLogout,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#111112]/90 backdrop-blur-md border-b border-white/10 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          onClick={() => setActiveTab('chapters')}
          className="flex items-center gap-3 group text-left cursor-pointer focus:outline-none"
        >
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 text-black flex items-center justify-center font-bold text-lg shadow-md group-hover:scale-105 transition-transform duration-200">
            IQ
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-white font-['Plus_Jakarta_Sans',sans-serif]">
                Express
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider">
                Math Quiz
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-medium hidden sm:block">
              পশ্চিমবঙ্গ সরকারি চাকরির গণিত প্রস্তুতি
            </p>
          </div>
        </button>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1">
          <button
            id="btn-nav-home"
            onClick={() => setActiveTab('chapters')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'chapters'
                ? 'bg-white/10 text-white border border-white/10 shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
            }`}
          >
            <Home className="w-4 h-4 text-amber-500" />
            <span>Home</span>
          </button>

          <button
            onClick={() => setActiveTab('formulas')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'formulas'
                ? 'bg-white/10 text-white border border-white/10 shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
            }`}
          >
            <Calculator className="w-4 h-4 text-amber-500" />
            <span>সমস্ত সূত্র (All Formulas)</span>
          </button>

          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'bg-white/10 text-white border border-white/10 shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>IQ RANK</span>
          </button>

          {user && (
            <button
              onClick={() => setActiveTab('history')}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-white/10 text-white border border-white/10 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
              }`}
            >
              <Award className="w-4 h-4 text-amber-500" />
              <span>আমার ফলাফল (History)</span>
            </button>
          )}

          {user?.role === 'admin' && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-amber-500 text-black shadow-sm'
                  : 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/30'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Admin Panel</span>
            </button>
          )}
        </nav>

        {/* User Status & Cloud Indicator / Login */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-2.5 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 transition-colors">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                  user.role === 'admin' ? 'bg-amber-500 text-black' : 'bg-zinc-800 text-amber-400 border border-zinc-700'
                }`}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-white line-clamp-1">{user.name}</p>
                  <p className="text-[10px] text-zinc-400 capitalize">{user.role === 'admin' ? 'Administrator' : 'Student'}</p>
                </div>
              </div>

              <button
                id="btn-navbar-logout"
                onClick={onLogout}
                title="Logout"
                className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                id="btn-navbar-admin-login"
                onClick={() => onOpenAuth('admin')}
                className="px-2.5 sm:px-3 py-1.5 text-xs font-bold text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                title="Admin Login"
              >
                <span>Admin</span>
              </button>
              <button
                id="btn-navbar-student-login"
                onClick={() => onOpenAuth('login')}
                className="px-3 py-1.5 text-xs sm:text-sm font-semibold text-zinc-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors cursor-pointer"
              >
                Login
              </button>
              <button
                id="btn-navbar-student-register"
                onClick={() => onOpenAuth('register')}
                className="px-3.5 py-1.5 text-xs sm:text-sm font-bold text-black bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Register</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-white/10 px-2 py-1.5 bg-[#111112] text-xs font-medium text-zinc-400">
        <button
          id="btn-mobile-home"
          onClick={() => setActiveTab('chapters')}
          className={`flex flex-col items-center py-1 px-3 rounded-lg ${activeTab === 'chapters' ? 'text-amber-400 font-bold bg-white/5' : 'text-zinc-400'}`}
        >
          <Home className="w-4 h-4 mb-0.5" />
          <span>Home</span>
        </button>
        <button
          onClick={() => setActiveTab('formulas')}
          className={`flex flex-col items-center py-1 px-3 rounded-lg ${activeTab === 'formulas' ? 'text-amber-400 font-bold bg-white/5' : 'text-zinc-400'}`}
        >
          <Calculator className="w-4 h-4 mb-0.5" />
          <span>সূত্রাবলী</span>
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`flex flex-col items-center py-1 px-3 rounded-lg ${activeTab === 'leaderboard' ? 'text-amber-400 font-bold bg-white/5' : 'text-zinc-400'}`}
        >
          <Trophy className="w-4 h-4 mb-0.5" />
          <span>IQ RANK</span>
        </button>
        {user && (
          <button
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center py-1 px-3 rounded-lg ${activeTab === 'history' ? 'text-amber-400 font-bold bg-white/5' : 'text-zinc-400'}`}
          >
            <Award className="w-4 h-4 mb-0.5" />
            <span>ফলাফল</span>
          </button>
        )}
        {user?.role === 'admin' ? (
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center py-1 px-3 rounded-lg ${activeTab === 'admin' ? 'text-amber-400 font-bold bg-white/5' : 'text-zinc-400'}`}
          >
            <LayoutDashboard className="w-4 h-4 mb-0.5" />
            <span>Admin</span>
          </button>
        ) : (
          <button
            onClick={() => onOpenAuth('admin')}
            className="flex flex-col items-center py-1 px-3 rounded-lg text-amber-400/80 hover:text-amber-400"
          >
            <LayoutDashboard className="w-4 h-4 mb-0.5" />
            <span>Admin Login</span>
          </button>
        )}
      </div>
    </header>
  );
};
