/**
 * IQ Express — Footer Component
 */

import React from 'react';
import { Sparkles, Shield, BookOpen, Award } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 bg-[#0A0A0B] text-zinc-400 border-t border-white/10 text-xs py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-black flex items-center justify-center font-bold shadow-md">
              <Sparkles className="w-4 h-4 text-black" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-white font-['Plus_Jakarta_Sans',sans-serif]">
                IQ Express
              </span>
              <p className="text-[11px] text-zinc-400">
                Mathematics Quiz Practice Platform • West Bengal & India Competitive Exams
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold text-zinc-300">
            <span>WBPSC Food SI & Clerkship</span>
            <span>•</span>
            <span>WBP Police Constable & SI</span>
            <span>•</span>
            <span>RRB Railway NTPC & Group D</span>
            <span>•</span>
            <span>SSC CGL/CHSL</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 text-[11px] text-zinc-500">
          <p>© 2026 IQ Express. All rights reserved. Bengali Mathematics Exam Preparation Platform.</p>
          <div className="flex gap-4">
            <span>KaTeX Math Engine</span>
            <span>English Numerals (0-9)</span>
            <span>Dynamic Admin Panel</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
