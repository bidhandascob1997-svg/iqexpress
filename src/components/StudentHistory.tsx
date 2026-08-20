/**
 * IQ Express — Student Quiz History View
 * Displays past attempts with accuracy, time taken, and detailed solution review.
 */

import React, { useState, useEffect } from 'react';
import { QuizAttempt, User } from '../types';
import { api } from '../lib/api';
import { MathRenderer } from './MathRenderer';
import { Award, Clock, CheckCircle2, RotateCcw, ChevronRight, BookOpen, Sparkles, XCircle, ArrowLeft, Home } from 'lucide-react';

interface StudentHistoryProps {
  user: User;
  onStartQuiz: (chapterId: string) => void;
  onBackToHome?: () => void;
}

export const StudentHistory: React.FC<StudentHistoryProps> = ({ user, onStartQuiz, onBackToHome }) => {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [selectedAttempt, setSelectedAttempt] = useState<QuizAttempt | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, [user.id]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await api.getMyAttempts();
      setAttempts(data);
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAttempt = async (attemptId: string) => {
    try {
      const details = await api.getAttemptDetails(attemptId);
      setSelectedAttempt(details);
    } catch (err) {
      console.error('Failed to load attempt details:', err);
    }
  };

  const formatSeconds = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      {/* Title Header */}
      <div className="bg-[#111112] rounded-3xl p-6 sm:p-8 border border-white/10 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Award className="w-4 h-4" />
            <span>আমার কুইজ হিস্ট্রি (Personal Record)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            পূর্ববর্তী পরীক্ষার ফলাফল
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            {user.name} - আপনার সম্পন্ন করা কুইজ এবং সঠিক সমাধানের খতিয়ান
          </p>
        </div>

        {onBackToHome && (
          <button
            id="btn-history-back-home"
            onClick={onBackToHome}
            className="px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-zinc-200 hover:text-white border border-white/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Home (মূল পাতা)</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="p-12 text-center text-zinc-400 font-bold bg-[#161618] rounded-3xl border border-white/10">
          ইতিহাস লোড করা হচ্ছে...
        </div>
      ) : attempts.length === 0 ? (
        <div className="p-12 text-center text-zinc-400 bg-[#161618] rounded-3xl border border-white/10 space-y-3">
          <BookOpen className="w-12 h-12 text-zinc-600 mx-auto" />
          <p className="font-bold text-base text-zinc-300">আপনি এখনও কোনো কুইজে অংশগ্রহণ করেননি।</p>
          <p className="text-xs text-zinc-500">আপনার অধ্যায় নির্বাচন করে কুইজ শুরু করুন!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List of Attempts */}
          <div className="lg:col-span-1 space-y-3">
            <p className="text-xs font-bold text-zinc-400 uppercase px-1">কুইজ সেশনের তালিকা:</p>
            {attempts.map((att) => {
              const isSelected = selectedAttempt?.id === att.id;

              return (
                <button
                  key={att.id}
                  onClick={() => handleSelectAttempt(att.id)}
                  className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-500/50 ring-1 ring-amber-500/30 shadow-md'
                      : 'bg-[#161618] hover:bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{att.chapter_name}</span>
                    <ChevronRight className="w-4 h-4 text-zinc-500" />
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-emerald-400">
                      সঠিক: {att.correct_answers}/{att.total_questions} ({att.accuracy}%)
                    </span>
                    <span className="text-amber-400 font-mono">
                      {formatSeconds(att.time_taken)}
                    </span>
                  </div>

                  <p className="text-[10px] text-zinc-500">
                    তারিখ: {new Date(att.completed_at).toLocaleString()}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Details View */}
          <div className="lg:col-span-2">
            {selectedAttempt ? (
              <div className="bg-[#161618] rounded-3xl p-6 border border-white/10 shadow-lg space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <h3 className="font-extrabold text-white text-lg">{selectedAttempt.chapter_name}</h3>
                    <p className="text-xs text-zinc-400">তারিখ: {new Date(selectedAttempt.completed_at).toLocaleString()}</p>
                  </div>

                  <button
                    onClick={() => onStartQuiz(selectedAttempt.chapter_id)}
                    className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-bold text-xs rounded-xl shadow-2xs transition-all cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>পুনরায় কুইজ দিন</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                    <p className="text-[10px] text-zinc-400 font-bold uppercase">সঠিক উত্তর</p>
                    <p className="font-black text-emerald-400 text-lg">{selectedAttempt.correct_answers}/{selectedAttempt.total_questions}</p>
                  </div>
                  <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                    <p className="text-[10px] text-zinc-400 font-bold uppercase">সঠিকতার হার</p>
                    <p className="font-black text-amber-400 text-lg">{selectedAttempt.accuracy}%</p>
                  </div>
                  <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                    <p className="text-[10px] text-zinc-400 font-bold uppercase">সময় নিয়েছে</p>
                    <p className="font-black text-white text-lg font-mono">{formatSeconds(selectedAttempt.time_taken)}</p>
                  </div>
                </div>

                {/* Question & Answer Breakdown */}
                {selectedAttempt.answers && selectedAttempt.answers.length > 0 && (
                  <div className="space-y-4 pt-2">
                    <h4 className="font-bold text-white text-sm">উত্তরপত্রের সমাধান (Answers & Explanation):</h4>
                    {selectedAttempt.answers.map((ans, idx) => (
                      <div
                        key={ans.question_id || idx}
                        className={`p-4 rounded-2xl border text-xs space-y-2 ${
                          ans.is_correct ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-rose-500/10 border-rose-500/30'
                        }`}
                      >
                        <div className="font-bold text-white text-sm">
                          {idx + 1}. <MathRenderer text={ans.question_text} inline={true} />
                        </div>

                        {ans.explanation && (
                          <div className="p-3 bg-zinc-900 rounded-xl border border-white/10 text-zinc-300 font-normal">
                            <p className="font-bold text-amber-400 text-[11px] mb-0.5">ব্যাখ্যা:</p>
                            <MathRenderer text={ans.explanation} inline={false} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-12 text-center text-zinc-500 font-bold bg-[#161618] rounded-3xl border border-white/10">
                বামদিকের যেকোনো কুইজের ওপর ক্লিক করে বিস্তারিত সমাধান দেখুন।
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
