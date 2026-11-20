// src/components/PrizeLadder.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { DEFAULT_PRIZE_LADDER } from '@/data/initialContestants';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';

interface PrizeLadderProps {
  currentQuestionIndex: number; // 0 to 4
  compact?: boolean;
}

export const PrizeLadder: React.FC<PrizeLadderProps> = ({
  currentQuestionIndex,
  compact = false,
}) => {
  // Ladder displayed top to bottom (Q7 to Q1)
  const reversedLadder = [...DEFAULT_PRIZE_LADDER].reverse();

  return (
    <div
      className={`bg-gradient-to-b from-[#0a0f2b]/95 to-[#040618]/95 border-2 border-amber-500/50 rounded-2xl p-3 shadow-2xl backdrop-blur-md ${
        compact ? 'w-full max-w-xs' : 'w-64'
      }`}
    >
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-amber-500/25 text-xs font-bold text-amber-400 uppercase tracking-wider">
        <span>❖ Prize Ladder</span>
        <span className="text-[10px] text-cyan-300 font-mono">Safe Milestones</span>
      </div>

      <div className="space-y-1">
        {reversedLadder.map((tier) => {
          const isCurrent = tier.level === currentQuestionIndex + 1;
          const isPassed = tier.level < currentQuestionIndex + 1;

          let rowBg = 'bg-[#060c29]/70 text-slate-300 border border-transparent';
          let textColor = 'text-slate-300';
          let amountColor = 'text-amber-300/80';

          if (isCurrent) {
            rowBg =
              'bg-amber-400 text-slate-950 font-bold border border-white/60 shadow';
            textColor = 'text-slate-950';
            amountColor = 'text-slate-950 font-bold';
          } else if (isPassed) {
            rowBg = 'bg-[#040c24] text-emerald-400 border border-emerald-500/30';
            textColor = 'text-emerald-400';
            amountColor = 'text-emerald-300';
          } else if (tier.is_safe_haven) {
            rowBg = 'bg-[#061230] border border-cyan-500/30';
            textColor = 'text-cyan-300';
            amountColor = 'text-cyan-200 font-semibold';
          }

          return (
            <div
              key={tier.level}
              className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs md:text-sm transition-all duration-150 ${rowBg}`}
            >
              <div className="flex items-center gap-1.5">
                <span className="w-4 text-right font-mono font-bold tabular-nums">{tier.level}</span>
                <span className="text-amber-400 font-bold">❖</span>
                {tier.is_safe_haven && (
                  <ShieldCheck
                    className={`w-3.5 h-3.5 ${
                      isCurrent ? 'text-slate-950' : isPassed ? 'text-emerald-400' : 'text-cyan-400'
                    }`}
                  />
                )}
                {isPassed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              </div>

              <span className={`font-mono font-bold tabular-nums tracking-tight ${amountColor}`}>
                {tier.formatted}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
