/**
 * IQ Express — All Formulas Student View Component
 * Browse, search, filter, and study Bengali math formulas with LaTeX KaTeX rendering.
 */

import React, { useState, useMemo } from 'react';
import { Formula, Chapter } from '../types';
import { MathRenderer } from './MathRenderer';
import { Search, BookOpen, Copy, Check, Sparkles, Filter, Bookmark, Info, HelpCircle, ArrowLeft, Home } from 'lucide-react';

interface FormulaListProps {
  formulas: Formula[];
  chapters?: Chapter[];
  onSelectChapter?: (chapterId: string) => void;
  onBackToHome?: () => void;
}

export const FormulaList: React.FC<FormulaListProps> = ({ formulas, chapters = [], onSelectChapter, onBackToHome }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    formulas.forEach((f) => {
      if (f.category) set.add(f.category);
      if (f.chapter_name) set.add(f.chapter_name);
    });
    return Array.from(set);
  }, [formulas]);

  // Filter formulas
  const filteredFormulas = useMemo(() => {
    return formulas.filter((f) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        f.category === selectedCategory ||
        f.chapter_name === selectedCategory ||
        f.chapter_id === selectedCategory;

      const q = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        f.title.toLowerCase().includes(q) ||
        f.formula_text.toLowerCase().includes(q) ||
        (f.explanation && f.explanation.toLowerCase().includes(q)) ||
        (f.category && f.category.toLowerCase().includes(q)) ||
        (f.chapter_name && f.chapter_name.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [formulas, selectedCategory, searchTerm]);

  const handleCopyFormula = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Hero Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900 via-[#161618] to-zinc-950 p-6 sm:p-10 border border-white/10 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>গাণিতিক সূত্র সংগ্রহ (All Formulas)</span>
            </div>

            {onBackToHome && (
              <button
                id="btn-formula-back-home"
                onClick={onBackToHome}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-200 hover:text-white border border-white/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Home (মূল পাতা)</span>
              </button>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight font-['Plus_Jakarta_Sans',sans-serif]">
            সমস্ত গুরুত্বপূর্ণ <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">গণিত সূত্রাবলী</span> ও শর্টকাট
          </h1>

          <p className="text-sm sm:text-base text-zinc-400 font-medium leading-relaxed">
            পশ্চিমবঙ্গের সরকারি চাকরির (WBP, WBCS, Primary TET, SSC, Clerkship) সমস্ত পরীক্ষার প্রস্তুতির জন্য অধ্যায়ভিত্তিক সমীকরণ ও সূত্রসমূহ।
          </p>

          {/* Search & Filter Bar */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="সূত্র বা বিষয়বস্তু খুঁজুন (যেমন: শতকরা, $a^2+b^2$, ল.সা.গু)..."
                className="w-full pl-10 pr-4 py-3 bg-zinc-950/80 text-white placeholder-zinc-500 text-sm rounded-xl border border-white/15 focus:outline-none focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/60 transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white"
                >
                  মুছুন
                </button>
              )}
            </div>

            <div className="text-xs text-zinc-400 font-medium bg-white/5 px-4 py-3 rounded-xl border border-white/10 flex items-center justify-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>মোট সূত্র: <strong className="text-white font-bold">{filteredFormulas.length}</strong> টি</span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
            selectedCategory === 'all'
              ? 'bg-amber-500 text-black shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-white/10'
          }`}
        >
          <Filter className="w-3.5 h-3.5" />
          <span>সমস্ত সূত্র (All)</span>
        </button>

        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-amber-500 text-black shadow-md font-bold'
                : 'bg-zinc-900 text-zinc-400 hover:text-white border border-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Formulas Grid */}
      {filteredFormulas.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredFormulas.map((formula) => (
            <div
              key={formula.id}
              className="group relative bg-[#161618] hover:bg-[#1c1c1e] rounded-2xl p-6 border border-white/10 hover:border-amber-500/40 shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Card Top Metadata */}
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{formula.category || formula.chapter_name || 'সাধারণ গণিত'}</span>
                  </span>

                  <button
                    onClick={() => handleCopyFormula(formula.id, formula.formula_text)}
                    className="p-2 text-zinc-400 hover:text-amber-400 hover:bg-white/5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs font-medium"
                    title="সূত্র কপি করুন"
                  >
                    {copiedId === formula.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400">কপি হয়েছে!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>কপি</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Formula Title */}
                <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors">
                  {formula.title}
                </h3>

                {/* Formula Expression Box */}
                <div className="bg-zinc-950/90 border border-amber-500/25 p-4 rounded-xl text-center shadow-inner overflow-x-auto my-2">
                  <div className="text-amber-300 font-semibold text-base sm:text-lg tracking-wide py-1">
                    <MathRenderer text={formula.formula_text} inline={false} />
                  </div>
                </div>

                {/* Optional Image */}
                {formula.image_url && (
                  <div className="my-2 rounded-xl overflow-hidden border border-white/10 bg-zinc-950 p-2">
                    <img
                      src={formula.image_url}
                      alt={formula.title}
                      className="max-h-48 mx-auto object-contain rounded-lg"
                    />
                  </div>
                )}

                {/* Explanation / Shortcut Trick */}
                {formula.explanation && (
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-zinc-300 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-amber-400 font-bold uppercase tracking-wider text-[11px]">
                      <Info className="w-3.5 h-3.5" />
                      <span>ব্যাখ্যা ও শর্টকাট কৌশল:</span>
                    </div>
                    <div className="leading-relaxed">
                      <MathRenderer text={formula.explanation} />
                    </div>
                  </div>
                )}
              </div>

              {/* Card Footer */}
              {formula.chapter_id && onSelectChapter && (
                <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-zinc-500 font-medium">অধ্যায় কুইজ চেষ্টা করুন</span>
                  <button
                    onClick={() => onSelectChapter(formula.chapter_id!)}
                    className="text-xs font-bold text-amber-400 hover:text-amber-300 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>কুইজ খুলুন</span>
                    <span>→</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-[#161618] rounded-2xl border border-white/10 space-y-4">
          <HelpCircle className="w-12 h-12 text-zinc-600 mx-auto" />
          <h3 className="text-lg font-bold text-zinc-300">কোনো সূত্র পাওয়া যায়নি</h3>
          <p className="text-sm text-zinc-500">
            "{searchTerm}" সম্পর্কিত কোনো সূত্র খুঁজে পাওয়া যায়নি। অন্য শব্দ দিয়ে অনুসন্ধান করে দেখুন।
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
            }}
            className="px-4 py-2 bg-amber-500 text-black font-bold text-xs rounded-xl hover:opacity-90 transition-opacity"
          >
            সমস্ত সূত্র পুনরায় দেখুন
          </button>
        </div>
      )}
    </div>
  );
};
