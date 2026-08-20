/**
 * IQ Express — Main Application Shell
 */

import React, { useState, useEffect } from 'react';
import { User, Chapter, Question, QuizAttempt, Formula } from './types';
import { authStorage, api } from './lib/api';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { ChapterGrid } from './components/ChapterGrid';
import { LevelSelector } from './components/LevelSelector';
import { QuizPlayer } from './components/QuizPlayer';
import { QuizResult } from './components/QuizResult';
import { LeaderboardView } from './components/LeaderboardView';
import { StudentHistory } from './components/StudentHistory';
import { AdminDashboard } from './components/AdminDashboard';
import { FormulaList } from './components/FormulaList';

export default function App() {
  const [user, setUser] = useState<User | null>(() => authStorage.getUser());
  const [activeTab, setActiveTab] = useState<string>('chapters');

  // Quiz active state
  const [activeChapter, setActiveChapter] = useState<Chapter | null>(null);
  const [selectedChapterForLevels, setSelectedChapterForLevels] = useState<Chapter | null>(null);
  const [activeLevelNumber, setActiveLevelNumber] = useState<number>(1);
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [activeAttempt, setActiveAttempt] = useState<QuizAttempt | null>(null);

  // Chapters & Formulas
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [loadingChapters, setLoadingChapters] = useState(true);

  // Auth modal
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'admin'>('login');

  useEffect(() => {
    fetchChapters();
    fetchFormulas();
  }, []);

  const fetchChapters = async () => {
    setLoadingChapters(true);
    try {
      const data = await api.getChapters();
      setChapters(data);
    } catch (err) {
      console.error('Failed to load chapters:', err);
    } finally {
      setLoadingChapters(false);
    }
  };

  const fetchFormulas = async () => {
    try {
      const data = await api.getFormulas();
      setFormulas(data);
    } catch (err) {
      console.error('Failed to load formulas:', err);
    }
  };

  const handleOpenAuth = (mode: 'login' | 'register' | 'admin' = 'login') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const handleLogout = () => {
    authStorage.clear();
    setUser(null);
    setActiveTab('chapters');
    setActiveChapter(null);
    setSelectedChapterForLevels(null);
    setActiveAttempt(null);
  };

  // Called when student selects a chapter to view its levels
  const handleSelectChapterForLevels = (chapterId: string) => {
    if (!user) {
      handleOpenAuth('login');
      return;
    }
    const ch = chapters.find((c) => c.id === chapterId);
    if (ch) {
      setSelectedChapterForLevels(ch);
      setActiveTab('levels');
    }
  };

  // Called when student selects a specific level inside the chapter
  const handleStartQuiz = async (chapterId: string, levelNumber: number = 1) => {
    if (!user) {
      handleOpenAuth('login');
      return;
    }

    try {
      const quizData = await api.startQuiz(chapterId, levelNumber);
      setActiveChapter(quizData.chapter);
      setActiveLevelNumber(quizData.level_number || levelNumber);
      setQuizQuestions(quizData.questions);
      setActiveAttempt(null);
      setActiveTab('quiz');
    } catch (err: any) {
      alert(err.message || 'কুইজ শুরু করতে সমস্যা হয়েছে');
    }
  };

  const handleSubmitQuiz = async (
    answers: { question_id: string; selected_option_id: string }[],
    timeTaken: number
  ) => {
    if (!activeChapter) return;

    try {
      const res = await api.submitQuiz({
        chapter_id: activeChapter.id,
        level_number: activeLevelNumber,
        answers,
        time_taken: timeTaken,
      });

      setActiveAttempt(res.attempt);
      setActiveTab('result');
    } catch (err: any) {
      alert(err.message || 'কুইজ জমা দিতে সমস্যা হয়েছে');
    }
  };

  const handleGoHome = () => {
    setActiveChapter(null);
    setSelectedChapterForLevels(null);
    setActiveAttempt(null);
    setActiveTab('chapters');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E0E0E0] flex flex-col font-['Hind_Siliguri',sans-serif]">
      {/* Header Bar */}
      <Navbar
        user={user}
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'quiz' && tab !== 'result' && tab !== 'levels') {
            setActiveChapter(null);
            setSelectedChapterForLevels(null);
          }
        }}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      {/* Main Content View */}
      <main className="flex-1">
        {activeTab === 'chapters' && (
          <ChapterGrid
            chapters={chapters}
            onSelectChapter={handleSelectChapterForLevels}
            onOpenAuth={() => handleOpenAuth('login')}
            isLoggedIn={!!user}
          />
        )}

        {activeTab === 'levels' && selectedChapterForLevels && (
          <LevelSelector
            chapter={selectedChapterForLevels}
            currentUser={user}
            onSelectLevel={(chapterId, levelNumber) => {
              handleStartQuiz(chapterId, levelNumber);
            }}
            onAddQuestionToLevel={(chapterId, levelNumber) => {
              setActiveTab('admin');
            }}
            onBack={handleGoHome}
          />
        )}

        {activeTab === 'quiz' && activeChapter && (
          <QuizPlayer
            chapter={activeChapter}
            levelNumber={activeLevelNumber}
            questions={quizQuestions}
            onSubmit={handleSubmitQuiz}
            onCancel={() => {
              if (selectedChapterForLevels) {
                setActiveTab('levels');
              } else {
                handleGoHome();
              }
              setActiveChapter(null);
            }}
          />
        )}

        {activeTab === 'result' && activeAttempt && (
          <QuizResult
            attempt={activeAttempt}
            onRetake={() => handleStartQuiz(activeAttempt.chapter_id, activeAttempt.level_number || 1)}
            onViewLeaderboard={() => setActiveTab('leaderboard')}
            onHome={handleGoHome}
            onSelectChapter={() => {
              if (selectedChapterForLevels) {
                setActiveTab('levels');
              } else {
                handleGoHome();
              }
            }}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardView
            currentUser={user}
            chapters={chapters}
            onStartQuiz={handleStartQuiz}
            onBackToHome={handleGoHome}
          />
        )}

        {activeTab === 'formulas' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <FormulaList
              formulas={formulas}
              chapters={chapters}
              onSelectChapter={handleStartQuiz}
              onBackToHome={handleGoHome}
            />
          </div>
        )}

        {activeTab === 'history' && user && (
          <StudentHistory user={user} onStartQuiz={handleStartQuiz} onBackToHome={handleGoHome} />
        )}

        {activeTab === 'admin' && user?.role === 'admin' && (
          <AdminDashboard onBackToHome={handleGoHome} />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authMode}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(loggedUser) => {
          setUser(loggedUser);
          if (loggedUser.role === 'admin') {
            setActiveTab('admin');
          }
        }}
      />
    </div>
  );
}
