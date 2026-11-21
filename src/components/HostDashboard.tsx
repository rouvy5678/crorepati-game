// src/components/HostDashboard.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { GameState, Contestant, Question, FFFQuestion, FFFSubmission, OptionKey } from '@/types/game';
import { syncEngine } from '@/utils/syncEngine';
import fffQuestionBank from '@/data/fffQuestions.json';
import { BroadcastStage } from './BroadcastStage';
import { HostSoundboard } from './HostSoundboard';
import { PrizeLadder } from './PrizeLadder';
import { PhoneFriendModal } from './PhoneFriendModal';
import { AdminQuestionManager } from './AdminQuestionManager';
import { ContestantManagerModal } from './ContestantManagerModal';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Users,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
  RotateCcw,
  Play,
  Pause,
  Award,
  Radio,
  Clock,
  Sparkles,
  Split,
  Phone,
  Lock,
  Trophy,
  Flame,
  Lightbulb,
  Check,
  Database,
  Music,
  Smile,
  Image as ImageIcon,
  LogOut,
} from 'lucide-react';

interface HostDashboardProps {
  onLogout: () => void;
}

export const HostDashboard: React.FC<HostDashboardProps> = ({ onLogout }) => {
  const [gameState, setGameState] = useState<GameState>(syncEngine.getState());
  const [contestants, setContestants] = useState<Contestant[]>(syncEngine.getContestants());
  const [fffSubmissions, setFffSubmissions] = useState<FFFSubmission[]>([]);
  const [fffSubmissionsUnavailable, setFffSubmissionsUnavailable] = useState(false);
  const [showAdmin, setShowAdmin] = useState<boolean>(false);
  const [showContestantManager, setShowContestantManager] = useState<boolean>(false);
  const [hostAudioPlaying, setHostAudioPlaying] = useState<boolean>(false);
  const [nextContestantId, setNextContestantId] = useState('');
  const [realtimeStatus, setRealtimeStatus] = useState(syncEngine.getRealtimeStatus());
  const hostAudioRef = React.useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const unsub = syncEngine.subscribe((state, conts) => {
      setGameState({ ...state });
      setContestants([...conts]);
    });
    return unsub;
  }, []);

  useEffect(() => syncEngine.subscribeRealtimeStatus(setRealtimeStatus), []);

  // Read the host-only, server-authoritative submission endpoint directly.
  // This keeps the audit list current even if Supabase Broadcast authorization
  // or the local realtime event stream is temporarily unavailable.
  useEffect(() => {
    const isFFFResultPhase = ['FFF_ACTIVE', 'FFF_LOCKED', 'FFF_LEADERBOARD'].includes(gameState.phase);
    if (!isFFFResultPhase) {
      setFffSubmissions([]);
      setFffSubmissionsUnavailable(false);
      return;
    }

    setFffSubmissions([]);
    setFffSubmissionsUnavailable(false);
    let cancelled = false;
    let requestInFlight = false;
    const loadSubmissions = async () => {
      if (requestInFlight) return;
      requestInFlight = true;
      try {
        const response = await fetch('/api/fff/submissions', {
          credentials: 'same-origin',
          cache: 'no-store',
        });
        const result = await response.json();
        if (cancelled) return;
        if (!response.ok || !result?.success ||
            result.group_number !== gameState.current_group ||
            result.fff_index !== gameState.current_fff_index ||
            !Array.isArray(result.submissions)) {
          setFffSubmissionsUnavailable(true);
          return;
        }
        setFffSubmissions(result.submissions as FFFSubmission[]);
        setFffSubmissionsUnavailable(false);
      } catch {
        if (!cancelled) setFffSubmissionsUnavailable(true);
      } finally {
        requestInFlight = false;
      }
    };

    void loadSubmissions();
    const interval = window.setInterval(() => void loadSubmissions(), 750);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [gameState.phase, gameState.current_group, gameState.current_fff_index]);

  const activeContestant = contestants.find((c) => c.id === gameState.active_contestant_id) || null;
  const currentQuestion = syncEngine.getCurrentQuestion();
  const currentFFFQuestion = syncEngine.getCurrentFFFQuestion();

  // Group division
  const groupContestants = contestants.filter((c) => c.group === gameState.current_group);
  const completedInGroup = groupContestants.filter((c) => c.status === 'COMPLETED');

  const handleNextQuestion = () => {
    syncEngine.hostNextQuestion();
  };

  const handleRevealAnswer = () => {
    syncEngine.hostRevealAnswer();
  };

  const isGuestAnswerCorrect =
    currentQuestion && gameState.selected_option === currentQuestion.correct_option;

  return (
    <div className="min-h-screen max-h-screen bg-[#020514] text-white flex flex-col font-sans overflow-hidden">
      {/* ================= 1. TOP BAR ================= */}
      <header className="bg-[#070e28] border-b border-amber-500/40 px-3 md:px-4 py-2 flex flex-wrap items-center justify-between shadow-md gap-2 shrink-0 z-30">
        {/* Show Identity with Official Supplied Logo */}
        <div className="flex items-center gap-2.5">
          <div className="relative w-8 h-8 md:w-9 md:h-9 rounded-full bg-gradient-to-b from-amber-400 to-amber-700 p-0.5 shadow overflow-hidden shrink-0">
            <div className="w-full h-full bg-[#03071e] rounded-full flex items-center justify-center p-0.5">
              <Image
                src="/assets/brand/crorepati-logo-transparent.png"
                alt="Crorepati Logo"
                width={36}
                height={36}
                priority
                className="object-contain w-full h-full"
              />
            </div>
          </div>
          <div>
            <h1 className="font-extrabold text-xs md:text-sm tracking-wider text-amber-300">
              CROREPATI — PRODUCTION CONTROL
            </h1>
            <p className="text-[10px] text-cyan-300 font-mono tracking-wider flex items-center gap-1.5">
              <Radio className={`w-3 h-3 ${realtimeStatus === 'CONNECTED' ? 'text-emerald-400' : 'text-amber-400'}`} />
              {realtimeStatus === 'CONNECTED' ? 'REALTIME LIVE' : realtimeStatus === 'CONNECTING' ? 'CONNECTING REALTIME' : 'REALTIME ERROR'}
              {' • ROOM PIN: '}<span className="tabular-nums font-bold text-amber-400">{gameState.room_pin}</span>
            </p>
          </div>
        </div>

        {/* Current Group & Phase Badges */}
        <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs">
          <div className="flex items-center gap-1.5 bg-[#060c29] border border-cyan-500/40 px-2.5 py-1 rounded-lg text-cyan-200 font-medium shadow-sm">
            <Users className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-bold">GROUP {gameState.current_group} OF 4</span>
            <span className="text-[10px] text-slate-400 font-mono tabular-nums">
              ({completedInGroup.length}/{groupContestants.length} Done)
            </span>
          </div>

          <div className="bg-[#060c29] border border-amber-500/50 px-2.5 py-1 rounded-lg font-bold text-amber-300 uppercase tracking-wider text-[10px]">
            PHASE: {gameState.phase.replace(/_/g, ' ')}
          </div>

          <button
            type="button"
            onClick={() => setShowContestantManager(true)}
            className="flex items-center gap-1 bg-amber-950/80 hover:bg-amber-800 border border-amber-400/60 text-amber-200 px-2.5 py-1 rounded-lg font-medium transition text-[10px]"
            title="Edit Contestant Names and Roster"
          >
            <Users className="w-3 h-3 text-amber-300" /> Edit Contestants
          </button>

          <button
            type="button"
            onClick={() => setShowAdmin(true)}
            className="flex items-center gap-1 bg-indigo-950/80 hover:bg-indigo-800 border border-indigo-400/60 text-indigo-200 px-2.5 py-1 rounded-lg font-medium transition text-[10px]"
            title="Open Question Bank Administration"
          >
            <Database className="w-3 h-3 text-indigo-300" /> Question Bank Admin
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-1 bg-red-950/80 hover:bg-red-900 border border-red-400/60 text-red-200 px-2.5 py-1 rounded-lg font-medium transition text-[10px]"
            title="End the host session on this device"
          >
            <LogOut className="w-3 h-3" /> Sign out
          </button>

          <button
            type="button"
            onClick={() => {
              if (confirm('Reset the entire tournament to Lobby?')) {
                syncEngine.hostResetGame();
              }
            }}
            className="flex items-center gap-1 bg-red-950/70 hover:bg-red-800 border border-red-500/50 text-red-200 px-2.5 py-1 rounded-lg font-medium transition text-[10px]"
          >
            <RotateCcw className="w-3 h-3" /> Reset Session
          </button>
        </div>
      </header>

      {/* ================= 2. MAIN PRODUCTION WORKSPACE ================= */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 p-2.5 overflow-hidden">
        {/* ===== LEFT PANEL (Col 1-3): 4 GROUPS & 20 CONTESTANTS ===== */}
        <aside className="lg:col-span-3 flex flex-col min-h-0 h-full bg-[#060c29] border border-amber-500/35 rounded-2xl p-3 shadow-lg overflow-hidden">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-amber-500/25 shrink-0">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-amber-400" /> 20 Contestants Queue
            </h2>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-cyan-300 font-mono hidden xl:inline">
                G{gameState.current_group}/4
              </span>
              <button
                type="button"
                onClick={() => setShowContestantManager(true)}
                className="text-[10px] text-amber-300 hover:text-amber-200 bg-amber-950/70 border border-amber-500/40 hover:border-amber-400 px-2 py-0.5 rounded font-medium transition cursor-pointer"
                title="Manage Contestant Names"
              >
                Edit Names
              </button>
            </div>
          </div>

          {/* Tabbed Groups List */}
          <Tabs defaultValue={`group-${gameState.current_group}`} className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="grid grid-cols-4 mb-2 bg-[#04081c] p-0.5 rounded-lg border border-white/5">
              {[1, 2, 3, 4].map((grpNum) => {
                const grpDone = contestants.filter((c) => c.group === grpNum && c.status === 'COMPLETED').length;
                const totalInGrp = grpNum === 4 ? 2 : 6;
                return (
                  <TabsTrigger key={grpNum} value={`group-${grpNum}`} className="text-[10px] py-1 px-1 rounded-md">
                    G{grpNum} ({grpDone}/{totalInGrp})
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {[1, 2, 3, 4].map((grpNum) => {
              const grpMembers = contestants.filter((c) => c.group === grpNum);
              const isCurrentGrp = gameState.current_group === grpNum;

              return (
                <TabsContent key={grpNum} value={`group-${grpNum}`} className="flex-1 overflow-y-auto space-y-1.5 pr-1 text-xs m-0">
                  <div className="flex items-center justify-between font-medium mb-1 text-slate-200 bg-[#04081c] p-2 rounded-xl border border-white/5">
                    <span className="text-amber-300 font-semibold">
                      Group {grpNum} ({grpMembers.length} Contestants)
                    </span>
                    {isCurrentGrp ? (
                      <span className="bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[9px] px-2 py-0.5 rounded-full font-mono font-semibold">
                        ACTIVE TOURNAMENT
                      </span>
                    ) : (
                      <span className="text-[9px] text-slate-400 font-mono">
                        {grpMembers.every((c) => c.status === 'COMPLETED') ? 'ALL FINISHED' : 'QUEUED'}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    {grpMembers.map((c) => {
                      const isHotSeat = c.status === 'ON_HOT_SEAT';
                      const isDone = c.status === 'COMPLETED';
                      const isWinner = c.status === 'FFF_WINNER';

                      let badgeClass = 'bg-slate-800 text-slate-300';
                      if (isHotSeat) badgeClass = 'bg-amber-400 text-slate-950 font-bold';
                      else if (isDone) badgeClass = 'bg-emerald-950 border border-emerald-500/60 text-emerald-300';
                      else if (isWinner) badgeClass = 'bg-blue-600 text-white font-semibold';

                      return (
                        <div
                          key={c.id}
                          className={`flex items-center justify-between p-2 rounded-xl border text-[11px] transition ${
                            isHotSeat
                              ? 'bg-amber-950/60 border-amber-400/80 shadow-md'
                              : 'bg-[#030617] border-white/5 hover:border-white/10'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <span className="font-semibold text-slate-100 block truncate">
                              {c.name}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono tabular-nums">
                              {c.id} • Set {c.assigned_set} • ₹{(c.score || 0).toLocaleString('en-IN')}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-medium ${badgeClass}`}>
                              {c.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </TabsContent>
              );
            })}
          </Tabs>

          {/* Live FFF Leaderboard Audit Log */}
          <div className="mt-2 pt-2 border-t border-amber-500/25">
            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 block mb-1">
              Live FFF Submissions (Sub-millisecond)
            </span>
            <div className="max-h-24 overflow-y-auto space-y-1 pr-1">
              {fffSubmissions
                .map((submission) => ({
                  submission,
                  contestant: groupContestants.find((c) => c.id === submission.player_id),
                }))
                .filter(({ contestant }) => !!contestant)
                .map(({ submission, contestant }, idx) => (
                  <div
                    key={submission.player_id}
                    className="flex items-center justify-between text-[10px] bg-[#030617] px-2 py-1 rounded-lg border border-white/5"
                  >
                    <span className="font-medium text-slate-200 truncate">
                      #{idx + 1} {contestant!.name}
                    </span>
                    <div className="flex items-center gap-1 font-mono text-[9px] tabular-nums">
                      <span className={submission.is_correct ? 'text-emerald-400 font-semibold' : 'text-red-400'}>
                        {submission.is_correct ? 'CORRECT' : 'WRONG'}
                      </span>
                      <span className="text-amber-300">
                        {(submission.time_taken_ms / 1000).toFixed(3)}s
                      </span>
                    </div>
                  </div>
                ))}
              {fffSubmissions.length === 0 && (
                <p className="text-[9px] text-slate-500 italic text-center py-1">
                  {fffSubmissionsUnavailable
                    ? 'Could not sync submissions from the server. Retrying…'
                    : gameState.phase === 'FFF_ACTIVE'
                      ? 'Waiting for contestant submissions…'
                      : 'No contestants submitted an answer in this round.'}
                </p>
              )}
            </div>
          </div>
        </aside>

        {/* ===== CENTRE PANEL (Col 4-9): LARGE 16:9 LIVE BROADCAST STAGE PREVIEW ===== */}
        <main className="lg:col-span-6 flex flex-col bg-[#04081c] border border-amber-500/40 rounded-2xl p-3 shadow-xl relative overflow-hidden min-h-0">
          {/* Live Stage Frame Header */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-amber-500/25">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span className="text-xs font-bold text-red-400 tracking-wider uppercase font-mono">
                BROADCAST STAGE PREVIEW (16:9)
              </span>
            </div>
            {activeContestant ? (
              <span className="text-xs font-medium text-amber-300">
                Hot Seat: <strong className="text-white">{activeContestant.name}</strong> ({activeContestant.id})
              </span>
            ) : (
              <span className="text-xs text-slate-400 italic">No Contestant on Hot Seat</span>
            )}
          </div>

          {/* THE EMBEDDED UNIFIED BROADCAST STAGE (SAME AS GUEST!) */}
          <div className="flex-1 w-full overflow-y-auto min-h-0">
            <BroadcastStage
              mode="HOST_PREVIEW"
              gameState={gameState}
              contestants={contestants}
              activeContestant={activeContestant}
              currentQuestion={currentQuestion}
              currentFFFQuestion={currentFFFQuestion}
              hasSubmittedFFF={false}
              timeTakenMs={0}
              onSelectOption={(option) => syncEngine.hostSelectOption(option)}
              onLockAnswer={() => syncEngine.hostConfirmAnswer()}
              onSubmitFFF={() => {}}
              onTrigger5050={() => syncEngine.hostTrigger5050()}
              onTriggerCallFriend={() => syncEngine.hostTriggerCallFriend()}
            />
          </div>
        </main>

        {/* ===== RIGHT PANEL (Col 10-12): HOST-ONLY CONTROLS & PRIVATE VERIFICATION ===== */}
        <aside className="lg:col-span-3 flex flex-col justify-between min-h-0 h-full bg-[#060c29] border border-amber-500/35 rounded-2xl p-3 shadow-lg overflow-y-auto">
          {/* Top Section: Stage Progression Controls */}
          <div className="space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-amber-500/25">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                ❖ Host Controls
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">
                Group {gameState.current_group}
              </span>
            </div>

            {/* FFF was missing its entry button, so the host could not start the round from the lobby. */}
            {(['LOBBY', 'SELECTING_CONTESTANT', 'ROUND_COMPLETE'].includes(gameState.phase) ||
              (gameState.phase === 'FFF_LEADERBOARD' && !gameState.active_contestant_id)) && (
              <button
                type="button"
                onClick={() => syncEngine.hostTriggerFFFAnnouncement()}
                className="w-full flex items-center justify-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-950/70 px-3 py-2 text-xs font-bold text-cyan-100 transition hover:bg-cyan-900"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Start FFF Round · {gameState.current_fff_index + 1}/{fffQuestionBank.length}</span>
              </button>
            )}

            {/* Select a contestant directly for the Hot Seat. */}
            {(gameState.phase === 'LOBBY' || gameState.phase === 'ROUND_COMPLETE') && (
              <div className="space-y-2 bg-[#081238] p-2.5 rounded-xl border border-amber-500/30">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 block">Next Contestant</span>
                <select value={nextContestantId} onChange={(event) => setNextContestantId(event.target.value)} className="w-full rounded-lg bg-[#04081c] border border-cyan-500/40 px-2 py-2 text-xs text-white">
                  <option value="">Choose a contestant…</option>
                  {contestants.filter((c) => c.status !== 'COMPLETED' && c.status !== 'ELIMINATED').map((c) => <option key={c.id} value={c.id}>{c.name} ({c.id})</option>)}
                </select>
                <button type="button" disabled={!nextContestantId} onClick={() => syncEngine.hostStartGame(nextContestantId)} className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs py-2">Start Hot Seat</button>
              </div>
            )}

            {/* FFF Controls (When in FFF mode) */}
            {gameState.phase.startsWith('FFF_') && currentFFFQuestion && (
              <div className="space-y-1.5 bg-[#081238] p-2.5 rounded-xl border border-amber-500/30">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 block">
                    FFF Round Actions:
                  </span>
                  <span className="text-[9px] bg-emerald-950 border border-emerald-400 text-emerald-300 px-1.5 py-0.2 rounded font-mono font-bold">
                    HOST KEY ✓
                  </span>
                </div>

                {/* Host Private FFF Correct Sequence */}
                <div className="bg-emerald-950/95 border-2 border-emerald-400 rounded-xl p-2.5 text-xs space-y-1.5 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-emerald-300 font-mono font-black uppercase flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> OFFICIAL CORRECT SEQUENCE:
                    </span>
                    <span className="text-[9px] bg-emerald-500 text-slate-950 font-black px-1.5 py-0.2 rounded">HOST KEY ✓</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1">
                    {currentFFFQuestion.correct_order.map((key, i) => (
                      <div key={key} className="flex items-center justify-between bg-black/60 border border-emerald-500/40 px-2 py-1 rounded text-[11px] font-mono text-emerald-200">
                        <div className="flex items-center gap-2 truncate">
                          <span className="font-black text-amber-300 tabular-nums text-xs">Step {i + 1}:</span>
                          <span className="font-black bg-emerald-600 text-white px-1.5 py-0.2 rounded text-xs">{key}</span>
                          <span className="truncate font-semibold text-white">{currentFFFQuestion.items[key]}</span>
                        </div>
                        <span className="text-emerald-400 font-bold ml-1 text-xs">✓</span>
                      </div>
                    ))}
                  </div>
                </div>

                {gameState.phase === 'FFF_ANNOUNCEMENT' && (
                  <button
                    type="button"
                    onClick={() => syncEngine.hostStartFFF()}
                    className="w-full flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 rounded-lg shadow transition"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Launch 30s FFF Countdown</span>
                  </button>
                )}
                {gameState.phase === 'FFF_ACTIVE' && (
                  <button
                    type="button"
                    onClick={() => syncEngine.hostLockFFF()}
                    className="w-full flex items-center justify-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs py-2 rounded-lg shadow transition"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Lock Submissions Now ({gameState.timer_seconds}s)</span>
                  </button>
                )}
                {gameState.phase === 'FFF_LOCKED' && (
                  <button
                    type="button"
                    onClick={() => syncEngine.hostRevealFFFLeaderboard()}
                    className="w-full flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-2 rounded-lg shadow transition"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>Reveal FFF Winner</span>
                  </button>
                )}
                {gameState.phase === 'FFF_LEADERBOARD' && gameState.active_contestant_id && contestants.find((c) => c.id === gameState.active_contestant_id)?.status === 'FFF_WINNER' && (
                  <button
                    type="button"
                    onClick={() => syncEngine.hostInviteFFFWinner(gameState.active_contestant_id!)}
                    className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs py-2 rounded-lg shadow transition flex items-center justify-center gap-1.5"
                  >
                    <Flame className="w-3.5 h-3.5 text-amber-900" />
                    <span>Invite Winner to Hot Seat</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                )}
                {gameState.phase === 'FFF_LEADERBOARD' && gameState.active_contestant_id && contestants.find((c) => c.id === gameState.active_contestant_id)?.status === 'INVITED_TO_HOT_SEAT' && (
                  <div className="w-full text-center text-xs text-cyan-200 border border-cyan-500/40 rounded-lg py-2">
                    Waiting for the winner to accept the Hot Seat invitation…
                  </div>
                )}
              </div>
            )}

            {/* Hot Seat Controls */}
            {!gameState.phase.startsWith('FFF_') && (
              <div className="space-y-1.5 bg-[#081238] p-2.5 rounded-xl border border-amber-500/30">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 block">
                  Hot Seat Progression:
                </span>

                {gameState.phase === 'CONTESTANT_INTRO' && (
                  <button
                    type="button"
                    onClick={() => syncEngine.hostShowQuestion()}
                    className="w-full flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 rounded-lg shadow transition"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Show Question 1</span>
                  </button>
                )}

                {/* Timer Toggle */}
                {gameState.phase === 'QUESTION_ACTIVE' && !gameState.is_locked && (
                  <button
                    type="button"
                    onClick={() => syncEngine.hostToggleTimer()}
                    className="w-full bg-[#061230] border border-cyan-400/40 hover:bg-[#091b48] text-cyan-200 font-semibold text-xs py-1.5 rounded-lg transition flex items-center justify-center gap-1.5"
                  >
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{gameState.timer_active ? `Pause Timer (${gameState.timer_seconds}s)` : `Resume Timer (${gameState.timer_seconds}s)`}</span>
                  </button>
                )}

                {/* Host Interactive Option Selection (Host selects on contestant's behalf) */}
                {currentQuestion && (gameState.phase === 'QUESTION_ACTIVE' || gameState.phase === 'ANSWER_SELECTED') && !gameState.is_locked && (
                  <div className="space-y-1.5 pt-1 border-t border-amber-500/20">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center justify-between">
                      <span>Select Contestant's Option:</span>
                      <span className="text-[9px] text-cyan-300 font-mono">Host Controls Choice</span>
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['A', 'B', 'C', 'D'] as OptionKey[]).map((opt) => {
                        const isEliminated = gameState.eliminated_options.includes(opt);
                        const isSelected = gameState.selected_option === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={isEliminated}
                            onClick={() => syncEngine.hostSelectOption(opt)}
                            className={`flex items-center gap-1.5 p-2 rounded-lg text-left text-xs font-semibold transition border ${
                              isEliminated
                                ? 'opacity-25 border-dashed border-slate-700 bg-slate-900/40 text-slate-500 cursor-not-allowed line-through'
                                : isSelected
                                ? 'bg-amber-500/25 border-amber-400 text-amber-200 ring-2 ring-amber-400/50 shadow-md'
                                : 'bg-[#030617] border-white/10 hover:border-amber-400/50 hover:bg-[#070e28] text-slate-200'
                            }`}
                          >
                            <span className={`w-5 h-5 rounded flex items-center justify-center text-[11px] font-mono font-black shrink-0 ${
                              isSelected ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-amber-300'
                            }`}>
                              {opt}
                            </span>
                            <span className="truncate text-[11px] font-mono">
                              {currentQuestion.options[opt]}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* CONFIRM ANSWER BUTTON (Locks choice and verifies against canonical answer) */}
                    <button
                      type="button"
                      disabled={!gameState.selected_option}
                      onClick={() => syncEngine.hostConfirmAnswer()}
                      className={`w-full py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition ${
                        gameState.selected_option
                          ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 cursor-pointer animate-pulse'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {gameState.selected_option
                          ? `LOCK & CONFIRM OPTION ${gameState.selected_option}`
                          : 'Select an Option to Lock'}
                      </span>
                    </button>
                  </div>
                )}

                {/* Status when locked & verified */}
                {gameState.is_locked && (
                  <div className={`p-2 rounded-lg border text-xs font-bold flex items-center justify-between ${
                    isGuestAnswerCorrect
                      ? 'bg-emerald-950/80 border-emerald-400/70 text-emerald-300'
                      : 'bg-red-950/80 border-red-400/70 text-red-300'
                  }`}>
                    <span>ANSWER VERIFIED:</span>
                    <span>{isGuestAnswerCorrect ? 'CORRECT ✓' : 'INCORRECT ✗'}</span>
                  </div>
                )}

                {/* NEXT QUESTION BUTTON (PROMINENT CRITICAL FEATURE) */}
                {gameState.is_revealed && (
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs md:text-sm py-2.5 rounded-lg shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>NEXT QUESTION</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>
                )}

                {/* Lifeline Quick Trigger Buttons */}
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    disabled={activeContestant?.lifelines_used.fifty_fifty || gameState.is_locked}
                    onClick={() => syncEngine.hostTrigger5050()}
                    className="flex items-center justify-center gap-1 bg-[#060c29] hover:bg-[#0c184d] border border-amber-400/60 text-amber-300 text-[10px] font-semibold py-1.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition"
                  >
                    <Split className="w-3 h-3 text-amber-400" />
                    <span>Trigger 50:50</span>
                  </button>
                  <button
                    type="button"
                    disabled={activeContestant?.lifelines_used.phone_friend || gameState.is_locked}
                    onClick={() => syncEngine.hostTriggerCallFriend()}
                    className="flex items-center justify-center gap-1 bg-[#060c29] hover:bg-[#0c184d] border border-cyan-400/60 text-cyan-300 text-[10px] font-semibold py-1.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition"
                  >
                    <Phone className="w-3 h-3 text-cyan-400" />
                    <span>Call Friend</span>
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* ================= 3. HOST PRIVATE ANSWER VERIFICATION BOX ================= */}
          {currentQuestion && (
            <div className="my-2 p-2.5 rounded-xl bg-[#081433] border border-cyan-400/60 shadow text-xs space-y-1.5">
              <div className="flex items-center justify-between font-bold">
                <span className="text-cyan-300 uppercase tracking-wider text-[10px] flex items-center gap-1 font-mono">
                  <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" /> Host Private Verification
                </span>
                {gameState.is_locked && (
                  <span
                    className={`px-1.5 py-0.2 rounded font-bold text-[10px] ${
                      isGuestAnswerCorrect ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
                    }`}
                  >
                    {isGuestAnswerCorrect ? 'CORRECT ✓' : 'INCORRECT ✗'}
                  </span>
                )}
              </div>

              {/* Automatic Question Type Detection Pill */}
              <div className="flex items-center gap-1.5">
                {currentQuestion.type === 'audio' ? (
                  <div className="flex items-center gap-1 bg-indigo-950 border border-indigo-400 text-indigo-300 px-2 py-0.5 rounded text-[10px] font-bold">
                    <Music className="w-3 h-3 text-indigo-400" />
                    <span>AUDIO ROUND ({currentQuestion.audio_category === 'funny_audio' ? 'Funny Audio' : 'Indian Music'})</span>
                  </div>
                ) : currentQuestion.type === 'visual' ? (
                  <div className="flex items-center gap-1 bg-cyan-950 border border-cyan-400 text-cyan-300 px-2 py-0.5 rounded text-[10px] font-bold">
                    <ImageIcon className="w-3 h-3 text-cyan-400" />
                    <span>VISUAL ROUND (Famous Indian Personalities)</span>
                  </div>
                ) : (
                  <div className="bg-slate-900 border border-slate-700 text-slate-300 px-2 py-0.5 rounded text-[10px] font-medium">
                    <span>REGULAR MULTIPLE CHOICE</span>
                  </div>
                )}
                <span className="text-[10px] text-gray-400 uppercase font-mono">
                  {currentQuestion.difficulty}
                </span>
              </div>

              {/* Private Audio Preview Control for Host */}
              {currentQuestion.type === 'audio' && currentQuestion.audio_file && (
                <div className="flex items-center justify-between bg-black/60 border border-indigo-500/40 p-1.5 rounded-lg text-[10px]">
                  <span className="text-indigo-200 truncate max-w-[130px] font-mono">
                    {currentQuestion.audio_description || 'Audio Clip'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!hostAudioRef.current) return;
                      if (hostAudioPlaying) {
                        hostAudioRef.current.pause();
                        setHostAudioPlaying(false);
                      } else {
                        hostAudioRef.current.src = currentQuestion.audio_file!;
                        hostAudioRef.current.play().then(() => setHostAudioPlaying(true)).catch(() => {});
                      }
                    }}
                    className={`flex items-center gap-1 px-2 py-0.5 rounded font-bold transition ${
                      hostAudioPlaying ? 'bg-amber-500 text-black' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    }`}
                  >
                    {hostAudioPlaying ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5 fill-current" />}
                    <span>{hostAudioPlaying ? 'Pause' : 'Monitor Audio'}</span>
                  </button>
                </div>
              )}

              {/* Private Visual Thumbnail Preview for Host */}
              {currentQuestion.type === 'visual' && currentQuestion.image_file && (
                <div className="flex items-center gap-2 bg-black/60 border border-cyan-500/40 p-1.5 rounded-lg text-[10px]">
                  <img
                    src={currentQuestion.image_file}
                    alt="Host private preview"
                    className="w-12 h-9 object-cover rounded border border-white/20 shrink-0"
                  />
                  <span className="text-cyan-200 truncate font-mono text-[10px]">
                    {currentQuestion.image_caption || 'Famous Indian Personality'}
                  </span>
                </div>
              )}

              {/* Answer Key Display */}
              <div className="p-2.5 rounded-xl bg-emerald-950/95 border-2 border-emerald-400 shadow-lg space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-emerald-300 font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> OFFICIAL ANSWER KEY:
                  </span>
                  <span className="text-[9px] bg-emerald-500 text-slate-950 font-black px-1.5 py-0.2 rounded font-mono">
                    HOST ONLY ✓
                  </span>
                </div>
                <div className="bg-black/70 border border-emerald-500/50 p-2 rounded-lg font-mono">
                  <div className="text-amber-300 font-black text-xs md:text-sm flex items-center gap-2">
                    <span className="bg-emerald-600 text-white px-2 py-0.5 rounded font-black text-sm">{currentQuestion.correct_option}</span>
                    <span className="text-white truncate">{currentQuestion.options[currentQuestion.correct_option]}</span>
                    <span className="text-emerald-400 font-bold text-sm ml-auto">✓</span>
                  </div>
                </div>
                <div className="text-[11px] font-mono flex items-center justify-between pt-0.5">
                  <span className="text-slate-400">Contestant Choice:</span>
                  <span className={gameState.selected_option ? (isGuestAnswerCorrect ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold') : 'text-slate-400 italic'}>
                    {gameState.selected_option ? `${gameState.selected_option}. ${currentQuestion.options[gameState.selected_option]}` : 'Awaiting choice...'}
                  </span>
                </div>
              </div>

              {currentQuestion.explanation && (
                <p className="mt-1 text-[10px] text-slate-400 italic truncate flex items-center gap-1">
                  <Lightbulb className="w-3 h-3 text-amber-400 shrink-0 inline" />
                  <span>{currentQuestion.explanation}</span>
                </p>
              )}
            </div>
          )}

          {/* Mini Prize Ladder on Right (During Hot Seat only) */}
          {!gameState.phase.startsWith('FFF_') && currentQuestion && (
            <div className="flex-1 overflow-hidden flex flex-col justify-end">
              <PrizeLadder
                currentQuestionIndex={gameState.current_question_index}
                compact={true}
              />
            </div>
          )}
        </aside>
      </div>

      {/* ================= 4. MASTER 20-CHANNEL SOUNDBOARD (BOTTOM) ================= */}
      <footer className="p-2.5 pt-0 shrink-0">
        <HostSoundboard />
      </footer>

      {/* Call a Friend Dialing Modal */}
      <PhoneFriendModal
        callState={gameState.call_friend}
        isHost={true}
        onDismiss={() => syncEngine.hostDismissCallFriend()}
      />

      {/* Hidden Audio Player for Host Private Monitoring */}
      <audio ref={hostAudioRef} onEnded={() => setHostAudioPlaying(false)} />

      {/* Question Bank Manager Modal */}
      {showAdmin && <AdminQuestionManager onClose={() => setShowAdmin(false)} />}

      {/* Contestant Manager Modal */}
      {showContestantManager && (
        <ContestantManagerModal
          contestants={contestants}
          currentPhase={gameState.phase}
          onClose={() => setShowContestantManager(false)}
        />
      )}
    </div>
  );
};
