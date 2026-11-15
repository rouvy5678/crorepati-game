// src/components/FFFOrderBoard.tsx
'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FFFQuestion, OptionKey } from '@/types/game';
import { CheckCircle, RotateCcw, Send, ChevronUp, ChevronDown } from 'lucide-react';

interface FFFOrderBoardProps {
  question: FFFQuestion;
  onSubmit: (order: OptionKey[]) => void;
  isLocked?: boolean;
  isHost?: boolean;
  hasSubmitted?: boolean;
  submittedOrder?: OptionKey[];
  timeTakenMs?: number;
}

export const FFFOrderBoard: React.FC<FFFOrderBoardProps> = ({
  question,
  onSubmit,
  isLocked = false,
  isHost = false,
  hasSubmitted = false,
  submittedOrder = [],
  timeTakenMs = 0,
}) => {
  const [currentSlots, setCurrentSlots] = useState<(OptionKey | null)[]>([null, null, null, null]);

  const availableOptions: OptionKey[] = (['A', 'B', 'C', 'D'] as OptionKey[]).filter(
    (opt) => !currentSlots.includes(opt)
  );

  const handleSelectOption = (opt: OptionKey) => {
    if (isLocked || hasSubmitted) return;
    const firstEmptyIndex = currentSlots.findIndex((slot) => slot === null);
    if (firstEmptyIndex !== -1) {
      const nextSlots = [...currentSlots];
      nextSlots[firstEmptyIndex] = opt;
      setCurrentSlots(nextSlots);
    }
  };

  const handleClearSlot = (index: number) => {
    if (isLocked || hasSubmitted) return;
    const nextSlots = [...currentSlots];
    nextSlots[index] = null;
    setCurrentSlots(nextSlots);
  };

  const handleMoveUp = (index: number) => {
    if (isLocked || hasSubmitted || index === 0) return;
    const nextSlots = [...currentSlots];
    const temp = nextSlots[index];
    nextSlots[index] = nextSlots[index - 1];
    nextSlots[index - 1] = temp;
    setCurrentSlots(nextSlots);
  };

  const handleMoveDown = (index: number) => {
    if (isLocked || hasSubmitted || index === 3) return;
    const nextSlots = [...currentSlots];
    const temp = nextSlots[index];
    nextSlots[index] = nextSlots[index + 1];
    nextSlots[index + 1] = temp;
    setCurrentSlots(nextSlots);
  };

  const handleResetSlots = () => {
    if (isLocked || hasSubmitted) return;
    setCurrentSlots([null, null, null, null]);
  };

  const isComplete = currentSlots.every((slot) => slot !== null);

  const handleSubmit = () => {
    if (!isComplete || hasSubmitted) return;
    onSubmit(currentSlots as OptionKey[]);
  };

  const effectiveOrder = hasSubmitted && submittedOrder.length === 4 ? submittedOrder : currentSlots;

  return (
    <div className="w-full max-w-4xl mx-auto my-3 p-4 md:p-6 bg-gradient-to-b from-[#0c163b]/95 via-[#060b24]/95 to-[#020514]/95 border-2 border-amber-400 rounded-3xl shadow-[0_0_50px_rgba(37,99,235,0.3)] backdrop-blur-md text-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-amber-500/30 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-400 animate-ping" />
          <h2 className="text-sm md:text-lg font-extrabold uppercase tracking-wider text-amber-300">
            ❖ FASTEST FINGER FIRST — SPEED SELECTION
          </h2>
        </div>
        <span className="text-[11px] bg-blue-950 border border-cyan-400/50 px-3 py-1 rounded-full text-cyan-200 font-bold">
          Arrange in Correct Sequence (1 → 4)
        </span>
      </div>

      {/* Question Prompt */}
      <div className="bg-[#04081c] border-2 border-amber-400/50 rounded-2xl p-4 text-center mb-5 shadow-inner">
        <p className="text-base md:text-xl font-semibold text-gray-100 leading-relaxed">
          {question.question}
        </p>
      </div>

      {/* Target Ordering Slots (1 to 4) */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] uppercase tracking-wider text-cyan-300 font-bold">
            {hasSubmitted ? 'Your Locked Sequence:' : 'Ordered Slots (1 to 4):'}
          </span>
          {!hasSubmitted && !isLocked && currentSlots.some((s) => s !== null) && (
            <button
              type="button"
              onClick={handleResetSlots}
              className="text-[11px] text-red-300 hover:text-red-200 flex items-center gap-1 font-semibold transition"
            >
              <RotateCcw className="w-3 h-3" /> Clear All
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          {[0, 1, 2, 3].map((slotIdx) => {
            const placedKey = effectiveOrder[slotIdx];
            const itemText = placedKey ? question.items[placedKey] : null;

            return (
              <motion.div
                key={slotIdx}
                layout
                className={`relative rounded-xl border-2 p-3 flex flex-col justify-between min-h-[90px] transition ${
                  placedKey
                    ? 'bg-gradient-to-b from-[#0f2252] to-[#081333] border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                    : 'bg-[#020517] border-dashed border-gray-700'
                }`}
              >
                {/* Slot index indicator */}
                <div className="flex items-center justify-between mb-1">
                  <span className="w-6 h-6 rounded-md bg-amber-500/20 border border-amber-400 text-amber-300 text-xs font-extrabold flex items-center justify-center">
                    {slotIdx + 1}
                  </span>

                  {placedKey && !hasSubmitted && !isLocked && (
                    <div className="flex items-center gap-1">
                      {slotIdx > 0 && (
                        <button
                          type="button"
                          onClick={() => handleMoveUp(slotIdx)}
                          className="p-1 hover:bg-white/20 rounded text-gray-300 hover:text-white"
                          title="Move left/up"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {slotIdx < 3 && (
                        <button
                          type="button"
                          onClick={() => handleMoveDown(slotIdx)}
                          className="p-1 hover:bg-white/20 rounded text-gray-300 hover:text-white"
                          title="Move right/down"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleClearSlot(slotIdx)}
                        className="text-[10px] text-red-400 hover:text-red-200 ml-1 font-bold"
                        title="Remove"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>

                {/* Placed Content */}
                {placedKey ? (
                  <div className="my-auto">
                    <span className="text-amber-400 font-extrabold text-xs block">
                      ❖ {placedKey}.
                    </span>
                    <span className="text-white text-xs md:text-sm font-semibold line-clamp-2 leading-snug">
                      {itemText}
                    </span>
                  </div>
                ) : (
                  <span className="text-gray-500 text-xs italic m-auto text-center">
                    Tap option below
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Available Items Pool (Below) */}
      {!hasSubmitted && !isLocked && (
        <div className="mb-5">
          <span className="text-[11px] uppercase tracking-wider text-gray-400 font-bold block mb-2">
            Tap to Assign into Sequence:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(['A', 'B', 'C', 'D'] as OptionKey[]).map((optKey) => {
              const isUsed = currentSlots.includes(optKey);
              return (
                <button
                  key={optKey}
                  type="button"
                  disabled={isUsed}
                  onClick={() => handleSelectOption(optKey)}
                  className={`group rounded-xl border-2 p-3 text-left flex items-center gap-3 transition ${
                    isUsed
                      ? 'opacity-30 border-gray-800 bg-gray-900/40 cursor-not-allowed'
                      : 'bg-gradient-to-r from-[#0a153d] to-[#050c26] border-amber-500/60 hover:border-amber-300 hover:scale-[1.01] shadow cursor-pointer'
                  }`}
                >
                  <div className="w-7 h-7 rounded-lg bg-blue-950 border border-amber-400 text-amber-300 flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {optKey}
                  </div>
                  <span className="text-xs md:text-sm text-gray-200 font-medium group-hover:text-white leading-snug">
                    {question.items[optKey]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Confirmation & Lock Button */}
      {!hasSubmitted && !isLocked && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-amber-500/30">
          <span className="text-xs text-gray-400 italic">
            {isComplete ? 'All 4 options placed. Review and lock your final sequence.' : 'Place all 4 items to unlock submission.'}
          </span>
          <button
            type="button"
            disabled={!isComplete}
            onClick={handleSubmit}
            className={`flex items-center gap-2 px-8 py-3 rounded-2xl font-extrabold text-xs md:text-sm uppercase tracking-wider transition shadow-xl ${
              isComplete
                ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-black hover:scale-102 shadow-[0_0_25px_rgba(245,158,11,0.6)] cursor-pointer'
                : 'bg-gray-800 text-gray-500 border border-gray-700 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4 stroke-[2.5]" />
            <span>CONFIRM & LOCK SEQUENCE</span>
          </button>
        </div>
      )}

      {/* Submission Confirmation Banner */}
      {hasSubmitted && (
        <div className="p-4 bg-gradient-to-r from-blue-950 to-indigo-950 border-2 border-cyan-400 rounded-2xl text-center shadow-[0_0_30px_rgba(56,189,248,0.3)]">
          <div className="flex items-center justify-center gap-2 text-cyan-300 font-extrabold text-sm md:text-base uppercase tracking-wider mb-1">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <span>SEQUENCE LOCKED ON BROADCAST SERVER</span>
          </div>
          <p className="text-xs text-gray-300 font-mono">
            Recorded Time: <strong className="text-amber-300">{((timeTakenMs || 0) / 1000).toFixed(3)}s</strong> • Awaiting Host Announcement
          </p>
        </div>
      )}
    </div>
  );
};
