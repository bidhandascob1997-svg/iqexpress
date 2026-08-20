/**
 * Google Sheets Hub Modal
 * Connects with Google Sheets API to export quiz results, export/import questions and formulas.
 */

import React, { useState, useEffect } from 'react';
import { 
  X, 
  FileSpreadsheet, 
  ExternalLink, 
  Download, 
  Upload, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Layers, 
  Database,
  FileText,
  LogOut,
  Sparkles
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { 
  signInWithGoogleSheets, 
  signOutGoogleSheets, 
  getGoogleAccessToken, 
  createNewQuizSpreadsheet,
  exportAttemptsToGoogleSheet,
  exportQuestionsToGoogleSheet,
  exportFormulasToGoogleSheet,
  importQuestionsFromGoogleSheet,
  subscribeGoogleAuth
} from '../lib/googleSheets';
import { Chapter, Question, Formula, QuizAttempt, User } from '../types';
import { api } from '../lib/api';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  chapters: Chapter[];
  questions?: Question[];
  formulas?: Formula[];
  attempts?: QuizAttempt[];
  onRefreshData?: () => void;
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  chapters,
  questions = [],
  formulas = [],
  attempts = [],
  onRefreshData,
}) => {
  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Active connected spreadsheet
  const [spreadsheetId, setSpreadsheetId] = useState<string>(() => {
    return localStorage.getItem('iq_express_sheet_id') || '';
  });
  const [spreadsheetUrl, setSpreadsheetUrl] = useState<string>(() => {
    return localStorage.getItem('iq_express_sheet_url') || '';
  });

  // Import state
  const [importTargetChapter, setImportTargetChapter] = useState<string>(chapters[0]?.id || '');
  const [importTargetLevel, setImportTargetLevel] = useState<number>(1);
  const [importRange, setImportRange] = useState<string>('Question Bank!A2:K100');

  useEffect(() => {
    const unsubscribe = subscribeGoogleAuth((user, token) => {
      setGoogleUser(user);
      setAccessToken(token);
    });
    return () => unsubscribe();
  }, []);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setError(null);
    setSuccessMessage(null);
    setLoading(true);
    try {
      const res = await signInWithGoogleSheets();
      setGoogleUser(res.user);
      setAccessToken(res.accessToken);
      setSuccessMessage(`Google একাউন্ট সফলভাবে কানেক্ট করা হয়েছে (${res.user.email})`);
    } catch (err: any) {
      setError(err?.message || 'Google Sheets কানেক্ট করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await signOutGoogleSheets();
      setGoogleUser(null);
      setAccessToken(null);
      setSuccessMessage('Google Sheets সংযোগ বিচ্ছিন্ন করা হয়েছে');
    } catch (err: any) {
      setError(err?.message || 'Sign out failed');
    }
  };

  const handleCreateNewSheet = async () => {
    if (!accessToken) {
      setError('প্রথমে Sign in with Google বাটনে ক্লিক করে একাউন্ট যুক্ত করুন');
      return;
    }
    setError(null);
    setSuccessMessage(null);
    setActionLoading('create_sheet');
    try {
      const result = await createNewQuizSpreadsheet(`IQ Express Math - ${new Date().toLocaleDateString('bn-BD')}`);
      setSpreadsheetId(result.spreadsheetId);
      setSpreadsheetUrl(result.spreadsheetUrl);
      localStorage.setItem('iq_express_sheet_id', result.spreadsheetId);
      localStorage.setItem('iq_express_sheet_url', result.spreadsheetUrl);
      setSuccessMessage('নতুন Google Spreadsheet তৈরি করা হয়েছে এবং অটো-লিংক হয়েছে!');
    } catch (err: any) {
      setError(err?.message || 'Spreadsheet তৈরি করতে সমস্যা হয়েছে');
    } finally {
      setActionLoading(null);
    }
  };

  const handleExportAttempts = async () => {
    if (!spreadsheetId) {
      setError('অনুগ্রহ করে একটি Spreadsheet তৈরি করুন বা Spreadsheet ID দিন');
      return;
    }
    setError(null);
    setActionLoading('export_attempts');
    try {
      // Fetch latest attempts if needed
      const res = await exportAttemptsToGoogleSheet(spreadsheetId, attempts);
      setSuccessMessage(`${res.count} টি কুইজের ফলাফল সফলভাবে Google Sheet এ রপ্তানি করা হয়েছে!`);
    } catch (err: any) {
      setError(err?.message || 'রপ্তানি করতে ব্যর্থ হয়েছে');
    } finally {
      setActionLoading(null);
    }
  };

  const handleExportQuestions = async () => {
    if (!spreadsheetId) {
      setError('অনুগ্রহ করে একটি Spreadsheet ID দিন');
      return;
    }
    setError(null);
    setActionLoading('export_questions');
    try {
      // Fetch all questions from admin API
      let allQuestions = questions;
      if (allQuestions.length === 0) {
        allQuestions = await api.getQuestions();
      }
      const res = await exportQuestionsToGoogleSheet(spreadsheetId, allQuestions, chapters);
      setSuccessMessage(`${res.count} টি গণিত প্রশ্ন সফলভাবে Google Sheet এ ব্যাকআপ/রপ্তানি করা হয়েছে!`);
    } catch (err: any) {
      setError(err?.message || 'প্রশ্ন রপ্তানি করতে সমস্যা হয়েছে');
    } finally {
      setActionLoading(null);
    }
  };

  const handleExportFormulas = async () => {
    if (!spreadsheetId) {
      setError('অনুগ্রহ করে একটি Spreadsheet ID দিন');
      return;
    }
    setError(null);
    setActionLoading('export_formulas');
    try {
      let allFormulas = formulas;
      if (allFormulas.length === 0) {
        allFormulas = await api.getFormulas();
      }
      const res = await exportFormulasToGoogleSheet(spreadsheetId, allFormulas);
      setSuccessMessage(`${res.count} টি গণিত সূত্র Google Sheet এ রপ্তানি সম্পন্ন হয়েছে!`);
    } catch (err: any) {
      setError(err?.message || 'সূত্র রপ্তানি করতে ব্যর্থ হয়েছে');
    } finally {
      setActionLoading(null);
    }
  };

  const handleImportQuestions = async () => {
    if (!spreadsheetId) {
      setError('অনুগ্রহ করে একটি Spreadsheet ID দিন');
      return;
    }
    setError(null);
    setActionLoading('import_questions');
    try {
      const imported = await importQuestionsFromGoogleSheet(spreadsheetId, importRange);
      if (imported.length === 0) {
        throw new Error('কোন প্রশ্ন পাওয়া যায়নি। সীমার মধ্যে ডেটা আছে কিনা নিশ্চিত করুন (A2:K100)');
      }

      // Save questions to system
      let savedCount = 0;
      for (const q of imported) {
        await api.saveQuestion({
          chapter_id: importTargetChapter || chapters[0]?.id || 'algebra',
          level_number: importTargetLevel,
          question_text: q.question_text || '',
          difficulty: q.difficulty || 'easy',
          explanation: q.explanation || '',
          status: 'published',
          options: q.options || [
            { id: '1', question_id: '', option_label: 'A', option_text: 'অপশন A', is_correct: true },
            { id: '2', question_id: '', option_label: 'B', option_text: 'অপশন B', is_correct: false },
          ],
        });
        savedCount++;
      }

      setSuccessMessage(`সফলভাবে ${savedCount} টি প্রশ্ন Google Sheet থেকে Level ${importTargetLevel} এ ইমপোর্ট করা হয়েছে!`);
      if (onRefreshData) onRefreshData();
    } catch (err: any) {
      setError(err?.message || 'Google Sheet থেকে প্রশ্ন ইমপোর্ট করতে সমস্যা হয়েছে');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div id="google-sheets-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div 
        id="google-sheets-modal-card" 
        className="relative w-full max-w-2xl bg-[#141416] border border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
      >
        {/* Close Button */}
        <button
          id="btn-close-google-sheets-modal"
          onClick={onClose}
          className="absolute top-5 right-5 w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-inner">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-white">Google Sheets Integration</h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-black uppercase">
                Live Cloud Sync
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
              Google Sheet এর সাথে কুইজের ফলাফল, প্রশ্নব্যাংক ও সূত্র সিঙ্ক করুন
            </p>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-5 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-5 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400 mt-0.5" />
            <span className="font-medium">{successMessage}</span>
          </div>
        )}

        {/* 1. Google OAuth Connection Section */}
        <div className="bg-[#1c1c20] border border-white/10 rounded-2xl p-5 mb-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-zinc-400">Step 1: Google Account Authorization</span>
              <p className="text-sm text-white font-semibold mt-1">
                {googleUser ? `কানেক্টেড: ${googleUser.displayName || googleUser.email}` : 'Google একাউন্ট কানেক্ট করুন'}
              </p>
            </div>

            {googleUser && accessToken ? (
              <button
                id="btn-google-sheets-signout"
                onClick={handleGoogleSignOut}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-bold transition-all border border-white/10"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Disconnect</span>
              </button>
            ) : (
              <button
                id="btn-google-sheets-signin"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="gsi-material-button flex items-center gap-3 px-4 py-2.5 bg-white hover:bg-zinc-100 text-zinc-900 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 disabled:opacity-50"
              >
                <div className="w-5 h-5 flex items-center justify-center">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  </svg>
                </div>
                <span>{loading ? 'কানেক্ট হচ্ছে...' : 'Sign in with Google'}</span>
              </button>
            )}
          </div>
        </div>

        {/* 2. Target Spreadsheet Control */}
        <div className="bg-[#1c1c20] border border-white/10 rounded-2xl p-5 mb-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black uppercase tracking-wider text-zinc-400">Step 2: Target Google Spreadsheet</span>
            <button
              id="btn-create-quiz-sheet"
              onClick={handleCreateNewSheet}
              disabled={!accessToken || actionLoading === 'create_sheet'}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 rounded-xl text-xs font-bold transition-all disabled:opacity-40"
            >
              {actionLoading === 'create_sheet' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              <span>Create New Sheet</span>
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-zinc-400 mb-1">
                Spreadsheet ID or URL
              </label>
              <div className="flex gap-2">
                <input
                  id="input-spreadsheet-id"
                  type="text"
                  value={spreadsheetId}
                  onChange={(e) => {
                    const val = e.target.value;
                    // Extract ID if URL pasted
                    const match = val.match(/\/d\/([a-zA-Z0-9-_]+)/);
                    const cleanId = match ? match[1] : val;
                    setSpreadsheetId(cleanId);
                    localStorage.setItem('iq_express_sheet_id', cleanId);
                    if (match) {
                      setSpreadsheetUrl(val);
                      localStorage.setItem('iq_express_sheet_url', val);
                    }
                  }}
                  placeholder="যেমন: 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white font-mono placeholder:text-zinc-600 focus:outline-hidden focus:border-emerald-500"
                />
                {spreadsheetId && (
                  <a
                    id="link-open-google-sheet"
                    href={spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center px-3.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-bold border border-white/10 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Export Operations */}
        <div className="bg-[#1c1c20] border border-white/10 rounded-2xl p-5 mb-5">
          <span className="text-xs font-black uppercase tracking-wider text-zinc-400 block mb-3">
            Step 3: Export Data to Google Sheet
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Export Quiz Results */}
            <button
              id="btn-export-quiz-results"
              onClick={handleExportAttempts}
              disabled={!accessToken || !spreadsheetId || actionLoading === 'export_attempts'}
              className="flex flex-col items-center justify-center p-3.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 border border-white/10 hover:border-emerald-500/40 text-center transition-all disabled:opacity-40"
            >
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center mb-2">
                {actionLoading === 'export_attempts' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              </div>
              <span className="text-xs font-bold text-white">Quiz Results</span>
              <span className="text-[10px] text-zinc-400 mt-0.5">রপ্তানি করুন</span>
            </button>

            {/* Export Question Bank */}
            <button
              id="btn-export-question-bank"
              onClick={handleExportQuestions}
              disabled={!accessToken || !spreadsheetId || actionLoading === 'export_questions'}
              className="flex flex-col items-center justify-center p-3.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 border border-white/10 hover:border-emerald-500/40 text-center transition-all disabled:opacity-40"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
                {actionLoading === 'export_questions' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
              </div>
              <span className="text-xs font-bold text-white">Question Bank</span>
              <span className="text-[10px] text-zinc-400 mt-0.5">সব লেভেল ও প্রশ্ন</span>
            </button>

            {/* Export Math Formulas */}
            <button
              id="btn-export-formulas"
              onClick={handleExportFormulas}
              disabled={!accessToken || !spreadsheetId || actionLoading === 'export_formulas'}
              className="flex flex-col items-center justify-center p-3.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 border border-white/10 hover:border-emerald-500/40 text-center transition-all disabled:opacity-40"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center mb-2">
                {actionLoading === 'export_formulas' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              </div>
              <span className="text-xs font-bold text-white">Math Formulas</span>
              <span className="text-[10px] text-zinc-400 mt-0.5">সূত্র সিঙ্ক</span>
            </button>
          </div>
        </div>

        {/* 4. Import Questions from Google Sheet */}
        <div className="bg-[#1c1c20] border border-white/10 rounded-2xl p-5">
          <span className="text-xs font-black uppercase tracking-wider text-zinc-400 block mb-3">
            Step 4: Import Questions from Google Sheet
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 mb-1">Target Chapter</label>
              <select
                id="select-import-chapter"
                value={importTargetChapter}
                onChange={(e) => setImportTargetChapter(e.target.value)}
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              >
                {chapters.map((ch) => (
                  <option key={ch.id} value={ch.id} className="bg-zinc-900 text-white">
                    {ch.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 mb-1">Target Level</label>
              <select
                id="select-import-level"
                value={importTargetLevel}
                onChange={(e) => setImportTargetLevel(Number(e.target.value))}
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-amber-300 font-bold"
              >
                {Array.from({ length: 20 }, (_, i) => i + 1).map((lvl) => (
                  <option key={lvl} value={lvl} className="bg-zinc-900 text-white">
                    Level {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            id="btn-import-questions-now"
            onClick={handleImportQuestions}
            disabled={!accessToken || !spreadsheetId || actionLoading === 'import_questions'}
            className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-black rounded-xl text-xs sm:text-sm transition-all shadow-md active:scale-98 disabled:opacity-40"
          >
            {actionLoading === 'import_questions' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>Import Questions into Level {importTargetLevel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
