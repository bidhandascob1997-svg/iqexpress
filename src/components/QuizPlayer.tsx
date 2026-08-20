/**
 * IQ Express — Interactive Mathematics Quiz Player Component
 */

import React, { useState, useEffect, useRef } from 'react';
import { Question, Chapter } from '../types';
import { MathRenderer } from './MathRenderer';
import { Clock, ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, HelpCircle, Send, Sparkles, Image as ImageIcon, ArrowLeft, Home } from 'lucide-react';

interface QuizPlayerProps {
  chapter: Chapter;
  levelNumber?: number;
  questions: Question[];
  onSubmit: (answers: { question_id: string; selected_option_id: string }[], timeTaken: number) => void;
  onCancel: () => void;
}

export const QuizPlayer: React.FC<QuizPlayerProps> = ({
  chapter,
  levelNumber = 1,
  questions,
  onSubmit,
  onCancel,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(selectedAnswers).length;

  const handleSelectOption = (questionId: string, optionId: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleConfirmSubmit = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const answersArray = questions.map((q) => ({
      question_id: q.id,
      selected_option_id: selectedAnswers[q.id] || '',
    }));
    onSubmit(answersArray, elapsedSeconds);
  };

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 animate-fade-in">
      {/* Quiz Top Control Bar */}
      <div className="bg-[#111112] rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            id="btn-quiz-back"
            onClick={onCancel}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
            title="ফিরে যান (Exit Quiz)"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-0.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{chapter.name}</span>
              <span className="bg-amber-500 text-black px-2 py-0.5 rounded-full font-black text-[10px]">
                LEVEL {levelNumber}
              </span>
            </div>
            <h2 className="text-lg font-bold text-white">
              প্রশ্ন {currentIndex + 1} / {totalQuestions}
            </h2>
          </div>
        </div>

        {/* Live Timer */}
        <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-4 py-2 rounded-xl font-mono text-base font-extrabold shadow-2xs">
          <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
          <span>{formatTimer(elapsedSeconds)}</span>
        </div>

        {/* Finish Button */}
        <button
          onClick={() => setShowConfirmModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold text-xs sm:text-sm rounded-xl shadow-xs hover:opacity-90 transition-all cursor-pointer flex items-center gap-1.5"
        >
          <Send className="w-4 h-4" />
          <span>কুইজ জমা দিন (Submit)</span>
        </button>
      </div>

      {/* Question Progress Dots Grid */}
      <div className="bg-[#161618] rounded-xl p-3 border border-white/10 shadow-xs">
        <p className="text-xs font-bold text-zinc-400 mb-2 flex justify-between">
          <span>প্রশ্ন নেভিগেশন (Question Map)</span>
          <span className="text-amber-400">উত্তর দেওয়া হয়েছে: {answeredCount} / {totalQuestions}</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const isAnswered = !!selectedAnswers[q.id];
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                  isCurrent
                    ? 'ring-2 ring-amber-400 bg-amber-500 text-black shadow-md font-black'
                    : isAnswered
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-white/5 text-zinc-400 hover:bg-white/10'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Card */}
      {currentQuestion && (
        <div className="bg-[#161618] rounded-2xl p-6 sm:p-8 border border-white/10 shadow-xl space-y-6 relative">
          {/* Difficulty Badge */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <span className="text-xs font-bold text-zinc-500">
              ID: {currentQuestion.id}
            </span>
            <span className={`text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${
              currentQuestion.difficulty === 'easy'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                : currentQuestion.difficulty === 'medium'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
            }`}>
              {currentQuestion.difficulty === 'easy' ? 'সহজ (Easy)' : currentQuestion.difficulty === 'medium' ? 'মাঝারি (Medium)' : 'কঠিন (Hard)'}
            </span>
          </div>

          {/* Bilingual Question Display (Bengali parallelly with English) */}
          <div className="space-y-4">
            {/* Primary Bengali Question */}
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-white relative">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-md text-xs font-black uppercase tracking-wider border border-amber-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                  বাংলা (Bengali)
                </span>
                <span className="text-amber-400 font-extrabold text-xs">প্রশ্ন {currentIndex + 1}</span>
              </div>
              <div className="text-white text-lg sm:text-xl font-bold leading-relaxed">
                <MathRenderer text={currentQuestion.question_text} inline={false} />
              </div>
            </div>

            {/* Parallel English Question */}
            {currentQuestion.question_text_en && (
              <div className="p-4 sm:p-5 rounded-2xl bg-sky-500/5 border border-sky-500/20 text-zinc-200 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 bg-sky-500/20 text-sky-300 px-2.5 py-0.5 rounded-md text-xs font-black uppercase tracking-wider border border-sky-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
                    English (Parallel)
                  </span>
                  <span className="text-sky-400/80 font-bold text-xs">Question {currentIndex + 1}</span>
                </div>
                <div className="text-zinc-100 text-base sm:text-lg font-semibold leading-relaxed">
                  <MathRenderer text={currentQuestion.question_text_en} inline={false} />
                </div>
              </div>
            )}
          </div>

          {/* Optional Question Image */}
          {currentQuestion.question_image && (
            <div className="my-4 p-2 bg-zinc-900 border border-white/10 rounded-xl overflow-hidden max-w-md mx-auto">
              <img
                src={currentQuestion.question_image}
                alt="Question Diagram"
                className="max-h-64 object-contain mx-auto rounded-lg"
              />
            </div>
          )}

          {/* Options List A, B, C, D */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
            {currentQuestion.options.map((opt) => {
              const isSelected = selectedAnswers[currentQuestion.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => handleSelectOption(currentQuestion.id, opt.id)}
                  className={`group p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-500/50 ring-1 ring-amber-500/30 shadow-xs'
                      : 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-amber-500/40'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-amber-500 text-black font-black shadow-2xs'
                      : 'bg-zinc-800 text-zinc-300 border border-zinc-700 group-hover:border-amber-400'
                  }`}>
                    {opt.option_label}
                  </div>

                  <div className="flex-1 pt-0.5">
                    <div className="text-zinc-100 text-base font-semibold leading-normal">
                      <MathRenderer text={opt.option_text} inline={true} />
                    </div>
                    {opt.option_text_en && opt.option_text_en !== opt.option_text && (
                      <div className="text-xs text-zinc-400 font-medium mt-1">
                        <MathRenderer text={opt.option_text_en} inline={true} />
                      </div>
                    )}
                    {opt.option_image && (
                      <img
                        src={opt.option_image}
                        alt={`Option ${opt.option_label}`}
                        className="mt-2 max-h-32 rounded-lg border border-white/10"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Prev / Next Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-white/10 gap-3">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-300 font-bold text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>পূর্ববর্তী (Previous)</span>
            </button>

            {currentIndex < totalQuestions - 1 ? (
              <button
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm border border-white/10 shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>পরবর্তী (Next)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setShowConfirmModal(true)}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold text-sm shadow-sm hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>ফলাফল জমা দিন</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Submission Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fade-in">
          <div className="bg-[#161618] max-w-md w-full rounded-2xl p-6 shadow-2xl border border-white/10 text-center space-y-4">
            <div className="w-12 h-12 bg-amber-500/20 text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/30">
              <HelpCircle className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-bold text-white">
              আপনি কি কুইজ জমা দিতে নিশ্চিত?
            </h3>

            <div className="bg-zinc-900 p-4 rounded-xl text-xs space-y-1.5 text-zinc-300 border border-white/5">
              <p>মোট প্রশ্ন: <strong className="text-white">{totalQuestions}</strong></p>
              <p>উত্তর দেওয়া হয়েছে: <strong className="text-emerald-400">{answeredCount}</strong></p>
              <p>উত্তর দেওয়া বাকি: <strong className="text-rose-400">{totalQuestions - answeredCount}</strong></p>
              <p>অতিবাহিত সময়: <strong className="text-amber-400 font-mono">{formatTimer(elapsedSeconds)}</strong></p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="py-2.5 px-4 rounded-xl border border-white/10 font-bold text-sm text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                ফিরে যান
              </button>
              <button
                onClick={handleConfirmSubmit}
                className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold text-sm shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>জমা দিন</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
