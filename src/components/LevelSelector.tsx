/**
 * IQ Express — Level Selector Component
 * Displays 10+ levels per chapter with difficulty badges, question counts, and actions for students and admins.
 */

import React, { useEffect, useState } from 'react';
import { Chapter, LevelInfo, User } from '../types';
import { api } from '../lib/api';
import { ArrowLeft, Layers, Play, Plus, CheckCircle2, ShieldAlert, Sparkles, HelpCircle, Home } from 'lucide-react';

interface LevelSelectorProps {
  chapter: Chapter;
  currentUser: User | null;
  onSelectLevel: (chapterId: string, levelNumber: number) => void;
  onAddQuestionToLevel?: (chapterId: string, levelNumber: number) => void;
  onBack: () => void;
}

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  chapter,
  currentUser,
  onSelectLevel,
  onAddQuestionToLevel,
  onBack,
}) => {
  const [levels, setLevels] = useState<LevelInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingLevel, setAddingLevel] = useState(false);

  const fetchLevels = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getChapterLevels(chapter.id);
      setLevels(data);
    } catch (err: any) {
      setError(err.message || 'লেভেল লোড করা সম্ভব হয়নি');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLevels();
  }, [chapter.id]);

  const handleAddMoreLevels = () => {
    setAddingLevel(true);
    const nextLevelNum = (levels.length > 0 ? Math.max(...levels.map(l => l.level_number)) : 0) + 1;
    let diff: 'easy' | 'medium' | 'hard' = 'easy';
    if (nextLevelNum >= 4 && nextLevelNum <= 7) diff = 'medium';
    if (nextLevelNum >= 8) diff = 'hard';

    const newLevel: LevelInfo = {
      level_number: nextLevelNum,
      question_count: 0,
      difficulty: diff,
    };

    setLevels(prev => [...prev, newLevel]);
    setAddingLevel(false);

    if (currentUser?.role === 'admin' && onAddQuestionToLevel) {
      onAddQuestionToLevel(chapter.id, nextLevelNum);
    }
  };

  const getDifficultyBadge = (levelNum: number, diff: string) => {
    if (levelNum <= 3) {
      return (
        <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-emerald-400" />
          সহজ (Basic)
        </span>
      );
    } else if (levelNum <= 7) {
      return (
        <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-400" />
          মাঝারি (Intermediate)
        </span>
      );
    } else {
      return (
        <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center gap-1">
          <ShieldAlert className="w-3 h-3 text-rose-400" />
          কঠিন (Advanced)
        </span>
      );
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 text-white space-y-6">
      {/* Top Header Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-zinc-900/80 p-5 rounded-3xl border border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            id="btn-level-back-home"
            onClick={onBack}
            className="px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-zinc-200 hover:text-white transition-all cursor-pointer flex items-center gap-2 font-bold text-xs shadow-sm"
            title="অধ্যায় তালিকায় ফিরে যান"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span>Home (অধ্যায়সমূহ)</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/20">
                অধ্যায়: {chapter.name}
              </span>
              <span className="text-xs text-zinc-400 font-semibold">• সর্বমোট {levels.length} টি লেভেল</span>
            </div>
            <h1 className="text-2xl font-black text-white mt-1">কুইজ লেভেল নির্বাচন করুন (Select Quiz Level)</h1>
          </div>
        </div>

        {/* Admin Action: Add New Level */}
        {currentUser?.role === 'admin' && (
          <button
            onClick={handleAddMoreLevels}
            disabled={addingLevel}
            className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs flex items-center gap-2 transition-transform active:scale-95 cursor-pointer shadow-lg shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন লেভেল যোগ করুন (+ Level {levels.length + 1})</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 bg-zinc-900/60 border border-white/5 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {levels.map((lvl) => (
            <div
              key={lvl.level_number}
              className="group relative bg-[#18181b] hover:bg-[#202024] border border-white/10 hover:border-amber-500/40 rounded-3xl p-5 transition-all duration-200 flex flex-col justify-between shadow-lg"
            >
              {/* Level Card Top */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center font-black text-amber-400 text-sm">
                      {lvl.level_number}
                    </div>
                    <span className="font-extrabold text-white text-base">লেভেল {lvl.level_number}</span>
                  </div>
                  {getDifficultyBadge(lvl.level_number, lvl.difficulty)}
                </div>

                <p className="text-xs text-zinc-400 font-medium mb-4 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
                  <span>উপলব্ধ প্রশ্ন: <strong className="text-white font-bold">{lvl.question_count}টি</strong></span>
                </p>
              </div>

              {/* Actions Footer */}
              <div className="space-y-2 pt-2 border-t border-white/5">
                {/* Student Start Quiz */}
                <button
                  onClick={() => onSelectLevel(chapter.id, lvl.level_number)}
                  className="w-full py-2.5 px-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md shadow-amber-500/10"
                >
                  <Play className="w-3.5 h-3.5 fill-black" />
                  <span>লেভেল {lvl.level_number} শুরু করুন</span>
                </button>

                {/* Admin Add Question to this specific level */}
                {currentUser?.role === 'admin' && onAddQuestionToLevel && (
                  <button
                    onClick={() => onAddQuestionToLevel(chapter.id, lvl.level_number)}
                    className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3 text-amber-400" />
                    <span>প্রশ্ন যোগ করুন (Add Qs)</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
