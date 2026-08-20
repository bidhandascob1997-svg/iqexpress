/**
 * IQ Express — Chapter Grid Component
 * Displays available Mathematics chapters with question count badges and instant quiz trigger.
 */

import React, { useState } from 'react';
import { Chapter } from '../types';
import { BookOpen, Sparkles, Search, ChevronRight, Calculator, Trophy, HelpCircle, Award } from 'lucide-react';

interface ChapterGridProps {
  chapters: Chapter[];
  onSelectChapter: (chapterId: string) => void;
  onOpenAuth: () => void;
  isLoggedIn: boolean;
}

export const ChapterGrid: React.FC<ChapterGridProps> = ({
  chapters,
  onSelectChapter,
  onOpenAuth,
  isLoggedIn,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = chapters.filter(
    (ch) =>
      ch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ch.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      {/* Hero Exam Prep Banner */}
      <div className="bg-gradient-to-br from-[#161618] via-[#111112] to-[#0A0A0B] text-white rounded-3xl p-6 sm:p-10 shadow-2xl border border-white/10 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>WBPSC • WBP • SSC • RRB • WBCS Math Practice</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
            গণিত শর্টকাট ও কুইজ অনুশীলনের সেরা প্ল্যাটফর্ম
          </h1>

          <p className="text-sm sm:text-base text-zinc-400 font-medium leading-relaxed">
            পশ্চিমবঙ্গের সরকারি চাকরির সমস্ত প্রতিযোগিতামূলক পরীক্ষার জন্য অধ্যায়ভিত্তিক গণিত কুইজ।
          </p>
        </div>
      </div>

      {/* Search & Chapter Title Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-amber-500" />
            <span>গণিত অধ্যায়সমূহ (Mathematics Chapters)</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            যে কোনো অধ্যায় নির্বাচন করে মুহূর্তেই কুইজ পরীক্ষা শুরু করুন
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="অধ্যায় খুঁজুন..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#161618] border border-white/10 text-white placeholder-zinc-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/50 shadow-xs font-semibold"
          />
        </div>
      </div>

      {/* Chapters Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((ch) => (
          <div
            key={ch.id}
            className="group bg-[#161618] rounded-2xl p-6 border border-white/10 shadow-lg hover:border-amber-500/50 hover:bg-[#1c1c1e] transition-all duration-200 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center font-bold text-lg group-hover:bg-amber-500 group-hover:text-black transition-colors shadow-2xs">
                  <Calculator className="w-5 h-5" />
                </div>

                <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                  {ch.question_count || 0}টি প্রশ্ন
                </span>
              </div>

              <h3 className="font-extrabold text-lg text-white group-hover:text-amber-400 transition-colors">
                {ch.name}
              </h3>

              <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2 font-medium">
                {ch.description || 'অধ্যায়ের গুরুত্বপূর্ণ অংক ও টেস্ট।'}
              </p>
            </div>

            <div className="pt-2 border-t border-white/10">
              <button
                onClick={() => {
                  if (!isLoggedIn) {
                    onOpenAuth();
                  } else {
                    onSelectChapter(ch.id);
                  }
                }}
                disabled={(ch.question_count || 0) === 0}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed group-hover:translate-x-0.5"
              >
                <span>{(ch.question_count || 0) > 0 ? 'কুইজ শুরু করুন' : 'প্রশ্ন শিগগিরই আসছে'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
