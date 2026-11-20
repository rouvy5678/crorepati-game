// src/components/FFFStage.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { FFFQuestion, OptionKey, Contestant, GamePhase } from '@/types/game';
import { ChevronUp, ChevronDown, CheckCircle, Clock, Trophy, Send, Sparkles } from 'lucide-react';
import { BilingualText } from './BilingualText';

interface FFFStageProps {
  question: FFFQuestion;
  phase: GamePhase;
  timerSeconds: number;
  currentGroup: number;
  contestants: Contestant[];
  isHostPreview?: boolean;
  currentGuestId?: string;
  hasSubmitted?: boolean;
  timeTakenMs?: number;
  submittedOrder?: OptionKey[];
  onSubmit?: (order: OptionKey[]) => void | Promise<unknown>;
  submitError?: string;
}

export const FFFStage: React.FC<FFFStageProps> = ({
  question,
  phase,
  timerSeconds,
  currentGroup,
  contestants,
  isHostPreview = false,
  currentGuestId,
  hasSubmitted = false,
  timeTakenMs = 0,
  submittedOrder = [],
  onSubmit,
  submitError = '',
}) => {
  // Initialize randomized order for contestant
  const [arrangedOrder, setArrangedOrder] = useState<OptionKey[]>(['B', 'D', 'A', 'C']);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // If not submitted, ensure a non-trivial initial shuffle
    if (!hasSubmitted) {
      const keys: OptionKey[] = ['A', 'B', 'C', 'D'];
      // Pseudo-random deterministic shuffle based on question id
      const shuffled = [...keys].sort(() => 0.5 - Math.random());
      setArrangedOrder(shuffled);
    }
  }, [question.id, hasSubmitted]);

  const moveItem = (index: number, direction: 'UP' | 'DOWN') => {
    if (phase !== 'FFF_ACTIVE' || hasSubmitted) return;
    const targetIndex = direction === 'UP' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= arrangedOrder.length) return;

    const nextOrder = [...arrangedOrder];
    const temp = nextOrder[index];
    nextOrder[index] = nextOrder[targetIndex];
    nextOrder[targetIndex] = temp;
    setArrangedOrder(nextOrder);
  };

  const handleSubmit = () => {
    if (phase !== 'FFF_ACTIVE' || hasSubmitted || submitting || timerSeconds <= 0) return;
    if (!onSubmit) return;
    setSubmitting(true);
    Promise.resolve(onSubmit(arrangedOrder)).then((accepted) => {
      if (accepted === false) setSubmitting(false);
    }).catch(() => setSubmitting(false));
  };

  // Determine FFF Winner from contestants
  const groupContestants = contestants.filter((c) => c.group === currentGroup);
  const correctSubmissions = groupContestants
    .filter((c) => c.last_fff_result?.is_correct)
    .sort((a, b) => (a.last_fff_result?.time_taken_ms || 0) - (b.last_fff_result?.time_taken_ms || 0));
  const rankedSubmissions = groupContestants
    .filter((c) => c.last_fff_result)
    .sort((a, b) => {
      const correctnessOrder = Number(!!b.last_fff_result?.is_correct) - Number(!!a.last_fff_result?.is_correct);
      return correctnessOrder || (a.last_fff_result?.time_taken_ms || 0) - (b.last_fff_result?.time_taken_ms || 0);
    });

  const fffWinner = correctSubmissions[0] || null;
  const isLeaderboardPhase = phase === 'FFF_LEADERBOARD';

  return (
    <div className={`w-full h-full flex flex-col justify-between text-white select-none ${
      isHostPreview ? 'p-2 md:p-2.5 overflow-y-auto' : 'p-3 md:p-6'
    }`}>
      {/* Top Television Header with Official Emblem */}
      <div className={`flex items-center justify-between border-b-2 border-amber-500/40 ${
        isHostPreview ? 'pb-1.5' : 'pb-3'
      }`}>
        <div className="flex items-center gap-2.5">
          <div className="relative w-8 h-8 md:w-9 md:h-9 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 p-0.5 shadow-[0_0_15px_rgba(245,158,11,0.5)] overflow-hidden shrink-0">
            <div className="w-full h-full bg-[#03071e] rounded-full flex items-center justify-center p-0.5">
              <Image
                src="/assets/brand/crorepati-logo-transparent.png"
                alt="Crorepati"
                width={32}
                height={32}
                priority
                className="object-contain w-full h-full"
              />
            </div>
          </div>
          <div>
            <h2 className="font-extrabold text-sm md:text-base uppercase tracking-wider text-amber-300">
              FASTEST FINGER FIRST — GROUP {currentGroup}
            </h2>
            <p className="text-[9px] md:text-[10px] text-cyan-300 font-mono tracking-widest">
              REARRANGE THE 4 OPTIONS IN EXACT CHRONOLOGICAL / SCALE SEQUENCE
            </p>
          </div>
        </div>

        {/* 45s Countdown Display */}
        <div className={`flex items-center gap-1.5 bg-[#050b26] border-2 px-3 py-1 rounded-xl shadow-lg transition-colors ${
          timerSeconds <= 5 ? 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]' : 'border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.4)]'
        }`}>
          <Clock className={`w-4 h-4 ${timerSeconds <= 5 ? 'text-red-400 animate-pulse' : 'text-amber-400'}`} />
          <span className={`font-mono text-base md:text-lg font-extrabold ${timerSeconds <= 5 ? 'text-red-400' : 'text-amber-300'}`}>
            {phase === 'FFF_ACTIVE'
              ? `${Math.max(0, timerSeconds) < 10 ? `0${Math.max(0, timerSeconds)}` : Math.max(0, timerSeconds)}s`
              : phase === 'FFF_LEADERBOARD' ? 'RESULTS' : 'READY'}
          </span>
        </div>
      </div>

      {/* Center Question Banner with Metallic Side Beams */}
      <div className={`relative ${isHostPreview ? 'my-1' : 'my-3 md:my-4'}`}>
        {/* Horizontal metallic connector line */}
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80" />

        <div className={`relative z-10 max-w-4xl mx-auto bg-gradient-to-b from-[#0f1d47] via-[#091130] to-[#04081c] border-2 border-amber-400 rounded-xl text-center shadow-[0_0_35px_rgba(37,99,235,0.5)] ${
          isHostPreview ? 'px-3 py-1' : 'px-6 py-3.5 md:py-5'
        }`}>
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className={`inline-block bg-blue-950 border border-amber-500/40 text-amber-300 font-bold rounded-full uppercase ${
              isHostPreview ? 'text-[8px] px-2 py-0.2' : 'text-xs px-3 py-0.5'
            }`}>
              ❖ Ordering Challenge
            </span>
          </div>
          <p className={`font-bold text-white tracking-wide leading-snug ${
            isHostPreview ? 'text-xs md:text-sm' : 'text-lg md:text-2xl'
          }`}>
            <BilingualText english={question.question} hindi={question.question_hi} />
          </p>
        </div>
      </div>

      {/* Main Interactive Stage Body */}
      <div className="flex-1 max-w-4xl mx-auto w-full my-auto flex flex-col justify-center">
        {isLeaderboardPhase && !fffWinner ? (
          <div className="mx-auto w-full max-w-2xl rounded-2xl border-2 border-amber-400/70 bg-[#07102d] p-6 text-center shadow-xl">
            <h3 className="text-xl font-extrabold text-amber-300">FFF Round Results</h3>
            <p className="mt-2 text-sm text-slate-200">No correct submissions were received in this round.</p>
            <p className="mt-1 text-xs text-slate-400">The host can start a fresh round to get the next question.</p>
            {rankedSubmissions.length > 0 && (
              <div className="mt-4 space-y-1 text-left">
                {rankedSubmissions.map((contestant) => (
                  <div key={contestant.id} className="flex justify-between border-t border-white/10 px-2 py-1.5 text-xs">
                    <span>{contestant.name}</span>
                    <span className={contestant.last_fff_result?.is_correct ? 'text-emerald-300' : 'text-red-300'}>
                      {contestant.last_fff_result?.is_correct ? 'CORRECT' : 'WRONG'} · {((contestant.last_fff_result?.time_taken_ms || 0) / 1000).toFixed(3)}s
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : isLeaderboardPhase && fffWinner ? (
          /* WINNER ANNOUNCEMENT CELEBRATION STAGE */
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`bg-gradient-to-b from-[#101b44] to-[#050921] border-2 border-amber-400 rounded-2xl text-center shadow-[0_0_50px_rgba(245,158,11,0.7)] my-auto ${
              isHostPreview ? 'p-3 md:p-4' : 'p-6'
            }`}
          >
            <div className="w-12 h-12 md:w-16 md:h-16 mx-auto rounded-full bg-gradient-to-b from-amber-400 to-amber-700 p-1 mb-2 shadow-lg border border-amber-300/40">
              <div className="w-full h-full bg-[#03071e] rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 md:w-8 md:h-8 text-amber-400" />
              </div>
            </div>

            <span className="text-[10px] md:text-xs uppercase tracking-widest text-amber-300 font-extrabold bg-amber-950/60 border border-amber-400/50 px-3 py-0.5 rounded-full inline-block mb-1">
              FASTEST FINGER FIRST WINNER!
            </span>

            <h3 className="text-xl md:text-3xl font-extrabold text-white mb-0.5">
              {fffWinner.name}
            </h3>

            <p className="text-xs md:text-sm font-mono text-cyan-300 font-bold mb-3">
              Time: {((fffWinner.last_fff_result?.time_taken_ms || 0) / 1000).toFixed(3)} Seconds (100% Correct Sequence)
            </p>

            {/* Correct Sequence Breakdown */}
            <div className="bg-black/40 border border-amber-500/40 rounded-xl p-2.5 max-w-xl mx-auto mb-2">
              <span className="text-[10px] text-gray-400 uppercase font-bold block mb-1.5">
                Official Correct Sequence:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {question.correct_order.map((optKey, idx) => (
                  <div
                    key={optKey}
                    className="bg-emerald-950/80 border border-emerald-400 text-emerald-300 p-1.5 rounded-lg text-center font-bold text-xs shadow"
                  >
                    <span className="text-[9px] text-gray-400 block">Step {idx + 1}</span>
                    <span className="text-amber-400 text-xs font-extrabold mr-1">{optKey}:</span>
                    <BilingualText english={question.items[optKey]} hindi={question.items_hi?.[optKey]} className="text-[11px]" hindiClassName="text-[10px]" />
                  </div>
                ))}
              </div>
            </div>

            <p className="text-[10px] md:text-xs text-gray-300 italic">
              {isHostPreview
                ? 'Review all submissions, then invite the fastest correct contestant. The guest must accept before Hot Seat begins.'
                : 'The host will invite the fastest correct contestant. Wait for your invitation.'}
            </p>
            <div className="mt-3 max-h-44 overflow-y-auto rounded-xl border border-cyan-500/30 bg-black/40 text-left">
              <div className="sticky top-0 flex justify-between bg-[#081238] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-cyan-200">
                <span>Contestant submissions</span><span>Result · Time</span>
              </div>
              {rankedSubmissions.map((contestant, index) => (
                <div key={contestant.id} className="flex items-center justify-between gap-3 border-t border-white/5 px-3 py-1.5 text-xs">
                  <span className="min-w-0 truncate text-slate-100">#{index + 1} {contestant.name}</span>
                  <span className={`shrink-0 font-mono tabular-nums ${contestant.last_fff_result?.is_correct ? 'text-emerald-300' : 'text-red-300'}`}>
                    {contestant.last_fff_result?.is_correct ? 'CORRECT' : 'WRONG'} · {((contestant.last_fff_result?.time_taken_ms || 0) / 1000).toFixed(3)}s
                  </span>
                </div>
              ))}
              {rankedSubmissions.length === 0 && <p className="px-3 py-2 text-xs text-slate-400">No submissions were received.</p>}
            </div>
          </motion.div>
        ) : (
          /* ORDERING TILES VIEW */
          <div className={`w-full ${isHostPreview ? 'space-y-1' : 'space-y-2'}`}>
            {/* Host Private Correct Sequence Banner */}
            {isHostPreview && (
              <div className="bg-emerald-950/95 border-2 border-emerald-400 text-emerald-100 px-2.5 py-1 rounded-xl text-xs font-bold shadow-lg flex items-center justify-between gap-1 mb-1">
                <span className="flex items-center gap-1 text-emerald-300 font-mono text-[10px] md:text-[11px] shrink-0">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="uppercase tracking-wider">OFFICIAL HOST ANSWER KEY:</span>
                </span>
                <div className="flex items-center gap-1 font-mono text-xs overflow-hidden">
                  {question.correct_order.map((key, i) => (
                    <span key={key} className="inline-flex items-center gap-1 bg-emerald-900 border border-emerald-400 px-1.5 py-0.2 rounded text-[10px] md:text-[11px]">
                      <span className="text-amber-300 font-extrabold">{i + 1}.</span>
                      <span className="text-white font-black bg-emerald-600 px-1 rounded">{key}</span>
                      <BilingualText english={question.items[key]} hindi={question.items_hi?.[key]} className="max-w-[80px] text-emerald-100 text-[9px] md:text-[10px] font-semibold" hindiClassName="text-[8px]" />
                    </span>
                  ))}
                  <span className="text-emerald-400 font-black ml-1 text-sm">✓</span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-[10px] md:text-[11px] text-slate-300 px-1 font-semibold uppercase tracking-wider">
              <span>
                {isHostPreview
                  ? 'Contestant current screen order:'
                  : hasSubmitted
                  ? 'Your Submitted Order (Locked):'
                  : 'Arrange options in correct order:'}
              </span>
              {hasSubmitted && (
                <span className="text-emerald-400 flex items-center gap-1 font-mono text-xs">
                  <CheckCircle className="w-3.5 h-3.5" /> {(timeTakenMs / 1000).toFixed(3)}s
                </span>
              )}
            </div>

            {arrangedOrder.map((optKey, idx) => {
              const itemText = question.items[optKey];
              const correctStepNumber = question.correct_order.indexOf(optKey) + 1;

              return (
                <motion.div
                  key={optKey}
                  layout
                  transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                  className={`flex items-center justify-between rounded-xl border-2 transition-all ${
                    isHostPreview
                      ? 'px-2 py-1 bg-gradient-to-r from-[#0a1438] via-[#060c29] to-[#030617] border-amber-500/60 min-h-[32px]'
                      : hasSubmitted
                      ? 'p-2.5 md:p-3 bg-gradient-to-r from-[#0d1c47] to-[#071030] border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                      : 'p-2.5 md:p-3 bg-gradient-to-r from-[#0a1438] via-[#060c29] to-[#030617] border-amber-500/60 hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-center gap-1.5 md:gap-2 overflow-hidden flex-1 min-w-0">
                    {/* Position Number Pill */}
                    <div className={`rounded-md bg-black/60 border border-amber-400/50 flex items-center justify-center font-mono font-extrabold text-amber-300 shrink-0 ${
                      isHostPreview ? 'w-5 h-5 text-[10px]' : 'w-6 h-6 text-xs'
                    }`}>
                      {idx + 1}
                    </div>

                    {/* Option Letter Badge */}
                    <div className={`rounded-md bg-blue-900 border border-cyan-400 text-cyan-200 font-extrabold flex items-center justify-center shrink-0 shadow ${
                      isHostPreview ? 'w-5 h-5 text-[10px]' : 'w-6 h-6 md:w-7 md:h-7 text-xs md:text-sm'
                    }`}>
                      {optKey}
                    </div>

                    {/* Item Text */}
                    <span className={`min-w-0 font-semibold text-gray-100 whitespace-normal break-words ${
                      isHostPreview ? 'text-[11px] md:text-xs' : 'text-xs md:text-sm'
                    }`}>
                      <BilingualText english={itemText} hindi={question.items_hi?.[optKey]} hindiClassName="text-[0.9em]" />
                    </span>
                  </div>

                  {/* Host Private Correct Step Badge */}
                  {isHostPreview && (
                    <span className="shrink-0 font-mono text-[9px] md:text-[10px] font-black text-white bg-emerald-700 border border-emerald-400 px-1.5 py-0.5 rounded shadow ml-2 flex items-center gap-1">
                      <span>STEP #{correctStepNumber}</span>
                      <CheckCircle className="w-2.5 h-2.5 text-emerald-300" />
                    </span>
                  )}

                  {/* Up / Down Controls (for Guest when active and not submitted) */}
                  {!isHostPreview && !hasSubmitted && phase === 'FFF_ACTIVE' && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, 'UP')}
                        className={`p-1 rounded-md border transition ${
                          idx === 0
                            ? 'opacity-20 border-gray-700 bg-gray-900 cursor-not-allowed'
                            : 'bg-blue-900 hover:bg-blue-800 border-cyan-400 text-cyan-200 cursor-pointer active:scale-95'
                        }`}
                        title="Move Up"
                      >
                        <ChevronUp className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === arrangedOrder.length - 1}
                        onClick={() => moveItem(idx, 'DOWN')}
                        className={`p-1 rounded-md border transition ${
                          idx === arrangedOrder.length - 1
                            ? 'opacity-20 border-gray-700 bg-gray-900 cursor-not-allowed'
                            : 'bg-blue-900 hover:bg-blue-800 border-cyan-400 text-cyan-200 cursor-pointer active:scale-95'
                        }`}
                        title="Move Down"
                      >
                        <ChevronDown className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Submission Action Bar */}
      <div className={`border-t border-amber-500/30 flex items-center justify-between ${
        isHostPreview ? 'pt-1.5 text-[10px]' : 'pt-2.5 text-xs'
      }`}>
        {!isHostPreview && !hasSubmitted && phase === 'FFF_ACTIVE' ? (
          <div className="w-full flex items-center justify-between">
            <span className="text-xs text-slate-400">
              {submitError || (timerSeconds <= 0 ? 'Time expired. Submissions closed.' : 'Arrange items 1 to 4 above, then submit immediately.')}
            </span>
            <button
              type="button"
              disabled={timerSeconds <= 0 || submitting}
              onClick={handleSubmit}
              className={`${
                timerSeconds <= 0
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-50'
                  : submitting ? 'bg-emerald-800 text-emerald-100 cursor-wait' : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer'
              } text-sm px-6 py-2 rounded-lg shadow transition flex items-center gap-2`}
            >
              <Send className="w-4 h-4 stroke-[2.5]" />
              <span>{timerSeconds <= 0 ? 'TIME EXPIRED' : submitting ? 'SAVING ORDER…' : 'LOCK & SUBMIT ORDER'}</span>
            </button>
          </div>
        ) : !isHostPreview && hasSubmitted ? (
          <div className="w-full flex items-center justify-center gap-2 text-emerald-400 font-semibold text-xs bg-[#041226] border border-emerald-500/40 py-1.5 rounded-lg">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Order Locked in {(timeTakenMs / 1000).toFixed(3)}s. Please wait for the host to announce the winner.</span>
          </div>
        ) : (
          <div className="w-full flex items-center justify-between text-gray-400">
            <span>Fastest Finger First Studio Engine</span>
            <span className="font-mono text-cyan-300">Phase: {phase.replace(/_/g, ' ')}</span>
          </div>
        )}
      </div>
    </div>
  );
};
