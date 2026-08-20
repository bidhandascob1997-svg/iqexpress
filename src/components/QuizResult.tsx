/**
 * IQ Express — Quiz Result & Solution Review Component
 */

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { QuizAttempt } from '../types';
import { MathRenderer } from './MathRenderer';
import { Award, Trophy, Clock, CheckCircle2, XCircle, RotateCcw, ListOrdered, Sparkles, BookOpen, Home } from 'lucide-react';

interface QuizResultProps {
  attempt: QuizAttempt;
  onRetake: () => void;
  onViewLeaderboard: () => void;
  onSelectChapter: () => void;
  onHome?: () => void;
  onOpenGoogleSheets?: () => void;
}

export const QuizResult: React.FC<QuizResultProps> = ({
  attempt,
  onRetake,
  onViewLeaderboard,
  onSelectChapter,
  onHome,
}) => {
  useEffect(() => {
    if (attempt.accuracy >= 60) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [attempt]);

  const formatSeconds = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      {/* Congratulations Banner */}
      <div className="bg-gradient-to-br from-[#161618] via-[#111112] to-[#0A0A0B] text-white rounded-3xl p-6 sm:p-10 text-center shadow-2xl border border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold text-xs uppercase tracking-wider mb-3">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>কুইজ ফলাফল (Quiz Complete)</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-2">
          অভিনন্দন! {attempt.user_name || ''}
        </h1>
        <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
          আপনি <span className="font-bold text-amber-400">{attempt.chapter_name}</span> অধ্যায়ের <span className="font-bold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-md border border-amber-500/30">লেভেল {attempt.level_number || 1}</span> কুইজ সফলভাবে সম্পন্ন করেছেন।
        </p>

        {/* Highlight Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-8">
          {/* Correct Answers */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center">
            <p className="text-xs font-bold text-zinc-400 uppercase">সঠিক উত্তর</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1">
              {attempt.correct_answers} / {attempt.total_questions}
            </p>
          </div>

          {/* Incorrect */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center">
            <p className="text-xs font-bold text-zinc-400 uppercase">ভুল উত্তর</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-rose-400 mt-1">
              {attempt.incorrect_answers}
            </p>
          </div>

          {/* Accuracy */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center">
            <p className="text-xs font-bold text-zinc-400 uppercase">সঠিকতার হার (Accuracy)</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-400 mt-1">
              {attempt.accuracy}%
            </p>
          </div>

          {/* Time Taken */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center">
            <p className="text-xs font-bold text-zinc-400 uppercase">সময় নিয়েছে</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-white font-mono mt-1">
              {formatSeconds(attempt.time_taken)}
            </p>
          </div>
        </div>

        {/* Leaderboard Position Badge */}
        {attempt.rank && (
          <div className="mt-6 inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 text-black font-extrabold text-base px-6 py-2.5 rounded-full shadow-lg">
            <Trophy className="w-5 h-5 text-black" />
            <span>IQ RANK: #{attempt.rank}</span>
          </div>
        )}
      </div>

      {/* Action Navigation Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {onHome && (
          <button
            id="btn-result-home"
            onClick={onHome}
            className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-sm shadow-md transition-all cursor-pointer flex items-center gap-2"
          >
            <Home className="w-4 h-4 text-amber-400" />
            <span>Home (মূল পাতা)</span>
          </button>
        )}

        <button
          onClick={onRetake}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold text-sm shadow-md hover:opacity-90 transition-all cursor-pointer flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>পুনরায় চেষ্টা করুন (Retake)</span>
        </button>

        <button
          onClick={onViewLeaderboard}
          className="px-5 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white border border-white/10 font-bold text-sm shadow-md transition-all cursor-pointer flex items-center gap-2"
        >
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>লিডারবোর্ড দেখুন (Leaderboard)</span>
        </button>

        <button
          onClick={onSelectChapter}
          className="px-5 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-zinc-300 font-bold text-sm shadow-2xs transition-all cursor-pointer flex items-center gap-2"
        >
          <BookOpen className="w-4 h-4" />
          <span>অন্যান্য অধ্যায়</span>
        </button>
      </div>

      {/* Detailed Solution & Answer Review */}
      {attempt.answers && attempt.answers.length > 0 && (
        <div className="bg-[#161618] rounded-2xl p-6 sm:p-8 border border-white/10 shadow-lg space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <ListOrdered className="w-5 h-5 text-amber-400" />
              <span>প্রশ্নের উত্তর ও ব্যাখ্যা সমাধান (Answer Keys & Solutions)</span>
            </h3>
          </div>

          <div className="space-y-6">
            {attempt.answers.map((ans, idx) => (
              <div
                key={ans.question_id || idx}
                className={`p-5 rounded-2xl border transition-all ${
                  ans.is_correct
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-rose-500/10 border-rose-500/30'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-white">
                      প্রশ্ন {idx + 1}.
                    </span>
                    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      ans.is_correct
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}>
                      {ans.is_correct ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      <span>{ans.is_correct ? 'সঠিক উত্তর' : 'ভুল উত্তর'}</span>
                    </span>
                  </div>
                </div>

                {/* Bilingual Question Text (Bengali & English) */}
                <div className="space-y-2 mb-3">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-[10px] font-black uppercase text-amber-400 block mb-1">
                      বাংলা (Bengali):
                    </span>
                    <div className="text-white font-bold text-base leading-relaxed">
                      <MathRenderer text={ans.question_text} inline={false} />
                    </div>
                  </div>

                  {ans.question_text_en && (
                    <div className="p-3 bg-sky-500/5 rounded-xl border border-sky-500/15">
                      <span className="text-[10px] font-black uppercase text-sky-400 block mb-1">
                        English (Parallel):
                      </span>
                      <div className="text-zinc-200 font-semibold text-sm leading-relaxed">
                        <MathRenderer text={ans.question_text_en} inline={false} />
                      </div>
                    </div>
                  )}
                </div>

                {ans.question_image && (
                  <img
                    src={ans.question_image}
                    alt="Question Diagram"
                    className="max-h-48 rounded-lg mb-3 border border-white/10"
                  />
                )}

                {/* Options Review */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 my-3">
                  {ans.options.map((opt) => {
                    const isUserSelected = opt.id === ans.selected_option_id;
                    const isCorrectOpt = opt.id === ans.correct_option_id;

                    return (
                      <div
                        key={opt.id}
                        className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between ${
                          isCorrectOpt
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-bold'
                            : isUserSelected
                            ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 font-bold'
                            : 'bg-white/5 border-white/10 text-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-white/10 flex items-center justify-center font-bold text-xs shrink-0">
                            {opt.option_label}
                          </span>
                          <div>
                            <MathRenderer text={opt.option_text} inline={true} />
                            {opt.option_text_en && opt.option_text_en !== opt.option_text && (
                              <div className="text-[11px] text-zinc-400 font-normal mt-0.5">
                                <MathRenderer text={opt.option_text_en} inline={true} />
                              </div>
                            )}
                          </div>
                        </div>

                        {isCorrectOpt && (
                          <span className="text-[10px] bg-emerald-500 text-black px-2 py-0.5 rounded-full font-bold shrink-0 ml-2">
                            সঠিক উত্তর
                          </span>
                        )}
                        {!isCorrectOpt && isUserSelected && (
                          <span className="text-[10px] bg-rose-500 text-white px-2 py-0.5 rounded-full font-bold shrink-0 ml-2">
                            আপনার উত্তর
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Step-by-Step LaTeX Explanation in Bengali & English */}
                {(ans.explanation || ans.explanation_en) && (
                  <div className="mt-3 p-4 rounded-xl bg-zinc-900 border border-white/10 text-xs leading-relaxed text-zinc-200 space-y-3">
                    <p className="font-bold text-amber-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>বিস্তারিত সমাধান (Step-by-Step Solutions):</span>
                    </p>

                    {ans.explanation && (
                      <div className="p-3 bg-amber-500/5 rounded-lg border border-amber-500/20">
                        <span className="text-[10px] font-bold text-amber-300 uppercase block mb-1">
                          বাংলা সমাধান:
                        </span>
                        <div className="text-zinc-200 font-normal">
                          <MathRenderer text={ans.explanation} inline={false} />
                        </div>
                      </div>
                    )}

                    {ans.explanation_en && (
                      <div className="p-3 bg-sky-500/5 rounded-lg border border-sky-500/20">
                        <span className="text-[10px] font-bold text-sky-300 uppercase block mb-1">
                          English Solution:
                        </span>
                        <div className="text-zinc-300 font-normal">
                          <MathRenderer text={ans.explanation_en} inline={false} />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
