// src/components/AdminQuestionManager.tsx
'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Question, FFFQuestion, OptionKey, DifficultyLevel, QuestionType } from '@/types/game';
import initialFFF from '@/data/fffQuestions.json';
import {
  Database,
  Plus,
  Trash2,
  CheckCircle,
  Download,
  Upload,
  Search,
  Filter,
  Eye,
  Check,
  X,
  Play,
  Pause,
  Music,
  Smile,
  Image as ImageIcon,
  ShieldCheck,
} from 'lucide-react';

export const AdminQuestionManager: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [bankStatus, setBankStatus] = useState<'loading' | 'ready' | 'saving' | 'error'>('loading');
  const [bankError, setBankError] = useState('');
  const [activeTab, setActiveTab] = useState<'main' | 'fff'>('main');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSet, setSelectedSet] = useState<number | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const regularCount = questions.filter((q) => (q.type || 'regular') === 'regular').length;
  const visualCount = questions.filter((q) => q.type === 'visual').length;
  const audioCount = questions.filter((q) => q.type === 'audio').length;

  // New question form state
  const [isAdding, setIsAdding] = useState(false);
  const [newQ, setNewQ] = useState<Partial<Question>>({
    guest_set: 1,
    question_number: 1,
    difficulty: 'moderate',
    category: 'General Knowledge',
    type: 'regular',
    question: '',
    options: { A: '', B: '', C: '', D: '' },
    correct_option: 'A',
    explanation: '',
    source_url: '',
    verified: true,
  });

  useEffect(() => {
    let active = true;
    fetch('/api/admin/questions', { credentials: 'same-origin', cache: 'no-store' })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error || 'Unable to load saved questions.');
        if (active) {
          setQuestions(result.questions as Question[]);
          setBankStatus('ready');
        }
      })
      .catch((error) => {
        if (!active) return;
        setBankError(error instanceof Error ? error.message : 'Unable to load saved questions.');
        setBankStatus('error');
      });
    return () => { active = false; };
  }, []);

  const persistQuestions = async (nextQuestions: Question[]) => {
    setBankStatus('saving');
    setBankError('');
    try {
      const response = await fetch('/api/admin/questions', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'upsert_batch', questions: nextQuestions }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Unable to save questions.');
      setQuestions((current) => {
        const merged = new Map(current.map((question) => [question.id, question]));
        nextQuestions.forEach((question) => merged.set(question.id, question));
        return [...merged.values()].sort((a, b) => a.guest_set - b.guest_set || a.question_number - b.question_number || a.id.localeCompare(b.id));
      });
      setBankStatus('ready');
      return true;
    } catch (error) {
      setBankError(error instanceof Error ? error.message : 'Unable to save questions.');
      setBankStatus('error');
      return false;
    }
  };

  const togglePlayAudio = (q: Question) => {
    if (!q.audio_file) return;
    if (playingAudioId === q.id) {
      if (audioRef.current) audioRef.current.pause();
      setPlayingAudioId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = encodeURI(q.audio_file);
        audioRef.current.play().then(() => setPlayingAudioId(q.id)).catch(() => {});
      }
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const matchSearch =
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchSet = selectedSet === 'all' || q.guest_set === selectedSet;
    const matchDiff = selectedDifficulty === 'all' || q.difficulty === selectedDifficulty;
    const qType = q.type || 'regular';
    const matchType = selectedType === 'all' || qType === selectedType;
    return matchSearch && matchSet && matchDiff && matchType;
  });

  const handleDelete = async (id: string) => {
    if (confirm(`Are you sure you want to delete question ${id}?`)) {
      setBankStatus('saving');
      const response = await fetch('/api/admin/questions', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', id }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setBankError(result.error || 'Unable to remove question.');
        setBankStatus('error');
        return;
      }
      setQuestions((current) => current.filter((question) => question.id !== id));
      setBankStatus('ready');
    }
  };

  const handleToggleVerify = async (id: string) => {
    const updated = questions.map((q) => (q.id === id ? { ...q, verified: !q.verified } : q));
    const changed = updated.find((q) => q.id === id);
    if (changed && await persistQuestions([changed])) setQuestions(updated);
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(questions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'kbc_questions_export.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            void persistQuestions(parsed).then((saved) => {
              if (saved) alert(`Saved ${parsed.length} questions to the shared question bank.`);
            });
          }
        } catch {
          alert('Invalid JSON file format.');
        }
      };
    }
  };

  const handleSaveNewQuestion = async () => {
    if (!newQ.question?.trim() || !newQ.options || !(['A', 'B', 'C', 'D'] as OptionKey[]).every((key) => newQ.options?.[key]?.trim())) {
      alert('Please fill out the question text and all four options.');
      return;
    }

    const questionToAdd: Question = {
      id: `Q_CUSTOM_${Date.now()}`,
      guest_set: Number(newQ.guest_set) || 1,
      question_number: Number(newQ.question_number) || 1,
      difficulty: (newQ.difficulty as DifficultyLevel) || 'moderate',
      category: newQ.category || 'General Knowledge',
      question: newQ.question!,
      options: {
        A: newQ.options.A,
        B: newQ.options.B,
        C: newQ.options.C || '',
        D: newQ.options.D || '',
      },
      correct_option: (newQ.correct_option as OptionKey) || 'A',
      explanation: newQ.explanation || '',
      source_url: newQ.source_url || '',
      verified: true,
    };

    if (await persistQuestions([questionToAdd])) setIsAdding(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md text-white">
      <div className="w-full max-w-6xl max-h-[90vh] flex flex-col bg-gradient-to-b from-[#091130] to-[#040618] border-2 border-amber-500 rounded-3xl p-5 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-amber-500/40">
          <div className="flex items-center gap-2">
            <Database className="w-6 h-6 text-amber-400" />
            <div>
              <h2 className="text-lg font-bold text-amber-300">
                QUESTION BANK ADMINISTRATION CONSOLE
              </h2>
              <p className="text-xs text-gray-400">
                Hot Seat: {questions.length} total · {regularCount} regular · {visualCount} image · {audioCount} Indian song audio
                <span className="ml-2">| FFF: {initialFFF.length} sequences</span>
                <span className={`ml-2 ${bankStatus === 'error' ? 'text-red-300' : bankStatus === 'saving' ? 'text-amber-300' : 'text-emerald-300'}`}>
                  {bankStatus === 'loading' ? 'Loading shared bank…' : bankStatus === 'saving' ? 'Saving to shared bank…' : bankStatus === 'error' ? 'Save failed' : 'Saved in shared bank'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportJSON}
              className="flex items-center gap-1 bg-blue-900/60 hover:bg-blue-800 border border-blue-400 text-blue-200 px-3 py-1.5 rounded-lg text-xs font-bold"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON
            </button>
            <label className="flex items-center gap-1 bg-indigo-900/60 hover:bg-indigo-800 border border-indigo-400 text-indigo-200 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Import JSON
              <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
            </label>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {bankError && <p role="alert" className="mb-2 rounded-lg border border-red-500/50 bg-red-950/70 px-3 py-2 text-xs text-red-200">{bankError}</p>}

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 my-3 text-xs">
          <div className="flex items-center gap-2 flex-1 max-w-sm">
            <Search className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keyword, topic, or category..."
              className="w-full bg-[#050a21] border border-white/20 rounded-lg px-3 py-1.5 text-gray-200 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center gap-3">
            {/* Filter by Set */}
            <div className="flex items-center gap-1">
              <span className="text-gray-400">Set:</span>
              <select
                value={selectedSet}
                onChange={(e) => setSelectedSet(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="bg-[#050a21] border border-white/20 rounded-lg px-2 py-1 text-gray-200"
              >
                <option value="all">All Sets (1–20)</option>
                {Array.from({ length: 20 }, (_, i) => i + 1).map((s) => (
                  <option key={s} value={s}>
                    Set {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter by Difficulty */}
            <div className="flex items-center gap-1">
              <span className="text-gray-400">Difficulty:</span>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="bg-[#050a21] border border-white/20 rounded-lg px-2 py-1 text-gray-200"
              >
                <option value="all">All Levels</option>
                <option value="very_easy">Very Easy (Q1)</option>
                <option value="easy">Easy (Q2)</option>
                <option value="moderate">Moderate (Q3)</option>
                <option value="medium">Medium (Q4)</option>
                <option value="difficult">Difficult (Q5)</option>
                <option value="very_difficult">Very Difficult (Q6)</option>
                <option value="expert">Expert (Q7)</option>
              </select>
            </div>

            {/* Filter by Question Type */}
            <div className="flex items-center gap-1">
              <span className="text-gray-400">Type:</span>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="bg-[#050a21] border border-cyan-400/30 rounded-lg px-2 py-1 text-cyan-200 font-semibold"
              >
                <option value="all">All Types ({questions.length})</option>
                <option value="regular">Regular GK ({questions.filter((q) => (q.type || 'regular') === 'regular').length})</option>
                <option value="visual">Visual Indian Culture ({questions.filter((q) => q.type === 'visual').length})</option>
                <option value="audio">Audio Identification ({questions.filter((q) => q.type === 'audio').length})</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-1 bg-gradient-to-r from-amber-500 to-yellow-500 text-black px-3 py-1.5 rounded-lg font-bold shadow hover:scale-105 transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add Question
            </button>
          </div>
        </div>

        {/* Add Question Modal Form */}
        {isAdding && (
          <div className="bg-blue-950/80 border border-amber-500/50 p-4 rounded-xl mb-3 space-y-3 text-xs">
            <h4 className="font-bold text-amber-300 uppercase">Create New Verified Question</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <div>
                <label className="text-gray-400 block mb-1">Guest Set (1–20):</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={newQ.guest_set}
                  onChange={(e) => setNewQ({ ...newQ, guest_set: Number(e.target.value) })}
                  className="w-full bg-black/60 border border-white/20 p-1.5 rounded text-white"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Question # (1–7):</label>
                <input
                  type="number"
                  min="1"
                  max="7"
                  value={newQ.question_number}
                  onChange={(e) => setNewQ({ ...newQ, question_number: Number(e.target.value) })}
                  className="w-full bg-black/60 border border-white/20 p-1.5 rounded text-white"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Difficulty:</label>
                <select
                  value={newQ.difficulty}
                  onChange={(e) => setNewQ({ ...newQ, difficulty: e.target.value as DifficultyLevel })}
                  className="w-full bg-black/60 border border-white/20 p-1.5 rounded text-white"
                >
                  <option value="very_easy">Very Easy</option>
                  <option value="easy">Easy</option>
                  <option value="moderate">Moderate</option>
                  <option value="medium">Medium</option>
                  <option value="difficult">Difficult</option>
                  <option value="very_difficult">Very Difficult</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Category:</label>
                <input
                  type="text"
                  value={newQ.category}
                  onChange={(e) => setNewQ({ ...newQ, category: e.target.value })}
                  className="w-full bg-black/60 border border-white/20 p-1.5 rounded text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-gray-400 block mb-1">Question Text:</label>
              <input
                type="text"
                value={newQ.question}
                onChange={(e) => setNewQ({ ...newQ, question: e.target.value })}
                placeholder="Enter full question..."
                className="w-full bg-black/60 border border-white/20 p-2 rounded text-white"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {(['A', 'B', 'C', 'D'] as OptionKey[]).map((opt) => (
                <div key={opt}>
                  <label className="text-amber-300 block mb-1 font-bold">Option {opt}:</label>
                  <input
                    type="text"
                    value={newQ.options?.[opt] || ''}
                    onChange={(e) =>
                      setNewQ({
                        ...newQ,
                        options: { ...newQ.options, [opt]: e.target.value } as Record<OptionKey, string>,
                      })
                    }
                    className="w-full bg-black/60 border border-white/20 p-1.5 rounded text-white"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Correct Option:</span>
                {(['A', 'B', 'C', 'D'] as OptionKey[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setNewQ({ ...newQ, correct_option: opt })}
                    className={`w-7 h-7 rounded font-bold ${
                      newQ.correct_option === opt
                        ? 'bg-emerald-500 text-black'
                        : 'bg-gray-800 text-gray-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveNewQuestion}
                  className="px-4 py-1 bg-emerald-600 hover:bg-emerald-500 rounded text-white font-bold"
                >
                  Save Question
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Hidden Audio Player for Previewing Clips */}
        <audio ref={audioRef} onEnded={() => setPlayingAudioId(null)} />

        {/* Question Cards Table */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {bankStatus === 'loading' ? <p className="py-10 text-center text-amber-200">Loading questions from the shared bank…</p> : filteredQuestions.map((q) => (
            <div
              key={q.id}
              className={`border hover:border-amber-500/40 rounded-xl p-3 text-xs transition ${
                q.type === 'audio'
                  ? 'bg-[#080d26] border-indigo-500/30'
                  : q.type === 'visual'
                  ? 'bg-[#051024] border-cyan-500/30'
                  : 'bg-[#050b24] border-white/10'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
                    Set {q.guest_set} • Q{q.question_number}
                  </span>

                  {/* Question Type Pill */}
                  {q.type === 'audio' ? (
                    <span className="flex items-center gap-1 bg-indigo-950 text-indigo-300 border border-indigo-400 px-2 py-0.5 rounded-full font-bold text-[10px]">
                      <Music className="w-3 h-3 text-indigo-400" />
                      AUDIO: {q.audio_category === 'funny_audio' ? 'Funny Audio' : 'Indian Music'}
                    </span>
                  ) : q.type === 'visual' ? (
                    <span className="flex items-center gap-1 bg-cyan-950 text-cyan-300 border border-cyan-400 px-2 py-0.5 rounded-full font-bold text-[10px]">
                      <ImageIcon className="w-3 h-3 text-cyan-400" />
                      VISUAL: Indian Culture
                    </span>
                  ) : (
                    <span className="bg-slate-900 text-slate-300 border border-slate-700 px-2 py-0.5 rounded-full text-[10px]">
                      REGULAR GK
                    </span>
                  )}

                  <span className="text-cyan-300 font-semibold">{q.category}</span>
                  <span className="text-gray-400 uppercase text-[10px]">({q.difficulty})</span>
                  {q.verified && (
                    <span className="flex items-center gap-1 text-emerald-400 font-bold text-[10px]">
                      <CheckCircle className="w-3 h-3 text-emerald-400" /> Verified
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {/* Play Audio Button for Audio Questions */}
                  {q.type === 'audio' && q.audio_file && (
                    <button
                      type="button"
                      onClick={() => togglePlayAudio(q)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold shadow transition ${
                        playingAudioId === q.id
                          ? 'bg-amber-500 text-black shadow-[0_0_10px_rgba(245,158,11,0.6)]'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      {playingAudioId === q.id ? (
                        <>
                          <Pause className="w-3 h-3" /> Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 fill-current" /> Play Preview
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleToggleVerify(q.id)}
                    className="p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-emerald-400"
                    title="Toggle Verified Status"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(q.id)}
                    className="p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-red-400"
                    title="Delete Question"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Question Text */}
              <p className="font-semibold text-gray-100 text-sm mb-2">{q.question}</p>

              {/* Visual Thumbnail Preview */}
              {q.type === 'visual' && q.image_file && (
                <div className="flex items-center gap-3 bg-black/40 p-2 rounded-lg border border-cyan-500/20 mb-2">
                  <img
                    src={q.image_file}
                    alt={q.image_caption || 'Indian culture visual'}
                    className="w-20 h-14 object-cover rounded border border-white/10 shrink-0"
                  />
                  <div>
                    <span className="text-[11px] text-amber-300 font-medium block">
                      {q.image_caption || 'Indian Heritage Visual'}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {q.source_info || 'Wikimedia Commons'}
                    </span>
                  </div>
                </div>
              )}

              {/* Audio Description & Source info */}
              {q.type === 'audio' && (
                <div className="bg-black/40 p-2 rounded-lg border border-indigo-500/20 mb-2 font-mono text-[11px] text-indigo-200">
                  <span className="text-amber-400 font-bold mr-1">Sound:</span>
                  <span>{q.audio_description}</span>
                  {q.source_info && (
                    <span className="block text-[10px] text-gray-400 mt-0.5">
                      Attribution: {q.source_info}
                    </span>
                  )}
                </div>
              )}

              {/* Options Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] mb-2">
                {(['A', 'B', 'C', 'D'] as OptionKey[]).map((opt) => (
                  <div
                    key={opt}
                    className={`p-1.5 rounded border ${
                      q.correct_option === opt
                        ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300 font-bold'
                        : 'bg-black/30 border-white/5 text-gray-300'
                    }`}
                  >
                    <span className="text-amber-400 font-bold mr-1">{opt}:</span>
                    <span>{q.options[opt]}</span>
                  </div>
                ))}
              </div>

              {/* Explanation */}
              {q.explanation && (
                <p className="text-[11px] text-gray-400 italic">
                  💡 {q.explanation}
                </p>
              )}
            </div>
          ))}

          {filteredQuestions.length === 0 && (
            <div className="text-center py-12 text-gray-400 italic">
              No questions found matching your filter criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
