/**
 * IQ Express — Formula Editor Modal
 * Allows Admins to upload and edit formulas with live LaTeX preview and image support.
 */

import React, { useState } from 'react';
import { Formula, Chapter } from '../types';
import { api } from '../lib/api';
import { MathRenderer } from './MathRenderer';
import { X, Sparkles, Image as ImageIcon, Calculator, Save, Eye, Info, Check } from 'lucide-react';

interface FormulaEditorProps {
  chapters: Chapter[];
  initialFormula?: Formula | null;
  onSave: (formulaData: Partial<Formula>) => Promise<void>;
  onClose: () => void;
}

export const FormulaEditor: React.FC<FormulaEditorProps> = ({
  chapters,
  initialFormula,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState(initialFormula?.title || '');
  const [chapterId, setChapterId] = useState(initialFormula?.chapter_id || '');
  const [category, setCategory] = useState(initialFormula?.category || '');
  const [formulaText, setFormulaText] = useState(
    initialFormula?.formula_text || '$\\text{শতকরা\%} = \\frac{\\text{প্রাপ্ত}}{\\text{মোট}} \\times 100\\%$'
  );
  const [explanation, setExplanation] = useState(initialFormula?.explanation || '');
  const [imageUrl, setImageUrl] = useState(initialFormula?.image_url || '');
  const [status, setStatus] = useState<'published' | 'draft'>(initialFormula?.status || 'published');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [activeFocusField, setActiveFocusField] = useState<'formula' | 'explanation'>('formula');

  // LaTeX Helper Toolbar insertions
  const insertLatexSnippet = (snippet: string, targetOverride?: 'formula' | 'explanation') => {
    const target = targetOverride ?? activeFocusField;
    if (target === 'formula') {
      setFormulaText((prev) => (prev ? `${prev} $${snippet}$` : `$${snippet}$`));
    } else {
      setExplanation((prev) => (prev ? `${prev} $${snippet}$` : `$${snippet}$`));
    }
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('ছবির আকার সর্বোচ্চ 5MB হতে হবে।');
      return;
    }

    setUploadingImage(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await api.uploadImage(base64);
        setImageUrl(res.url);
        setUploadingImage(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      alert('ছবি আপলোড করা যায়নি।');
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !formulaText.trim()) {
      alert('অনুগ্রহ করে সূত্রের শিরোনাম এবং গাণিতিক প্রকাশ সমীকরণ পূরণ করুন।');
      return;
    }

    setSaving(true);
    try {
      const selectedChapter = chapters.find((c) => c.id === chapterId);
      await onSave({
        id: initialFormula?.id,
        title: title.trim(),
        chapter_id: chapterId || undefined,
        chapter_name: selectedChapter?.name || category || 'সাধারণ গণিত',
        category: category.trim() || selectedChapter?.name || 'সাধারণ গণিত',
        formula_text: formulaText.trim(),
        explanation: explanation.trim(),
        image_url: imageUrl,
        status,
      });
      onClose();
    } catch (err: any) {
      alert(err.message || 'সূত্র সংরক্ষণ করতে ব্যর্থ হয়েছে।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-3xl bg-[#161618] border border-white/15 rounded-3xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-zinc-950/80">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {initialFormula ? 'সূত্র সংশোধন করুন (Edit Formula)' : 'নতুন সূত্র আপলোড করুন (Add Formula)'}
              </h2>
              <p className="text-xs text-zinc-400">LaTeX সমীকরণ ও ব্যাখ্যা যোগ করুন</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Title & Category Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1.5 uppercase tracking-wider">
                সূত্রের শিরোনাম (Title) *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: শতকরার হারের সূত্র বা পিথাগোরাসের উপপাদ্য"
                className="w-full px-3.5 py-2.5 bg-zinc-950 text-white rounded-xl border border-white/15 text-sm focus:outline-none focus:border-amber-500/60"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1.5 uppercase tracking-wider">
                ক্যাটাগরি / ক্যাটাগরি নাম (Category)
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="যেমন: শতকরা, বীজগণিত, লাভ ও ক্ষতি"
                className="w-full px-3.5 py-2.5 bg-zinc-950 text-white rounded-xl border border-white/15 text-sm focus:outline-none focus:border-amber-500/60"
              />
            </div>
          </div>

          {/* Chapter Select & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1.5 uppercase tracking-wider">
                সংযুক্ত অধ্যায় (Link Chapter)
              </label>
              <select
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-950 text-white rounded-xl border border-white/15 text-sm focus:outline-none focus:border-amber-500/60"
              >
                <option value="">-- কোনো অধ্যায় নির্দিষ্ট নেই (সাধারণ) --</option>
                {chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1.5 uppercase tracking-wider">
                স্ট্যাটাস (Status)
              </label>
              <div className="flex items-center gap-3 pt-1">
                <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    checked={status === 'published'}
                    onChange={() => setStatus('published')}
                    className="accent-amber-500"
                  />
                  <span>প্রকাশিত (Published)</span>
                </label>
                <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    checked={status === 'draft'}
                    onChange={() => setStatus('draft')}
                    className="accent-amber-500"
                  />
                  <span>খসড়া (Draft)</span>
                </label>
              </div>
            </div>
          </div>

          {/* Formula Text & LaTeX Shortcuts */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider">
                গাণিতিক সূত্র (Formula LaTeX Text) *
              </label>
              <span className="text-[11px] text-amber-400 font-medium">
                LaTeX এর জন্য $...$ বা $$\dots$$ ব্যবহার করুন
              </span>
            </div>

            {/* LaTeX Toolbar */}
            <div className="flex flex-wrap gap-1.5 p-2 bg-zinc-950 rounded-xl border border-white/10 text-xs">
              <span className="text-zinc-500 font-bold px-1 py-0.5">টুলবার:</span>
              <button
                type="button"
                onClick={() => insertLatexSnippet('\\frac{a}{b}')}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white rounded font-mono"
              >
                \frac&#123;a&#125;&#123;b&#125;
              </button>
              <button
                type="button"
                onClick={() => insertLatexSnippet('\\sqrt{x}')}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white rounded font-mono"
              >
                \sqrt&#123;x&#125;
              </button>
              <button
                type="button"
                onClick={() => insertLatexSnippet('x^2')}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white rounded font-mono"
              >
                x^2
              </button>
              <button
                type="button"
                onClick={() => insertLatexSnippet('\\times')}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white rounded font-mono"
              >
                \times
              </button>
              <button
                type="button"
                onClick={() => insertLatexSnippet('\\pm')}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white rounded font-mono"
              >
                \pm
              </button>
              <button
                type="button"
                onClick={() => insertLatexSnippet('\\pi')}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white rounded font-mono"
              >
                \pi
              </button>
              <button
                type="button"
                onClick={() => insertLatexSnippet('100\\%')}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white rounded font-mono"
              >
                100\%
              </button>
            </div>

            <textarea
              value={formulaText}
              onFocus={() => setActiveFocusField('formula')}
              onChange={(e) => setFormulaText(e.target.value)}
              rows={3}
              placeholder="যেমন: $\text{লাভ\%} = \frac{\text{লাভ}}{\text{ক্রয়মূল্য}} \times 100\%$..."
              className="w-full p-3 bg-zinc-950 text-white font-mono text-sm rounded-xl border border-white/15 focus:outline-none focus:border-amber-500/60"
              required
            />
          </div>

          {/* Live Math Preview Box */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-amber-500/30 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Eye className="w-3.5 h-3.5" />
              <span>লাইভ স্টুডেন্ট প্রিভিউ (Math KaTeX Preview):</span>
            </div>
            <div className="p-3 bg-zinc-900 rounded-lg text-center overflow-x-auto text-amber-300 text-lg font-bold">
              {formulaText ? <MathRenderer text={formulaText} inline={false} /> : <span className="text-zinc-600 text-sm">সমীকরণ লিখলে এখানে দেখা যাবে</span>}
            </div>
          </div>

          {/* Explanation / Shortcut Trick */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider">
                ব্যাখ্যা বা শর্টকাট কৌশল (Explanation & Shortcut Trick)
              </label>
              <span className="text-[11px] text-amber-400 font-medium">LaTeX: $...$</span>
            </div>

            <div className="flex flex-wrap gap-1 p-2 bg-zinc-950 rounded-xl border border-white/10 text-xs">
              <span className="text-zinc-400 text-[11px] font-bold self-center mr-1">ব্যাখ্যায় প্রতীক:</span>
              <button type="button" onClick={() => insertLatexSnippet('\\frac{a}{b}', 'explanation')} className="px-2 py-0.5 bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 text-zinc-300 rounded font-mono">a/b</button>
              <button type="button" onClick={() => insertLatexSnippet('\\sqrt{x}', 'explanation')} className="px-2 py-0.5 bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 text-zinc-300 rounded font-mono">√x</button>
              <button type="button" onClick={() => insertLatexSnippet('x^2', 'explanation')} className="px-2 py-0.5 bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 text-zinc-300 rounded font-mono">x²</button>
              <button type="button" onClick={() => insertLatexSnippet('\\times', 'explanation')} className="px-2 py-0.5 bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 text-zinc-300 rounded font-mono">×</button>
              <button type="button" onClick={() => insertLatexSnippet('100\\%', 'explanation')} className="px-2 py-0.5 bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 text-zinc-300 rounded font-mono">100%</button>
            </div>

            <textarea
              value={explanation}
              onFocus={() => setActiveFocusField('explanation')}
              onChange={(e) => setExplanation(e.target.value)}
              rows={3}
              placeholder="যেমন: লাভ বা ক্ষতির শতকরা হার সর্বদা ক্রয়মূল্যের (CP) ওপর হিসাব করতে হয়।"
              className="w-full p-3 bg-zinc-950 text-white text-sm rounded-xl border border-white/15 focus:outline-none focus:border-amber-500/60"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1.5 uppercase tracking-wider">
              সংযুক্ত চিত্র / ডায়াগ্রাম (Diagram Image)
            </label>

            <div className="flex items-center gap-3">
              <label className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/15 text-xs font-bold cursor-pointer transition-colors flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-amber-400" />
                <span>{uploadingImage ? 'আপলোড হচ্ছে...' : 'ছবি নির্বাচন করুন (Image)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                  disabled={uploadingImage}
                />
              </label>

              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="text-xs text-rose-400 hover:underline"
                >
                  ছবি সরান
                </button>
              )}
            </div>

            {imageUrl && (
              <div className="mt-2 p-2 bg-zinc-950 rounded-xl border border-white/10 inline-block">
                <img src={imageUrl} alt="Formula Diagram" className="max-h-32 rounded-lg object-contain" />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl text-sm font-bold text-black bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 transition-opacity cursor-pointer shadow-lg flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'সংরক্ষণ করা হচ্ছে...' : 'সূত্র সংরক্ষণ করুন'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
