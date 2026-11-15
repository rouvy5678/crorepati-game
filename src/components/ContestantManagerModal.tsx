// src/components/ContestantManagerModal.tsx
'use client';

import React, { useState, useMemo } from 'react';
import { Contestant, GamePhase } from '@/types/game';
import { syncEngine } from '@/utils/syncEngine';
import { INITIAL_CONTESTANTS } from '@/data/initialContestants';
import {
  Users,
  Search,
  Edit2,
  Check,
  X,
  RotateCcw,
  Upload,
  Download,
  FileText,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Trash2,
} from 'lucide-react';

interface ContestantManagerModalProps {
  contestants: Contestant[];
  currentPhase: GamePhase;
  onClose: () => void;
}

export const ContestantManagerModal: React.FC<ContestantManagerModalProps> = ({
  contestants,
  currentPhase,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'individual' | 'bulk'>('individual');
  const [searchQuery, setSearchQuery] = useState('');
  const [editedNames, setEditedNames] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    contestants.forEach((c) => {
      map[c.id] = c.name;
    });
    return map;
  });

  // Bulk text state (20 lines)
  const [bulkText, setBulkText] = useState<string>(() => {
    return contestants.map((c) => c.name).join('\n');
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const defaultNamesMap = useMemo(() => {
    const map = new Map<string, string>();
    INITIAL_CONTESTANTS.forEach((c) => map.set(c.id, c.name));
    return map;
  }, []);

  // Filtered list for search
  const filteredContestants = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return contestants;
    return contestants.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        `group ${c.group}`.toLowerCase().includes(q) ||
        `set ${c.assigned_set}`.toLowerCase().includes(q)
    );
  }, [contestants, searchQuery]);

  // Validation function
  const validateName = (name: string): string | null => {
    const trimmed = name.trim();
    if (!trimmed) return 'Name cannot be empty.';
    if (trimmed.length < 2) return 'Name must be at least 2 characters.';
    if (trimmed.length > 50) return 'Name cannot exceed 50 characters.';
    // Support Unicode characters (Indian languages, accents, apostrophes, spaces, hyphens)
    const validPattern = /^[\p{L}\p{M}\s.'-]+$/u;
    if (!validPattern.test(trimmed)) {
      return 'Contains invalid characters.';
    }
    return null;
  };

  // Handle single name change
  const handleNameChange = (id: string, newName: string) => {
    setEditedNames((prev) => ({ ...prev, [id]: newName }));
    const err = validateName(newName);
    setValidationErrors((prev) => {
      const next = { ...prev };
      if (err) next[id] = err;
      else delete next[id];
      return next;
    });
  };

  // Reset single contestant to default
  const handleResetSingle = (id: string) => {
    const def = defaultNamesMap.get(id) || '';
    if (def) {
      handleNameChange(id, def);
      syncEngine.hostUpdateContestantName(id, def);
      setSuccessMessage(`Reset ${id} to "${def}"`);
      setTimeout(() => setSuccessMessage(null), 2500);
    }
  };

  // Save single contestant
  const handleSaveSingle = (id: string) => {
    const nameToSave = (editedNames[id] || '').trim();
    const err = validateName(nameToSave);
    if (err) {
      setValidationErrors((prev) => ({ ...prev, [id]: err }));
      return;
    }

    const isGameplayActive = currentPhase !== 'LOBBY' && currentPhase !== 'FINAL_RESULTS';
    if (isGameplayActive) {
      const confirmed = window.confirm(
        `Are you sure you want to update this contestant's name to "${nameToSave}" during active gameplay? This will not interrupt the timer or reset scores.`
      );
      if (!confirmed) return;
    }

    const ok = syncEngine.hostUpdateContestantName(id, nameToSave);
    if (ok) {
      setEditingId(null);
      setSuccessMessage(`Updated ${id} to "${nameToSave}"`);
      setTimeout(() => setSuccessMessage(null), 2500);
    }
  };

  // Save all individual changes
  const handleSaveAll = () => {
    const errors: Record<string, string> = {};
    const updates: Record<string, string> = {};

    contestants.forEach((c) => {
      const candidate = (editedNames[c.id] || '').trim();
      const err = validateName(candidate);
      if (err) {
        errors[c.id] = err;
      } else {
        updates[c.id] = candidate;
      }
    });

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    const isGameplayActive = currentPhase !== 'LOBBY' && currentPhase !== 'FINAL_RESULTS';
    if (isGameplayActive) {
      const confirmed = window.confirm(
        'Are you sure you want to save all contestant names during active gameplay? Scores, groups, and question assignments will be preserved.'
      );
      if (!confirmed) return;
    }

    syncEngine.hostBulkUpdateContestantNames(updates);
    setSuccessMessage('All 20 contestant names successfully updated and synchronized!');
    setTimeout(() => {
      setSuccessMessage(null);
      onClose();
    }, 1500);
  };

  // Bulk text lines preview
  const parsedBulkLines = useMemo(() => {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
    return lines;
  }, [bulkText]);

  // Handle Bulk Save
  const handleSaveBulk = () => {
    setBulkError(null);
    if (parsedBulkLines.length !== 20) {
      setBulkError(`Bulk list must contain exactly 20 names (one per line). Currently: ${parsedBulkLines.length}`);
      return;
    }

    const updates: Record<string, string> = {};
    for (let i = 0; i < 20; i++) {
      const contestantId = `GUEST-${String(i + 1).padStart(2, '0')}`;
      const name = parsedBulkLines[i];
      const err = validateName(name);
      if (err) {
        setBulkError(`Line ${i + 1} (${contestantId}): ${err}`);
        return;
      }
      updates[contestantId] = name;
    }

    const isGameplayActive = currentPhase !== 'LOBBY' && currentPhase !== 'FINAL_RESULTS';
    if (isGameplayActive) {
      const confirmed = window.confirm(
        'Are you sure you want to bulk-update all 20 contestant names during active gameplay?'
      );
      if (!confirmed) return;
    }

    syncEngine.hostBulkUpdateContestantNames(updates);
    setSuccessMessage('All 20 names bulk-updated and broadcast to all connected devices!');
    setTimeout(() => {
      setSuccessMessage(null);
      onClose();
    }, 1500);
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Guest ID', 'Contestant Name', 'Group', 'Assigned Set', 'Status', 'Access Code'];
    const rows = contestants.map((c) => [
      c.id,
      `"${c.name.replace(/"/g, '""')}"`,
      c.group,
      c.assigned_set,
      c.status,
      c.access_code,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `crorepati_20_contestants_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Import CSV
  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBulkError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
        if (lines.length === 0) {
          setBulkError('Uploaded CSV file is empty.');
          return;
        }

        // Detect if first line is header
        const startIndex = lines[0].toLowerCase().includes('guest') || lines[0].toLowerCase().includes('name') ? 1 : 0;
        const dataLines = lines.slice(startIndex);

        const extractedNames: string[] = [];
        for (const line of dataLines) {
          // Parse CSV line taking quotes into account
          const match = line.match(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g);
          if (match && match.length >= 2) {
            // Usually column 1 is ID or Name, column 2 is Name
            const rawCol1 = match[0].replace(/^,/, '').trim().replace(/^"|"$/g, '');
            const rawCol2 = match[1].replace(/^,/, '').trim().replace(/^"|"$/g, '');

            // If col1 starts with GUEST, col2 is name, else col1 is name
            const candidateName = rawCol1.startsWith('GUEST-') ? rawCol2 : rawCol1;
            if (candidateName) extractedNames.push(candidateName);
          } else {
            // Single column fallback
            const name = line.replace(/^"|"$/g, '').trim();
            if (name) extractedNames.push(name);
          }
        }

        if (extractedNames.length >= 20) {
          const first20 = extractedNames.slice(0, 20);
          setBulkText(first20.join('\n'));
          setActiveTab('bulk');
          setSuccessMessage(`Loaded 20 contestant names from CSV! Click "Save All 20 Names" below.`);
        } else {
          setBulkError(`CSV provided ${extractedNames.length} names, but exactly 20 names are required.`);
        }
      } catch (err) {
        setBulkError('Failed to parse CSV file. Please ensure comma-separated values.');
      }
    };
    reader.readAsText(file);
  };

  // Reset all to default names
  const handleResetAllToDefault = () => {
    const confirmed = window.confirm(
      'Reset all 20 contestants to their original default names? Scores and group progress will not be affected.'
    );
    if (!confirmed) return;

    syncEngine.hostResetDefaultContestantNames();
    const map: Record<string, string> = {};
    INITIAL_CONTESTANTS.forEach((c) => (map[c.id] = c.name));
    setEditedNames(map);
    setBulkText(INITIAL_CONTESTANTS.map((c) => c.name).join('\n'));
    setSuccessMessage('Reset all contestants to default names.');
    setTimeout(() => setSuccessMessage(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 select-none">
      <div className="bg-[#050b24] border-2 border-amber-400/80 rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-[0_0_50px_rgba(245,158,11,0.3)] overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-3 border-b border-amber-500/30 bg-[#071133] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400 flex items-center justify-center">
              <Users className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-extrabold uppercase tracking-wider text-amber-300">
                Host Contestant Management Studio
              </h2>
              <p className="text-[10px] text-cyan-300 font-mono">
                Permanent IDs (GUEST-01 to GUEST-20) Preserved • Live Real-time Sync
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg bg-black/40 hover:bg-red-950 text-gray-400 hover:text-red-300 border border-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Success / Alert Banner */}
        {successMessage && (
          <div className="bg-emerald-950/90 border-b border-emerald-400 px-4 py-1.5 text-xs text-emerald-200 font-bold flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {successMessage}
            </span>
            <button type="button" onClick={() => setSuccessMessage(null)} className="text-emerald-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Tab Controls & Actions Bar */}
        <div className="px-5 py-2.5 border-b border-white/10 bg-[#030617] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('individual')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'individual'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Individual View (20)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('bulk')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'bulk'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Bulk Editor &amp; CSV</span>
            </button>
          </div>

          {/* Quick Actions (CSV Import / Export & Reset) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-2.5 py-1 rounded-lg bg-blue-950 hover:bg-blue-900 border border-blue-400/50 text-blue-200 text-xs font-semibold flex items-center gap-1 transition"
              title="Download CSV manifest with all 20 contestants"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <label className="px-2.5 py-1 rounded-lg bg-indigo-950 hover:bg-indigo-900 border border-indigo-400/50 text-indigo-200 text-xs font-semibold flex items-center gap-1 cursor-pointer transition">
              <Upload className="w-3.5 h-3.5" />
              <span>Import CSV</span>
              <input type="file" accept=".csv" onChange={handleCSVUpload} className="hidden" />
            </label>

            <button
              type="button"
              onClick={handleResetAllToDefault}
              className="px-2.5 py-1 rounded-lg bg-red-950 hover:bg-red-900 border border-red-500/50 text-red-200 text-xs font-semibold flex items-center gap-1 transition"
              title="Reset all names to default"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>

        {/* ================= TAB 1: INDIVIDUAL VIEW ================= */}
        {activeTab === 'individual' && (
          <div className="flex-1 flex flex-col min-h-0 p-4 overflow-hidden">
            {/* Search Bar */}
            <div className="mb-3 relative shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search contestants by name, ID (GUEST-01..20), or group..."
                className="w-full bg-[#030617] border border-amber-500/40 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Table View */}
            <div className="flex-1 overflow-y-auto border border-white/10 rounded-xl bg-[#020514]">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-[#081238] border-b border-amber-500/30 text-amber-300 font-mono text-[10px] uppercase tracking-wider sticky top-0 z-10">
                  <tr>
                    <th className="py-2.5 px-3">Guest ID</th>
                    <th className="py-2.5 px-3">Contestant Name</th>
                    <th className="py-2.5 px-3">Tournament Group</th>
                    <th className="py-2.5 px-3">Question Set</th>
                    <th className="py-2.5 px-3">Game Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredContestants.map((c) => {
                    const isEditing = editingId === c.id;
                    const currentVal = editedNames[c.id] ?? c.name;
                    const err = validationErrors[c.id];

                    return (
                      <tr key={c.id} className="hover:bg-[#071133]/60 transition">
                        <td className="py-2 px-3 font-mono font-bold text-amber-400">
                          {c.id}
                        </td>

                        <td className="py-2 px-3">
                          {isEditing ? (
                            <div className="space-y-1">
                              <input
                                type="text"
                                autoFocus
                                value={currentVal}
                                onChange={(e) => handleNameChange(c.id, e.target.value)}
                                className={`bg-[#030617] border rounded px-2 py-1 text-xs text-white w-full max-w-xs focus:outline-none ${
                                  err ? 'border-red-500 ring-1 ring-red-500' : 'border-amber-400'
                                }`}
                              />
                              {err && (
                                <span className="text-[10px] text-red-400 block font-mono">
                                  {err}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="font-semibold text-white">
                              {c.name}
                            </span>
                          )}
                        </td>

                        <td className="py-2 px-3 font-mono text-[11px] text-cyan-300">
                          Group {c.group} ({c.group === 4 ? 'Guests 19-20' : `Guests ${String((c.group - 1) * 6 + 1).padStart(2, '0')}-${String(c.group * 6).padStart(2, '0')}`})
                        </td>

                        <td className="py-2 px-3 font-mono text-[11px] text-slate-400">
                          Set {c.assigned_set} (7 Questions)
                        </td>

                        <td className="py-2 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                            c.status === 'ON_HOT_SEAT'
                              ? 'bg-amber-400 text-slate-950 font-black'
                              : c.status === 'COMPLETED'
                              ? 'bg-emerald-950 border border-emerald-400 text-emerald-300 font-bold'
                              : 'bg-slate-800 text-slate-300'
                          }`}>
                            {c.status.replace(/_/g, ' ')}
                          </span>
                        </td>

                        <td className="py-2 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleSaveSingle(c.id)}
                                  className="p-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                                  title="Save this name"
                                >
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(null);
                                    setEditedNames((prev) => ({ ...prev, [c.id]: c.name }));
                                  }}
                                  className="p-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-200"
                                  title="Cancel edit"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setEditingId(c.id)}
                                  className="px-2 py-1 rounded bg-blue-950 hover:bg-blue-900 border border-blue-400/40 text-blue-300 text-[10px] font-semibold flex items-center gap-1 transition"
                                >
                                  <Edit2 className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleResetSingle(c.id)}
                                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-amber-300"
                                  title="Reset to default name"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Individual View Footer */}
            <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between shrink-0">
              <span className="text-xs text-slate-400">
                Editing names does not affect access codes, scores, or question assignments.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSaveAll}
                  className="px-5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow"
                >
                  Save All Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: BULK VIEW & CSV ================= */}
        {activeTab === 'bulk' && (
          <div className="flex-1 flex flex-col min-h-0 p-4 overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-0">
              {/* Left Column: Textarea for 20 Names */}
              <div className="flex flex-col min-h-0 bg-[#030617] border border-white/10 rounded-xl p-3">
                <div className="flex items-center justify-between mb-1.5 shrink-0">
                  <label className="text-xs font-bold text-amber-300 uppercase tracking-wide">
                    Paste / Edit All 20 Contestant Names (1 per line):
                  </label>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    parsedBulkLines.length === 20 ? 'bg-emerald-950 text-emerald-300 border border-emerald-400' : 'bg-red-950 text-red-300 border border-red-400'
                  }`}>
                    {parsedBulkLines.length} / 20 Names
                  </span>
                </div>

                <textarea
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  rows={20}
                  className="flex-1 w-full bg-[#020512] border border-amber-500/30 rounded-lg p-2.5 font-mono text-xs text-white focus:outline-none focus:border-amber-400 leading-relaxed resize-none"
                  placeholder="Paste exactly 20 names here, one per line..."
                />

                {bulkError && (
                  <div className="mt-2 text-xs text-red-400 flex items-center gap-1.5 font-mono bg-red-950/60 p-2 rounded border border-red-500/50 shrink-0">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{bulkError}</span>
                  </div>
                )}
              </div>

              {/* Right Column: Live Mapping Preview */}
              <div className="flex flex-col min-h-0 bg-[#030617] border border-white/10 rounded-xl p-3">
                <div className="flex items-center justify-between mb-1.5 shrink-0">
                  <span className="text-xs font-bold text-cyan-300 uppercase tracking-wide">
                    Live Assignment Preview:
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Groups 1 to 4 Sequential Distribution
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-1 pr-1 border border-white/5 rounded-lg p-2 bg-[#020512]">
                  {Array.from({ length: 20 }).map((_, idx) => {
                    const guestId = `GUEST-${String(idx + 1).padStart(2, '0')}`;
                    const groupNum = idx < 6 ? 1 : idx < 12 ? 2 : idx < 18 ? 3 : 4;
                    const parsedName = parsedBulkLines[idx] || '—';
                    const isMissing = !parsedBulkLines[idx];

                    return (
                      <div
                        key={guestId}
                        className={`flex items-center justify-between p-1.5 rounded text-xs font-mono border ${
                          isMissing
                            ? 'bg-red-950/20 border-red-500/30 text-red-300'
                            : 'bg-black/40 border-white/5 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="text-amber-400 font-bold">{guestId}</span>
                          <span className="text-[10px] text-cyan-300">G{groupNum}</span>
                          <span className="text-white font-semibold truncate">{parsedName}</span>
                        </div>
                        {isMissing ? (
                          <span className="text-[10px] text-red-400 font-bold">MISSING</span>
                        ) : (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bulk View Footer */}
            <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between shrink-0">
              <span className="text-xs text-slate-400 font-mono">
                Format: Group 1 (1–6), Group 2 (7–12), Group 3 (13–18), Group 4 (19–20)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveBulk}
                  className="px-6 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black shadow"
                >
                  Save All 20 Names
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
