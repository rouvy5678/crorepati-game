// src/components/AnswerOption.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { OptionKey } from '@/types/game';
import { Check, X, Lock } from 'lucide-react';
import { BilingualText } from './BilingualText';

interface AnswerOptionProps {
  optionKey: OptionKey;
  text: string;
  textHindi?: string;
  index: number;
  isSelected: boolean;
  isLocked: boolean;
  isRevealed: boolean;
  isCorrect?: boolean;
  isHost?: boolean;
  canSelect?: boolean;
  isHostPreview?: boolean;
  isEliminated?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export const AnswerOption: React.FC<AnswerOptionProps> = ({
  optionKey,
  text,
  textHindi,
  index,
  isSelected,
  isLocked,
  isRevealed,
  isCorrect = false,
  isHost = false,
  canSelect = false,
  isHostPreview = false,
  isEliminated = false,
  disabled = false,
  onClick,
}) => {
  // 50:50 Lifeline Elimination State: subtle ghosted plate
  if (isEliminated) {
    return (
      <div className={`relative w-full opacity-10 pointer-events-none select-none px-1 ${isHostPreview ? 'my-0.5' : 'my-1 md:my-1.5'}`}>
        <div className={`rounded-xl border border-gray-800 bg-[#020512] flex items-center px-4 ${isHostPreview ? 'h-9 md:h-10' : 'h-12 md:h-14'}`} />
      </div>
    );
  }

  // Base state styling
  let outerBorder = 'border-amber-500/60 hover:border-amber-300';
  let innerBg = 'bg-gradient-to-r from-[#070e28] via-[#0b1640] to-[#070e28]';
  let glowStyle = 'shadow-[0_2px_15px_rgba(0,0,0,0.6)]';
  let badgeClass = 'bg-[#04081c] border-amber-400/80 text-amber-300';
  let textClass = 'text-gray-100 group-hover:text-white';

  // 1. Host-Only Private Answer Verification State (ALWAYS VISIBLE TO HOST)
  if (isHost) {
    if (isCorrect) {
      outerBorder = 'border-emerald-400 ring-2 ring-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.5)]';
      innerBg = 'bg-gradient-to-r from-[#032e1c] via-[#043d26] to-[#032e1c]';
      glowStyle = 'shadow-[0_0_15px_rgba(16,185,129,0.4)]';
      badgeClass = 'bg-emerald-500 border-white text-white font-black shadow-md';
      textClass = 'text-emerald-100 font-bold';
    } else if (isSelected && isLocked) {
      outerBorder = 'border-red-500 ring-2 ring-red-500/80 shadow';
      innerBg = 'bg-[#290508]';
      badgeClass = 'bg-red-600 border-white text-white font-bold';
      textClass = 'text-red-100 font-medium';
    } else if (isSelected) {
      outerBorder = 'border-amber-400 ring-1 ring-amber-400/80 shadow';
      innerBg = 'bg-[#3b2005]';
      badgeClass = 'bg-amber-500 border-white text-black font-bold';
      textClass = 'text-amber-100 font-medium';
    }
  }
  // 2. Guest view stays neutral until the host reveals the result.
  else {
    if (isRevealed && isCorrect) {
      outerBorder = 'border-emerald-400 ring-2 ring-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.45)]';
      innerBg = 'bg-gradient-to-r from-[#032e1c] via-[#043d26] to-[#032e1c]';
      glowStyle = 'shadow-[0_0_15px_rgba(16,185,129,0.35)]';
      badgeClass = 'bg-emerald-500 border-white text-white font-black shadow-md';
      textClass = 'text-emerald-100 font-bold';
    } else if (isRevealed && isSelected && !isCorrect) {
      outerBorder = 'border-red-500 ring-2 ring-red-500/80 shadow';
      innerBg = 'bg-[#290508]';
      badgeClass = 'bg-red-600 border-white text-white font-bold';
      textClass = 'text-red-100 font-medium';
    } else if (isSelected) {
      outerBorder = 'border-amber-400 ring-2 ring-amber-400/70 shadow-[0_0_20px_rgba(245,158,11,0.5)]';
      innerBg = 'bg-gradient-to-r from-[#211804] via-[#382607] to-[#211804]';
      glowStyle = 'shadow-md';
      badgeClass = 'bg-amber-400 border-white text-slate-950 font-black';
      textClass = 'text-amber-100 font-bold';
    }
  }

  return (
    <div className={`relative w-full px-1 z-10 ${isHostPreview ? 'my-0.5' : 'my-1 md:my-1.5'}`}>
      {/* Symmetrical Broadcast Horizontal Stage Connector Line */}
      <div
        className={`absolute top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-blue-400/40 via-cyan-400/60 to-transparent pointer-events-none z-0 ${
          index % 2 === 0 ? '-left-6 right-0' : '-right-6 left-0'
        }`}
      />

      {/* Main Interactive Option Plate (Non-interactive for Guest!) */}
      <motion.button
        type="button"
        disabled={(!isHost && !canSelect) || disabled || isLocked}
        onClick={onClick}
        whileHover={(isHost || canSelect) && !disabled && !isLocked ? { scale: 1.015 } : undefined}
        whileTap={(isHost || canSelect) && !disabled && !isLocked ? { scale: 0.985 } : undefined}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className={`group relative w-full text-left rounded-xl border-2 ${outerBorder} ${innerBg} ${glowStyle} transition-all duration-200 overflow-hidden flex items-center justify-between z-10 ${
          (isHost || canSelect) ? 'cursor-pointer' : 'cursor-default pointer-events-none'
        } ${isHostPreview ? 'px-2 py-1 md:py-1.5 min-h-[36px]' : 'px-3 md:px-4 py-2.5 md:py-3.5 min-h-[50px]'}`}
      >
        {/* Subtle Top Metallic Glint Line */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent" />

        {/* Left Side: Diamond Bullet & Option Key */}
        <div className="flex items-center gap-1.5 md:gap-2 flex-1 min-w-0 pr-1.5">
          {/* Authentic KBC Diamond Bullet and Key Badge */}
          <div
            className={`rounded-lg border-2 ${badgeClass} flex items-center justify-center font-extrabold shadow-md transition-colors duration-200 flex-shrink-0 ${
              isHostPreview ? 'w-5 h-5 text-[11px]' : 'w-7 h-7 md:w-8 md:h-8 text-xs md:text-sm'
            }`}
          >
            {optionKey}
          </div>

          {/* Option Text with Diamond bullet prefix */}
          <span className={`flex min-w-0 items-start gap-1 tracking-wide leading-snug whitespace-normal break-words ${textClass} ${
            isHostPreview ? 'text-[11px] md:text-xs font-semibold' : 'text-xs md:text-base'
          }`}>
            <span className="shrink-0 text-amber-400 font-bold">❖</span>
            <BilingualText english={text} hindi={textHindi} hindiClassName="text-[0.9em]" />
          </span>
        </div>

        {/* Right Side: Status Icons (Checkmark / Lock / Cross) */}
        <div className="flex-shrink-0 pl-1">
          {/* Host Private Correct Answer Indicator */}
          {isHost && isCorrect && (
            <span className="flex items-center gap-1 text-[9px] md:text-[10px] font-black text-white bg-emerald-600 border border-emerald-300 px-2 py-0.5 rounded shadow">
              <Check className="w-3 h-3 stroke-[3]" /> CORRECT ANSWER ✓
            </span>
          )}

          {/* Host Indicator for Guest's Wrong Selection */}
          {isHost && !isCorrect && isSelected && isLocked && (
            <span className="flex items-center gap-1 text-[9px] md:text-[10px] font-black text-red-100 bg-red-700 border border-red-400 px-2 py-0.5 rounded shadow">
              <X className="w-3 h-3 stroke-[3]" /> GUEST WRONG ✗
            </span>
          )}

          {/* Host Indicator for Selected but Not Yet Locked */}
          {isHost && !isCorrect && isSelected && !isLocked && (
            <span className="flex items-center gap-1 text-[9px] font-medium text-amber-200 bg-amber-900/80 border border-amber-400 px-1.5 py-0.5 rounded">
              PICKED
            </span>
          )}

          {!isHost && isRevealed && isCorrect && (
            <span className="flex items-center gap-1 text-[10px] md:text-[11px] font-black text-white bg-emerald-600 border border-emerald-300 px-2.5 py-0.5 rounded shadow">
              <Check className="w-3 h-3 stroke-[3]" /> CORRECT ANSWER
            </span>
          )}

          {!isHost && isRevealed && isSelected && !isCorrect && (
            <span className="flex items-center gap-1 text-[10px] md:text-[11px] font-black text-red-100 bg-red-700 border border-red-400 px-2.5 py-0.5 rounded shadow">
              <X className="w-3 h-3 stroke-[3]" /> YOUR ANSWER
            </span>
          )}

          {/* Before reveal, guest sees selection status only. */}
          {!isHost && !isRevealed && isSelected && (
            <span className="flex items-center gap-1 text-[10px] md:text-[11px] font-black text-slate-950 bg-amber-400 px-2.5 py-0.5 rounded shadow">
              <Lock className="w-3 h-3 stroke-[3]" /> {isLocked ? 'ANSWER LOCKED BY HOST' : 'SELECTED BY HOST'}
            </span>
          )}
        </div>
      </motion.button>
    </div>
  );
};
