/**
 * IQ Express — Admin Dashboard Component
 * Administrative portal for uploading math questions/formulas, managing chapters, and viewing student performance & marks.
 */

import React, { useState, useEffect } from 'react';
import { Chapter, Question, User, AdminStats, QuizAttempt, Formula } from '../types';
import { api } from '../lib/api';
import { QuestionEditor } from './QuestionEditor';
import { FormulaEditor } from './FormulaEditor';
import { MathRenderer } from './MathRenderer';
import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  Users,
  Award,
  Trophy,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle2,
  XCircle,
  Sparkles,
  FileText,
  ShieldCheck,
  RefreshCw,
  Calculator,
  Bookmark,
  Clock,
  Home,
  ArrowLeft
} from 'lucide-react';

interface AdminDashboardProps {
  onOpenGoogleSheets?: () => void;
  onBackToHome?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onOpenGoogleSheets, onBackToHome }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'chapters' | 'questions' | 'formulas' | 'students' | 'results'>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<(QuizAttempt & { user_email?: string })[]>([]);
  const [loading, setLoading] = useState(true);

  // Chapter Modal State
  const [showChapterModal, setShowChapterModal] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [chapterName, setChapterName] = useState('');
  const [chapterDesc, setChapterDesc] = useState('');
  const [chapterStatus, setChapterStatus] = useState<'published' | 'draft'>('published');

  // Question Modal State
  const [showQuestionEditor, setShowQuestionEditor] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  // Formula Modal State
  const [showFormulaEditor, setShowFormulaEditor] = useState(false);
  const [editingFormula, setEditingFormula] = useState<Formula | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [filterChapterId, setFilterChapterId] = useState('');
  const [filterLevel, setFilterLevel] = useState<number | ''>('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsData, chaptersData, questionsData, studentsData, formulasData, attemptsData] = await Promise.all([
        api.getAdminStats(),
        api.getChapters(),
        api.getAllQuestionsAdmin(),
        api.getStudents(),
        api.getFormulas(),
        api.getStudentQuizAttemptsAdmin(),
      ]);
      setStats(statsData);
      setChapters(chaptersData);
      setQuestions(questionsData);
      setStudents(studentsData);
      setFormulas(formulasData);
      setQuizAttempts(attemptsData);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Helper to open question editor pre-selected for a specific chapter and level
  const handleAddQuestionForChapter = (chapterId: string, levelNumber?: number) => {
    setEditingQuestion({
      id: '',
      chapter_id: chapterId,
      level_number: levelNumber || 1,
      question_text: '',
      question_image: '',
      difficulty: levelNumber ? (levelNumber <= 3 ? 'easy' : levelNumber <= 7 ? 'medium' : 'hard') : 'easy',
      explanation: '',
      status: 'published',
      options: [
        { id: '', question_id: '', option_label: 'A', option_text: '', option_image: '', is_correct: true },
        { id: '', question_id: '', option_label: 'B', option_text: '', option_image: '', is_correct: false },
        { id: '', question_id: '', option_label: 'C', option_text: '', option_image: '', is_correct: false },
        { id: '', question_id: '', option_label: 'D', option_text: '', option_image: '', is_correct: false },
      ],
      created_at: new Date().toISOString(),
    });
    setShowQuestionEditor(true);
  };

  // Save / Update Chapter
  const handleSaveChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.saveChapter({
        id: editingChapter?.id,
        name: chapterName,
        description: chapterDesc,
        status: chapterStatus,
      });
      setShowChapterModal(false);
      setEditingChapter(null);
      setChapterName('');
      setChapterDesc('');
      fetchAdminData();
    } catch (err: any) {
      alert(err.message || 'Chapter save failed');
    }
  };

  const handleDeleteChapter = async (id: string) => {
    if (confirm('আপনি কি এই অধ্যায় এবং এর অন্তর্গত সমস্ত প্রশ্ন মুছে ফেলতে নিশ্চিত?')) {
      await api.deleteChapter(id);
      fetchAdminData();
    }
  };

  // Save / Update Question
  const handleSaveQuestion = async (qData: Partial<Question>) => {
    await api.saveQuestion(qData);
    fetchAdminData();
  };

  const handleDeleteQuestion = async (id: string) => {
    if (confirm('আপনি কি এই প্রশ্নটি মুছে ফেলতে নিশ্চিত?')) {
      await api.deleteQuestion(id);
      fetchAdminData();
    }
  };

  // Save / Update Formula
  const handleSaveFormula = async (fData: Partial<Formula>) => {
    await api.saveFormula(fData);
    fetchAdminData();
  };

  const handleDeleteFormula = async (id: string) => {
    if (confirm('আপনি কি এই সূত্রটি মুছে ফেলতে নিশ্চিত?')) {
      await api.deleteFormula(id);
      fetchAdminData();
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const matchesSearch = q.question_text.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesChapter = !filterChapterId || q.chapter_id === filterChapterId;
    const matchesLevel = !filterLevel || (q.level_number || 1) === Number(filterLevel);
    const matchesStatus = !filterStatus || q.status === filterStatus;
    return matchesSearch && matchesChapter && matchesLevel && matchesStatus;
  });

  const filteredFormulas = formulas.filter((f) => {
    const matchesSearch =
      f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.formula_text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.category && f.category.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesChapter = !filterChapterId || f.chapter_id === filterChapterId;
    const matchesStatus = !filterStatus || f.status === filterStatus;
    return matchesSearch && matchesChapter && matchesStatus;
  });

  const filteredAttempts = quizAttempts.filter((att) => {
    const matchesSearch =
      att.user_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (att.user_email && att.user_email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      att.chapter_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesChapter = !filterChapterId || att.chapter_id === filterChapterId;
    return matchesSearch && matchesChapter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      {/* Admin Title Header */}
      <div className="bg-gradient-to-br from-[#161618] via-[#111112] to-[#0A0A0B] text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Admin Control Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            IQ Express Admin Portal
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Upload questions & formulas, manage chapters, and monitor student quiz performance
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onBackToHome && (
            <button
              id="btn-admin-back-home"
              onClick={onBackToHome}
              className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-zinc-200 hover:text-white border border-white/20 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
              title="Return to Student Home"
            >
              <Home className="w-4 h-4 text-amber-400" />
              <span>Back to Home</span>
            </button>
          )}

          <button
            onClick={() => {
              setEditingQuestion(null);
              setShowQuestionEditor(true);
            }}
            className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Questions</span>
          </button>

          <button
            onClick={fetchAdminData}
            className="p-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4 text-amber-400" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Admin Tab Navigation Bar */}
      <div className="bg-[#111112] rounded-2xl p-2 border border-white/10 shadow-lg flex flex-wrap gap-1">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-black font-extrabold shadow-md'
              : 'text-zinc-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Metrics & Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('chapters')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'chapters'
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-black font-extrabold shadow-md'
              : 'text-zinc-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Math Chapters ({chapters.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('questions')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'questions'
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-black font-extrabold shadow-md'
              : 'text-zinc-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Question Bank ({questions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('formulas')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'formulas'
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-black font-extrabold shadow-md'
              : 'text-zinc-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Formulas ({formulas.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('results')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'results'
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-black font-extrabold shadow-md'
              : 'text-zinc-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Student Scores & Results ({quizAttempts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'students'
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-black font-extrabold shadow-md'
              : 'text-zinc-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Student List ({students.length})</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW METRICS */}
      {activeTab === 'overview' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-[#161618] rounded-2xl p-4 border border-white/10 shadow-md">
              <p className="text-[10px] font-extrabold text-zinc-400 uppercase">Total Students</p>
              <p className="text-2xl font-black text-amber-400 mt-1">{stats.total_students}</p>
            </div>

            <div className="bg-[#161618] rounded-2xl p-4 border border-white/10 shadow-md">
              <p className="text-[10px] font-extrabold text-zinc-400 uppercase">Total Chapters</p>
              <p className="text-2xl font-black text-white mt-1">{stats.total_chapters}</p>
            </div>

            <div className="bg-[#161618] rounded-2xl p-4 border border-white/10 shadow-md">
              <p className="text-[10px] font-extrabold text-zinc-400 uppercase">Total Questions</p>
              <p className="text-2xl font-black text-white mt-1">{stats.total_questions}</p>
            </div>

            <div className="bg-[#161618] rounded-2xl p-4 border border-white/10 shadow-md">
              <p className="text-[10px] font-extrabold text-zinc-400 uppercase">Published Questions</p>
              <p className="text-2xl font-black text-emerald-400 mt-1">{stats.published_questions}</p>
            </div>

            <div className="bg-[#161618] rounded-2xl p-4 border border-white/10 shadow-md">
              <p className="text-[10px] font-extrabold text-zinc-400 uppercase">Total Submissions</p>
              <p className="text-2xl font-black text-amber-400 mt-1">{quizAttempts.length}</p>
            </div>

            <div className="bg-[#161618] rounded-2xl p-4 border border-white/10 shadow-md">
              <p className="text-[10px] font-extrabold text-zinc-400 uppercase">Avg. Accuracy</p>
              <p className="text-2xl font-black text-white mt-1">{stats.avg_accuracy}%</p>
            </div>
          </div>

          <div className="bg-[#161618] border border-amber-500/30 rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="relative z-10">
              <h3 className="font-bold text-white text-lg">
                Ready to add math questions or formulas?
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Add arithmetic, algebra, geometry problems and LaTeX equations directly from the admin panel.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingQuestion(null);
                setShowQuestionEditor(true);
              }}
              className="relative z-10 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-extrabold text-sm rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Questions</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: CHAPTER MANAGEMENT */}
      {activeTab === 'chapters' && (
        <div className="bg-[#161618] rounded-3xl p-6 border border-white/10 shadow-lg space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="text-lg font-bold text-white">Math Chapters (Mathematics Chapters)</h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Select a chapter and click "Add Questions" to create new quiz problems
              </p>
            </div>

            <button
              onClick={() => {
                setEditingChapter(null);
                setChapterName('');
                setChapterDesc('');
                setChapterStatus('published');
                setShowChapterModal(true);
              }}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Chapter</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {chapters.map((ch) => (
              <div
                key={ch.id}
                className="p-5 rounded-2xl border border-white/10 bg-zinc-900/60 hover:bg-zinc-900 transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-extrabold text-white text-base">{ch.name}</h4>
                    <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                      ch.status === 'published' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}>
                      {ch.status}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-400 line-clamp-2">{ch.description || 'No description provided'}</p>
                </div>

                <div className="space-y-3 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-amber-400">Total Questions: {ch.question_count || 0}</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingChapter(ch);
                          setChapterName(ch.name);
                          setChapterDesc(ch.description);
                          setChapterStatus(ch.status);
                          setShowChapterModal(true);
                        }}
                        className="p-1.5 text-zinc-400 hover:text-amber-400 hover:bg-white/5 rounded-lg cursor-pointer"
                        title="Edit Chapter"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteChapter(ch.id)}
                        className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                        title="Delete Chapter"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Add Questions Action Button for Admin */}
                  <button
                    onClick={() => handleAddQuestionForChapter(ch.id)}
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Questions</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: QUESTIONS BANK */}
      {activeTab === 'questions' && (
        <div className="bg-[#161618] rounded-3xl p-6 border border-white/10 shadow-lg space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-lg font-bold text-white">Question Bank ({questions.length} Questions)</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setEditingQuestion(null);
                  setShowQuestionEditor(true);
                }}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Question</span>
              </button>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs bg-zinc-900 border border-white/10 text-white placeholder:text-zinc-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <select
              value={filterChapterId}
              onChange={(e) => setFilterChapterId(e.target.value)}
              className="px-3 py-2 text-xs bg-zinc-900 border border-white/10 text-white rounded-xl font-bold"
            >
              <option value="" className="bg-zinc-900 text-white">All Chapters</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id} className="bg-zinc-900 text-white">{c.name}</option>
              ))}
            </select>

            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value ? Number(e.target.value) : '')}
              className="px-3 py-2 text-xs bg-zinc-900 border border-amber-500/30 text-amber-300 rounded-xl font-bold"
            >
              <option value="" className="bg-zinc-900 text-white">All Levels</option>
              {Array.from({ length: 20 }, (_, i) => i + 1).map((lvl) => (
                <option key={lvl} value={lvl} className="bg-zinc-900 text-white">Level {lvl}</option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 text-xs bg-zinc-900 border border-white/10 text-white rounded-xl font-bold"
            >
              <option value="" className="bg-zinc-900 text-white">All Status</option>
              <option value="published" className="bg-zinc-900 text-white">Published</option>
              <option value="draft" className="bg-zinc-900 text-white">Draft</option>
            </select>
          </div>

          {/* Questions Table */}
          <div className="space-y-3">
            {filteredQuestions.map((q) => (
              <div
                key={q.id}
                className="p-4 rounded-2xl border border-white/10 bg-zinc-900/60 hover:bg-zinc-900 transition-all flex flex-wrap items-start justify-between gap-4"
              >
                <div className="space-y-1 max-w-3xl">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      {q.chapter_name || 'Mathematics'}
                    </span>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-black shadow-xs">
                      Level {q.level_number || 1}
                    </span>
                    <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                      q.status === 'published' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}>
                      {q.status}
                    </span>
                  </div>

                  <div className="text-white font-bold text-sm">
                    <MathRenderer text={q.question_text} inline={true} />
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1 text-xs text-zinc-400">
                    {q.options.map((opt) => (
                      <span
                        key={opt.id}
                        className={`px-2 py-0.5 rounded-md border text-[11px] ${
                          opt.is_correct ? 'bg-emerald-500/20 border-emerald-500/40 font-bold text-emerald-300' : 'bg-white/5 border-white/10 text-zinc-300'
                        }`}
                      >
                        {opt.option_label}: <MathRenderer text={opt.option_text} inline={true} />
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingQuestion(q);
                      setShowQuestionEditor(true);
                    }}
                    className="p-2 text-zinc-400 hover:text-amber-400 hover:bg-white/5 rounded-xl cursor-pointer"
                    title="Edit Question"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl cursor-pointer"
                    title="Delete Question"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: FORMULAS MANAGEMENT */}
      {activeTab === 'formulas' && (
        <div className="bg-[#161618] rounded-3xl p-6 border border-white/10 shadow-lg space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-amber-400" />
                <span>Formulas & Equation Management</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Manage math formulas, definitions, and equations available for students
              </p>
            </div>

            <button
              onClick={() => {
                setEditingFormula(null);
                setShowFormulaEditor(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-extrabold text-xs cursor-pointer shadow-md flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Formula</span>
            </button>
          </div>

          {/* Search & Chapter Filters for Formulas */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search formulas..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-zinc-900 border border-white/10 text-white rounded-xl focus:outline-none focus:border-amber-500"
              />
            </div>

            <select
              value={filterChapterId}
              onChange={(e) => setFilterChapterId(e.target.value)}
              className="px-3 py-2 text-xs bg-zinc-900 border border-white/10 text-white rounded-xl font-bold"
            >
              <option value="" className="bg-zinc-900 text-white">All Categories / Chapters</option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id} className="bg-zinc-900 text-white">
                  {ch.name}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 text-xs bg-zinc-900 border border-white/10 text-white rounded-xl font-bold"
            >
              <option value="" className="bg-zinc-900 text-white">All Status</option>
              <option value="published" className="bg-zinc-900 text-white">Published</option>
              <option value="draft" className="bg-zinc-900 text-white">Draft</option>
            </select>
          </div>

          {/* Formulas List Table / Grid */}
          <div className="space-y-4">
            {filteredFormulas.length > 0 ? (
              filteredFormulas.map((f) => (
                <div
                  key={f.id}
                  className="p-4 rounded-2xl border border-white/10 bg-zinc-900/60 hover:bg-zinc-900 transition-all flex flex-wrap items-start justify-between gap-4"
                >
                  <div className="space-y-2 max-w-3xl flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                        <Bookmark className="w-3 h-3" />
                        <span>{f.category || f.chapter_name || 'General Math'}</span>
                      </span>
                      <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        f.status === 'published' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {f.status}
                      </span>
                    </div>

                    <h4 className="text-white font-bold text-base">{f.title}</h4>

                    <div className="bg-zinc-950 p-3 rounded-xl border border-amber-500/20 text-amber-300 font-semibold text-sm">
                      <MathRenderer text={f.formula_text} inline={false} />
                    </div>

                    {f.explanation && (
                      <p className="text-xs text-zinc-400 leading-relaxed pt-1">
                        <strong className="text-amber-400">Explanation:</strong> <MathRenderer text={f.explanation} />
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingFormula(f);
                        setShowFormulaEditor(true);
                      }}
                      className="p-2 text-zinc-400 hover:text-amber-400 hover:bg-white/5 rounded-xl cursor-pointer"
                      title="Edit Formula"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteFormula(f.id)}
                      className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl cursor-pointer"
                      title="Delete Formula"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-zinc-500 text-sm">
                No formulas found. Click the button above to add a new formula.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: STUDENT MARKS & PERFORMANCE */}
      {activeTab === 'results' && (
        <div className="bg-[#161618] rounded-3xl p-6 border border-white/10 shadow-lg space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                <span>Student Quiz Scores & Results</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                View student scores, correct count, accuracy rates, and completion times across all quizzes
              </p>
            </div>
          </div>

          {/* Search & Filters for Results */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by student name or email..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-zinc-900 border border-white/10 text-white rounded-xl focus:outline-none focus:border-amber-500"
              />
            </div>

            <select
              value={filterChapterId}
              onChange={(e) => setFilterChapterId(e.target.value)}
              className="px-3 py-2 text-xs bg-zinc-900 border border-white/10 text-white rounded-xl font-bold"
            >
              <option value="" className="bg-zinc-900 text-white">All Chapters</option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id} className="bg-zinc-900 text-white">
                  {ch.name}
                </option>
              ))}
            </select>
          </div>

          {/* Quiz Attempts Marks Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#111112] text-zinc-400 font-bold uppercase text-[10px] tracking-wider border-b border-white/10">
                <tr>
                  <th className="p-3">Student</th>
                  <th className="p-3">Chapter</th>
                  <th className="p-3 text-center">Score / Marks</th>
                  <th className="p-3 text-center">Accuracy</th>
                  <th className="p-3 text-center">Time</th>
                  <th className="p-3 text-right">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredAttempts.length > 0 ? (
                  filteredAttempts.map((att) => (
                    <tr key={att.id} className="hover:bg-white/5 text-zinc-300">
                      <td className="p-3">
                        <div className="font-bold text-white">{att.user_name}</div>
                        <div className="text-[11px] text-zinc-500">{att.user_email}</div>
                      </td>
                      <td className="p-3 font-semibold text-amber-400">{att.chapter_name}</td>
                      <td className="p-3 text-center font-extrabold text-emerald-400">
                        {att.correct_answers} / {att.total_questions}
                      </td>
                      <td className="p-3 text-center font-bold">
                        <span className={`px-2 py-0.5 rounded-md ${
                          att.accuracy >= 70 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {att.accuracy}%
                        </span>
                      </td>
                      <td className="p-3 text-center text-zinc-400 font-mono">
                        {att.time_taken}s
                      </td>
                      <td className="p-3 text-right text-zinc-500 text-xs">
                        {new Date(att.completed_at).toLocaleString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-zinc-500">
                      No quiz results found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: STUDENTS LIST */}
      {activeTab === 'students' && (
        <div className="bg-[#161618] rounded-3xl p-6 border border-white/10 shadow-lg space-y-4">
          <h3 className="text-lg font-bold text-white">Registered Students List</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#111112] text-zinc-400 font-bold uppercase text-[10px] border-b border-white/10">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Quizzes Attempted</th>
                  <th className="p-3">Registration Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {students.map((st) => {
                  const studentAttemptsCount = quizAttempts.filter(a => a.user_id === st.id).length;
                  return (
                    <tr key={st.id} className="hover:bg-white/5 text-zinc-300">
                      <td className="p-3 font-bold text-white">{st.name}</td>
                      <td className="p-3 text-zinc-400">{st.email || '—'}</td>
                      <td className="p-3 text-zinc-300 font-mono">{st.phone || 'N/A'}</td>
                      <td className="p-3 font-bold text-amber-400">{studentAttemptsCount} Quizzes</td>
                      <td className="p-3 text-zinc-500">{new Date(st.created_at).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Chapter Modal */}
      {showChapterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-[#161618] max-w-md w-full rounded-3xl p-6 shadow-2xl border border-white/10 space-y-4">
            <h3 className="text-xl font-bold text-white">
              {editingChapter ? 'অধ্যায় সম্পাদন করুন' : 'নতুন অধ্যায় যোগ করুন'}
            </h3>

            <form onSubmit={handleSaveChapter} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  অধ্যায়ের নাম (Chapter Name in Bengali & English) *
                </label>
                <input
                  type="text"
                  required
                  value={chapterName}
                  onChange={(e) => setChapterName(e.target.value)}
                  placeholder="যেমন: Percentage (শতকরা)"
                  className="w-full px-3.5 py-2.5 text-sm bg-zinc-900 border border-white/10 text-white placeholder:text-zinc-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  সংক্ষিপ্ত বিবরণ (Description)
                </label>
                <textarea
                  rows={3}
                  value={chapterDesc}
                  onChange={(e) => setChapterDesc(e.target.value)}
                  placeholder="যেমন: শতকরার বেসিক ধারণাও পরীক্ষা কেন্দ্রিক সমস্যা"
                  className="w-full p-3 text-sm bg-zinc-900 border border-white/10 text-white placeholder:text-zinc-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">স্ট্যাটাস</label>
                <select
                  value={chapterStatus}
                  onChange={(e) => setChapterStatus(e.target.value as 'published' | 'draft')}
                  className="w-full px-3.5 py-2.5 text-sm bg-zinc-900 border border-white/10 text-white rounded-xl font-bold"
                >
                  <option value="published" className="bg-zinc-900 text-white">পাবলিশড (Published)</option>
                  <option value="draft" className="bg-zinc-900 text-white">ড্রাফট (Draft)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowChapterModal(false)}
                  className="py-2.5 px-4 rounded-xl border border-white/10 font-bold text-sm text-zinc-300 hover:bg-white/5 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-extrabold text-sm shadow-md cursor-pointer"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Question Editor Modal */}
      {showQuestionEditor && (
        <QuestionEditor
          chapters={chapters}
          initialQuestion={editingQuestion}
          onSave={handleSaveQuestion}
          onClose={() => setShowQuestionEditor(false)}
        />
      )}

      {/* Formula Editor Modal */}
      {showFormulaEditor && (
        <FormulaEditor
          chapters={chapters}
          initialFormula={editingFormula}
          onSave={handleSaveFormula}
          onClose={() => setShowFormulaEditor(false)}
        />
      )}
    </div>
  );
};
