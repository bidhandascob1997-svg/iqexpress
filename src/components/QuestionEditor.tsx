/**
 * IQ Express — Admin Question Editor Component
 * Supports Bengali text, LaTeX equation snippets, live rendering preview, option image uploads, and draft/publish status.
 */

import React, { useState } from 'react';
import { Chapter, Question, Option, DifficultyLevel } from '../types';
import { MathRenderer } from './MathRenderer';
import { uploadImageToCloudStorage } from '../lib/firebase';
import { X, Check, Eye, Upload, Sparkles, Image as ImageIcon, HelpCircle, Save, Send, Loader2 } from 'lucide-react';

interface QuestionEditorProps {
  chapters: Chapter[];
  initialQuestion?: Question | null;
  onSave: (questionData: Partial<Question>) => Promise<void>;
  onClose: () => void;
}

export const QuestionEditor: React.FC<QuestionEditorProps> = ({
  chapters,
  initialQuestion,
  onSave,
  onClose,
}) => {
  const [chapterId, setChapterId] = useState(initialQuestion?.chapter_id || (chapters[0]?.id || ''));
  const [levelNumber, setLevelNumber] = useState<number>(initialQuestion?.level_number || 1);
  const [questionText, setQuestionText] = useState(initialQuestion?.question_text || '');
  const [questionImage, setQuestionImage] = useState(initialQuestion?.question_image || '');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(initialQuestion?.difficulty || 'easy');
  const [explanation, setExplanation] = useState(initialQuestion?.explanation || '');
  const [status, setStatus] = useState<'published' | 'draft'>(initialQuestion?.status || 'published');

  // Option states (A, B, C, D)
  const defaultOpts = initialQuestion?.options || [
    { id: '', question_id: '', option_label: 'A', option_text: '', option_image: '', is_correct: true },
    { id: '', question_id: '', option_label: 'B', option_text: '', option_image: '', is_correct: false },
    { id: '', question_id: '', option_label: 'C', option_text: '', option_image: '', is_correct: false },
    { id: '', question_id: '', option_label: 'D', option_text: '', option_image: '', is_correct: false },
  ];

  const [options, setOptions] = useState<Option[]>(defaultOpts);
  const [correctLabel, setCorrectLabel] = useState<'A' | 'B' | 'C' | 'D'>(
    initialQuestion?.options?.find((o) => o.is_correct)?.option_label || 'A'
  );

  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Track active focus for LaTeX snippet insertion
  const [activeFocusField, setActiveFocusField] = useState<'question' | 'explanation' | number>('question');

  // Quick Insert LaTeX snippet into active or targeted input
  const insertLatexSnippet = (snippet: string, targetOverride?: 'question' | 'explanation' | number) => {
    const target = targetOverride ?? activeFocusField;
    if (target === 'question') {
      setQuestionText((prev) => (prev ? `${prev} $${snippet}$` : `$${snippet}$`));
    } else if (target === 'explanation') {
      setExplanation((prev) => (prev ? `${prev} $${snippet}$` : `$${snippet}$`));
    } else if (typeof target === 'number') {
      const updated = [...options];
      updated[target].option_text = updated[target].option_text
        ? `${updated[target].option_text} $${snippet}$`
        : `$${snippet}$`;
      setOptions(updated);
    }
  };

  // Image Upload Handler (reads file to Cloud Storage / Base64)
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>, target: 'question' | number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('ইমেজ ফাইলের আকার সর্বোচ্চ 5MB হতে হবে');
      return;
    }

    setUploadingImage(true);
    const reader = new FileReader();
    reader.onload = async (uploadEvent) => {
      const base64 = uploadEvent.target?.result as string;
      try {
        const cloudUrl = await uploadImageToCloudStorage(base64, 'question_diagrams');
        if (target === 'question') {
          setQuestionImage(cloudUrl);
        } else {
          const updated = [...options];
          updated[target].option_image = cloudUrl;
          setOptions(updated);
        }
      } catch (err) {
        // Fallback to base64 if cloud upload network encounters issue
        if (target === 'question') {
          setQuestionImage(base64);
        } else {
          const updated = [...options];
          updated[target].option_image = base64;
          setOptions(updated);
        }
      } finally {
        setUploadingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleOptionTextChange = (index: number, val: string) => {
    const updated = [...options];
    updated[index].option_text = val;
    setOptions(updated);
  };

  const handleSubmit = async (targetStatus: 'published' | 'draft') => {
    setError('');
    if (!chapterId) {
      setError('অনুগ্রহ করে একটি অধ্যায় নির্বাচন করুন');
      return;
    }
    if (!questionText.trim()) {
      setError('প্রশ্ন এর বিবরণ লিখুন');
      return;
    }

    const finalOptions = options.map((opt) => ({
      ...opt,
      is_correct: opt.option_label === correctLabel,
    }));

    setSaving(true);
    try {
      await onSave({
        id: initialQuestion?.id,
        chapter_id: chapterId,
        level_number: Number(levelNumber) || 1,
        question_text: questionText,
        question_image: questionImage,
        difficulty,
        explanation,
        status: targetStatus,
        options: finalOptions,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'প্রশ্ন সংরক্ষণ ব্যর্থ হয়েছে');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#161618] max-w-4xl w-full rounded-3xl shadow-2xl border border-white/10 overflow-hidden my-auto max-h-[90vh] flex flex-col text-white">
        {/* Modal Header */}
        <div className="p-5 bg-[#111112] border-b border-white/10 text-white flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
              {initialQuestion ? 'প্রশ্ন এডিট করুন' : 'নতুন প্রশ্ন তৈরি করুন'}
            </span>
            <h2 className="text-xl font-extrabold text-white">প্রশ্ন ও উত্তর ম্যানেজমেন্ট (Question Editor)</h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Editor / Preview Switcher */}
            <div className="flex bg-white/5 p-1 rounded-xl text-xs font-bold border border-white/10">
              <button
                onClick={() => setActiveTab('editor')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'editor' ? 'bg-amber-500 text-black font-extrabold shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                সম্পাদনা (Edit)
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                  activeTab === 'preview' ? 'bg-amber-500 text-black font-extrabold shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>লাইভ প্রিভিউ (Preview)</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body Scrollable */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold rounded-xl">
              {error}
            </div>
          )}

          {activeTab === 'editor' ? (
            <>
              {/* Row 1: Chapter, Level & Difficulty */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    অধ্যায় নির্বাচন করুন (Chapter) *
                  </label>
                  <select
                    value={chapterId}
                    onChange={(e) => setChapterId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-zinc-900 border border-white/10 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                  >
                    {chapters.map((ch) => (
                      <option key={ch.id} value={ch.id} className="bg-zinc-900 text-white">
                        {ch.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-amber-400 mb-1">
                    লেভেল নম্বর (Level Number) *
                  </label>
                  <select
                    value={levelNumber}
                    onChange={(e) => setLevelNumber(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm bg-zinc-900 border border-amber-500/30 text-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                  >
                    {Array.from({ length: 20 }, (_, i) => i + 1).map((lvl) => (
                      <option key={lvl} value={lvl} className="bg-zinc-900 text-white">
                        Level {lvl} {lvl <= 3 ? '(সহজ - Basic)' : lvl <= 7 ? '(মাঝারি - Intermediate)' : '(কঠিন - Advanced)'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    কঠিনতার মাত্রা (Difficulty)
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                    className="w-full px-3.5 py-2.5 text-sm bg-zinc-900 border border-white/10 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                  >
                    <option value="easy" className="bg-zinc-900 text-white">সহজ (Easy)</option>
                    <option value="medium" className="bg-zinc-900 text-white">মাঝারি (Medium)</option>
                    <option value="hard" className="bg-zinc-900 text-white">কঠিন (Hard)</option>
                  </select>
                </div>
              </div>

              {/* LaTeX Snippet Shortcut Bar */}
              <div className="bg-zinc-900/80 p-3 rounded-2xl border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold text-amber-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>LaTeX গণিত সিম্বল শর্টকাট:</span>
                  </p>
                  <span className="text-[10px] text-zinc-400">
                    লক্ষ্য: <strong className="text-amber-400">{activeFocusField === 'question' ? 'প্রশ্ন' : activeFocusField === 'explanation' ? 'ব্যাখ্যা (Explanation)' : `অপশন ${options[activeFocusField as number]?.option_label}`}</strong>
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs font-mono">
                  <button type="button" onClick={() => insertLatexSnippet('\\frac{a}{b}')} className="px-2 py-1 bg-white/5 border border-white/10 text-zinc-200 rounded hover:bg-amber-500/20 hover:text-amber-400 cursor-pointer">a/b (ভগ্নাংশ)</button>
                  <button type="button" onClick={() => insertLatexSnippet('x^2')} className="px-2 py-1 bg-white/5 border border-white/10 text-zinc-200 rounded hover:bg-amber-500/20 hover:text-amber-400 cursor-pointer">x² (ঘাত)</button>
                  <button type="button" onClick={() => insertLatexSnippet('\\sqrt{x}')} className="px-2 py-1 bg-white/5 border border-white/10 text-zinc-200 rounded hover:bg-amber-500/20 hover:text-amber-400 cursor-pointer">√x (বর্গমূল)</button>
                  <button type="button" onClick={() => insertLatexSnippet('\\pm')} className="px-2 py-1 bg-white/5 border border-white/10 text-zinc-200 rounded hover:bg-amber-500/20 hover:text-amber-400 cursor-pointer">±</button>
                  <button type="button" onClick={() => insertLatexSnippet('\\times')} className="px-2 py-1 bg-white/5 border border-white/10 text-zinc-200 rounded hover:bg-amber-500/20 hover:text-amber-400 cursor-pointer">×</button>
                  <button type="button" onClick={() => insertLatexSnippet('\\le')} className="px-2 py-1 bg-white/5 border border-white/10 text-zinc-200 rounded hover:bg-amber-500/20 hover:text-amber-400 cursor-pointer">≤</button>
                  <button type="button" onClick={() => insertLatexSnippet('\\ge')} className="px-2 py-1 bg-white/5 border border-white/10 text-zinc-200 rounded hover:bg-amber-500/20 hover:text-amber-400 cursor-pointer">≥</button>
                  <button type="button" onClick={() => insertLatexSnippet('\\pi')} className="px-2 py-1 bg-white/5 border border-white/10 text-zinc-200 rounded hover:bg-amber-500/20 hover:text-amber-400 cursor-pointer">π</button>
                  <button type="button" onClick={() => insertLatexSnippet('\\theta')} className="px-2 py-1 bg-white/5 border border-white/10 text-zinc-200 rounded hover:bg-amber-500/20 hover:text-amber-400 cursor-pointer">θ</button>
                </div>
              </div>

              {/* Question Text */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  প্রশ্নের বিবরণ (Bengali Text & LaTeX Math Formula) *
                </label>
                <textarea
                  rows={3}
                  value={questionText}
                  onFocus={() => setActiveFocusField('question')}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="যেমন: যদি একটি সংখ্যার 25% = 40 হয়, তবে $\frac{x}{2}$-এর মান কত?"
                  className="w-full p-3 text-sm bg-zinc-900 border border-white/10 text-white placeholder:text-zinc-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                />
              </div>

              {/* Question Image Upload */}
              <div className="bg-zinc-900 p-3.5 rounded-2xl border border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <ImageIcon className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-white">প্রশ্নের ছবি (Question Image - Optional)</p>
                    <p className="text-[10px] text-zinc-400">জ্যামিতি বা গ্রাফের জন্য ছবি আপলোড করুন (JPG, PNG, WebP)</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {questionImage && (
                    <button
                      type="button"
                      onClick={() => setQuestionImage('')}
                      className="text-xs text-rose-400 font-bold hover:underline cursor-pointer"
                    >
                      মুছে ফেলুন
                    </button>
                  )}
                  <label className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-extrabold text-xs rounded-xl cursor-pointer flex items-center gap-1 shadow-md">
                    <Upload className="w-3.5 h-3.5" />
                    <span>আপলোড</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageFile(e, 'question')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Multiple Choice Options (A, B, C, D) */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    অপশনসমূহ (A, B, C, D) এবং সঠিক উত্তর চিহ্নিতকরণ:
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {options.map((opt, idx) => {
                    const label = opt.option_label;
                    const isCorrect = correctLabel === label;

                    return (
                      <div
                        key={label}
                        className={`p-3.5 rounded-2xl border transition-all space-y-2 ${
                          isCorrect ? 'bg-amber-500/10 border-amber-500/50 ring-1 ring-amber-500/50' : 'bg-zinc-900 border-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-xs text-amber-400">
                            অপশন {label}
                          </span>

                          <label className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-300 cursor-pointer">
                            <input
                              type="radio"
                              name="correctAnswer"
                              checked={isCorrect}
                              onChange={() => setCorrectLabel(label)}
                              className="w-4 h-4 text-amber-500 focus:ring-amber-500 cursor-pointer"
                            />
                            <span className={isCorrect ? 'text-emerald-400 font-extrabold' : ''}>
                              {isCorrect ? '✓ সঠিক উত্তর' : 'সঠিক চিহ্নিত করুন'}
                            </span>
                          </label>
                        </div>

                        <input
                          type="text"
                          value={opt.option_text}
                          onFocus={() => setActiveFocusField(idx)}
                          onChange={(e) => handleOptionTextChange(idx, e.target.value)}
                          placeholder={`অপশন ${label} এর টেক্সট বা সূত্র`}
                          className="w-full px-3 py-2 text-sm bg-zinc-800/80 border border-white/10 text-white placeholder:text-zinc-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />

                        {/* Option Image upload */}
                        <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/10">
                          <span className="text-zinc-400">অপশনের ছবি (ঐচ্ছিক):</span>
                          <label className="text-amber-400 font-bold hover:underline cursor-pointer flex items-center gap-1">
                            <Upload className="w-3 h-3" />
                            <span>{opt.option_image ? 'ছবি পরিবর্তন' : 'ছবি যোগ'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleImageFile(e, idx)}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Explanation / Solution */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-zinc-300">
                    ধাপে ধাপে সমাধান / ব্যাখ্যা (Explanation with LaTeX)
                  </label>
                  <span className="text-[11px] text-amber-400 font-medium">
                    LaTeX এর জন্য $...$ ব্যবহার করুন
                  </span>
                </div>

                {/* Quick LaTeX bar for Explanation */}
                <div className="flex flex-wrap gap-1 p-2 bg-zinc-950/80 rounded-xl border border-white/10 text-xs">
                  <span className="text-zinc-400 text-[11px] font-bold self-center mr-1">ব্যাখ্যায় সিম্বল যোগ:</span>
                  <button type="button" onClick={() => insertLatexSnippet('\\frac{a}{b}', 'explanation')} className="px-2 py-0.5 bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 text-zinc-300 rounded font-mono">a/b</button>
                  <button type="button" onClick={() => insertLatexSnippet('\\sqrt{x}', 'explanation')} className="px-2 py-0.5 bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 text-zinc-300 rounded font-mono">√x</button>
                  <button type="button" onClick={() => insertLatexSnippet('x^2', 'explanation')} className="px-2 py-0.5 bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 text-zinc-300 rounded font-mono">x²</button>
                  <button type="button" onClick={() => insertLatexSnippet('\\times', 'explanation')} className="px-2 py-0.5 bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 text-zinc-300 rounded font-mono">×</button>
                  <button type="button" onClick={() => insertLatexSnippet('\\implies', 'explanation')} className="px-2 py-0.5 bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 text-zinc-300 rounded font-mono">⟹</button>
                  <button type="button" onClick={() => insertLatexSnippet('100\\%', 'explanation')} className="px-2 py-0.5 bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 text-zinc-300 rounded font-mono">100%</button>
                </div>

                <textarea
                  rows={3}
                  value={explanation}
                  onFocus={() => setActiveFocusField('explanation')}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="যেমন: ধরি সংখ্যাটি $x$। শর্তানুসারে, $x \times 25\% = 40 \implies x = 160$।"
                  className="w-full p-3 text-sm bg-zinc-900 border border-white/10 text-white placeholder:text-zinc-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                />
              </div>
            </>
          ) : (
            /* Live Student Preview Mode */
            <div className="p-6 bg-zinc-900 rounded-2xl border border-white/10 space-y-6">
              <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>এটি হলো শিক্ষার্থীরা পরীক্ষায় যেভাবে দেখতে পাবে তার হুবহু লাইভ প্রিভিউ:</span>
              </div>

              <div className="bg-[#161618] p-6 rounded-2xl border border-white/10 shadow-sm space-y-4">
                <div className="text-white text-lg font-bold">
                  <MathRenderer text={questionText || 'প্রশ্নের বিবরণ এখানে দেখা যাবে...'} inline={false} />
                </div>

                {questionImage && (
                  <img src={questionImage} alt="Preview" className="max-h-56 rounded-xl mx-auto border border-white/10" />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {options.map((opt) => (
                    <div
                      key={opt.option_label}
                      className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                        opt.option_label === correctLabel
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-white font-bold'
                          : 'bg-zinc-900 border-white/10 text-zinc-300'
                      }`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-amber-500 text-black font-extrabold text-xs flex items-center justify-center shrink-0">
                        {opt.option_label}
                      </span>
                      <div className="text-white text-sm font-semibold pt-0.5">
                        <MathRenderer text={opt.option_text || 'অপশন ফাঁকা'} inline={true} />
                      </div>
                    </div>
                  ))}
                </div>

                {explanation && (
                  <div className="mt-4 p-4 bg-zinc-900 border border-white/10 rounded-xl text-xs space-y-1">
                    <p className="font-bold text-amber-400">সমাধান ব্যাখ্যা:</p>
                    <MathRenderer text={explanation} inline={false} />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 bg-[#111112] border-t border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-zinc-400">পাবলিশ স্ট্যাটাস:</span>
            <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold uppercase ${
              status === 'published' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
            }`}>
              {status === 'published' ? 'পাবলিশড (Published)' : 'ড্রাফট (Draft)'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit('draft')}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>ড্রাফট সেভ করুন</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit('published')}
              className="px-5 py-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>পাবলিশ করুন (Publish)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
