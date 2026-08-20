/**
 * IQ Express — Leaderboard Component
 * Ranks candidates using: ORDER BY correct_answers DESC, time_taken ASC
 */

import React, { useState, useEffect } from 'react';
import { LeaderboardEntry, Chapter, User } from '../types';
import { api } from '../lib/api';
import { Trophy, Medal, Clock, Award, Filter, Sparkles, UserCheck, ArrowLeft, Home } from 'lucide-react';

interface LeaderboardViewProps {
  currentUser: User | null;
  chapters: Chapter[];
  onStartQuiz: (chapterId: string) => void;
  onBackToHome?: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  currentUser,
  chapters,
  onStartQuiz,
  onBackToHome,
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, [selectedChapterId]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const data = await api.getLeaderboard(selectedChapterId || undefined);
      setLeaderboard(data);
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatSeconds = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const topThree = leaderboard.slice(0, 3);
  const remaining = leaderboard.slice(3);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      {/* Title & Filter Header */}
      <div className="bg-[#111112] rounded-3xl p-6 sm:p-8 border border-white/10 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-3 mb-1">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>লাইভ IQ RANK (Live IQ Rank)</span>
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            কুইজ IQ RANK (Leaderboard)
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            সঠিক উত্তর সংখ্যা ও অতিবাহিত সময়ের ভিত্তিতে IQ RANK নির্ধারিত হয় (ORDER BY correct_answers DESC, time_taken ASC)
          </p>
        </div>

        {/* Action Controls & Chapter Filter Dropdown */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {onBackToHome && (
            <button
              id="btn-leaderboard-back-home"
              onClick={onBackToHome}
              className="px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-zinc-200 hover:text-white border border-white/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home (মূল পাতা)</span>
            </button>
          )}

          <div className="flex items-center gap-2 bg-zinc-900 p-2 rounded-2xl border border-white/10">
            <Filter className="w-4 h-4 text-zinc-400 ml-2" />
            <select
              value={selectedChapterId}
              onChange={(e) => setSelectedChapterId(e.target.value)}
              className="bg-transparent text-sm font-bold text-white focus:outline-none cursor-pointer pr-2"
            >
              <option value="" className="bg-zinc-900 text-white">সমস্ত অধ্যায় (Global Overall)</option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id} className="bg-zinc-900 text-white">
                  {ch.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-zinc-400 font-bold bg-[#161618] rounded-3xl border border-white/10">
          লিডারবোর্ড লোড করা হচ্ছে...
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="p-12 text-center text-zinc-400 bg-[#161618] rounded-3xl border border-white/10 space-y-3">
          <Trophy className="w-12 h-12 text-zinc-600 mx-auto" />
          <p className="font-bold text-base text-zinc-300">এখনও পর্যন্ত কোনো কুইজের রেকর্ড পাওয়া যায়নি।</p>
          <p className="text-xs text-zinc-500">প্রথম কুইজ দিয়ে এক নম্বর স্থান অধিকার করুন!</p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium Cards */}
          {topThree.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              {topThree.map((entry, idx) => {
                const isFirst = idx === 0;
                const isSecond = idx === 1;
                const isThird = idx === 2;
                const isCurrentUser = currentUser?.id === entry.user_id;

                return (
                  <div
                    key={entry.user_id + idx}
                    className={`rounded-3xl p-6 text-center border relative transition-all shadow-lg ${
                      isFirst
                        ? 'bg-gradient-to-b from-amber-500/10 via-[#161618] to-amber-500/5 border-amber-500/40 ring-1 ring-amber-500/30 md:-translate-y-2'
                        : isSecond
                        ? 'bg-gradient-to-b from-zinc-400/10 via-[#161618] to-zinc-400/5 border-zinc-400/30'
                        : 'bg-gradient-to-b from-amber-700/10 via-[#161618] to-amber-700/5 border-amber-700/30'
                    }`}
                  >
                    {/* Badge */}
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <span className={`w-9 h-9 rounded-full font-extrabold text-sm flex items-center justify-center shadow-md ${
                        isFirst
                          ? 'bg-amber-400 text-black ring-4 ring-[#161618]'
                          : isSecond
                          ? 'bg-zinc-300 text-black ring-4 ring-[#161618]'
                          : 'bg-amber-700 text-white ring-4 ring-[#161618]'
                      }`}>
                        #{entry.rank}
                      </span>
                    </div>

                    <div className="pt-3 space-y-2">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 text-black font-extrabold text-xl flex items-center justify-center mx-auto shadow-md">
                        {entry.user_name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3 className="font-bold text-white text-lg flex items-center justify-center gap-1.5">
                          <span>{entry.user_name}</span>
                          {isCurrentUser && (
                            <span className="text-[10px] bg-amber-500 text-black px-2 py-0.5 rounded-full font-bold">
                              আপনি
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-zinc-400 font-medium truncate">
                          {entry.chapter_name || 'Mathematics Quiz'}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 text-xs border-t border-white/10">
                        <div className="bg-white/5 p-2 rounded-xl">
                          <p className="text-[10px] text-zinc-400 font-bold uppercase">সঠিক উত্তর</p>
                          <p className="font-extrabold text-emerald-400 text-sm">{entry.correct_answers} / {entry.total_questions}</p>
                        </div>
                        <div className="bg-white/5 p-2 rounded-xl">
                          <p className="text-[10px] text-zinc-400 font-bold uppercase">সময়</p>
                          <p className="font-extrabold text-amber-400 text-sm font-mono">{formatSeconds(entry.time_taken)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full Leaderboard Table */}
          <div className="bg-[#161618] rounded-3xl border border-white/10 shadow-lg overflow-hidden">
            <div className="px-6 py-4 bg-[#111112] border-b border-white/10 flex items-center justify-between">
              <h3 className="font-bold text-white text-sm">
                সম্পূর্ণ তালিকা (Full IQ Rankings)
              </h3>
              <span className="text-xs font-semibold text-zinc-400">
                মোট পরীক্ষার্থী: {leaderboard.length} জন
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#111112] text-zinc-400 uppercase font-extrabold text-[11px] tracking-wider border-b border-white/10">
                  <tr>
                    <th className="py-3.5 px-4 text-center w-20">IQ RANK</th>
                    <th className="py-3.5 px-4">শিক্ষার্থীর নাম (Student)</th>
                    <th className="py-3.5 px-4">অধ্যায় (Chapter)</th>
                    <th className="py-3.5 px-4 text-center">সঠিক উত্তর</th>
                    <th className="py-3.5 px-4 text-center">সঠিকতার হার</th>
                    <th className="py-3.5 px-4 text-center">সময় (Time)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {leaderboard.map((entry) => {
                    const isCurrentUser = currentUser?.id === entry.user_id;

                    return (
                      <tr
                        key={entry.user_id + entry.rank}
                        className={`transition-colors ${
                          isCurrentUser
                            ? 'bg-amber-500/10 font-bold text-white border-l-4 border-l-amber-500'
                            : 'hover:bg-white/5 text-zinc-300'
                        }`}
                      >
                        <td className="py-4 px-4 text-center font-extrabold">
                          <span className={`inline-flex items-center justify-center w-7 h-7 rounded-lg ${
                            entry.rank === 1
                              ? 'bg-amber-400 text-black font-black'
                              : entry.rank === 2
                              ? 'bg-zinc-300 text-black font-bold'
                              : entry.rank === 3
                              ? 'bg-amber-700 text-white font-bold'
                              : 'text-zinc-400 font-bold'
                          }`}>
                            #{entry.rank}
                          </span>
                        </td>

                        <td className="py-4 px-4 font-bold text-white">
                          <div className="flex items-center gap-2">
                            <span>{entry.user_name}</span>
                            {isCurrentUser && (
                              <span className="text-[10px] bg-amber-500 text-black px-2 py-0.5 rounded-full font-bold">
                                আপনি
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-4 px-4 text-zinc-400 font-medium max-w-xs truncate">
                          {entry.chapter_name || 'Mathematics'}
                        </td>

                        <td className="py-4 px-4 text-center font-extrabold text-emerald-400 text-base">
                          {entry.correct_answers} <span className="text-zinc-500 text-xs">/ {entry.total_questions}</span>
                        </td>

                        <td className="py-4 px-4 text-center font-bold text-amber-400">
                          {entry.accuracy}%
                        </td>

                        <td className="py-4 px-4 text-center font-mono font-bold text-zinc-200">
                          {formatSeconds(entry.time_taken)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
