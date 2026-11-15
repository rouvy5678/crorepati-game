// src/components/LifelineControls.tsx
'use client';

import React from 'react';
import { Phone, Split } from 'lucide-react';

interface LifelineControlsProps {
  fiftyFiftyUsed: boolean;
  phoneFriendUsed: boolean;
  isHost?: boolean;
  onUse5050?: () => void;
  onUsePhoneFriend?: () => void;
  disabled?: boolean;
}

export const LifelineControls: React.FC<LifelineControlsProps> = ({
  fiftyFiftyUsed,
  phoneFriendUsed,
  isHost = false,
  onUse5050,
  onUsePhoneFriend,
  disabled = false,
}) => {
  return (
    <div className="flex items-center gap-3 md:gap-4 bg-gradient-to-b from-[#091238]/90 to-[#030617]/90 border border-amber-500/40 rounded-2xl px-4 py-2.5 shadow-xl backdrop-blur-md">
      <span className="hidden sm:inline text-xs font-bold text-amber-400 uppercase tracking-widest mr-1">
        ❖ Lifelines:
      </span>

      {/* Lifeline 1: 50:50 */}
      <button
        type="button"
        disabled={fiftyFiftyUsed || disabled || !isHost}
        onClick={onUse5050}
        title="50:50 Lifeline (Removes two wrong options)"
        className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs md:text-sm border transition-all ${
          fiftyFiftyUsed
            ? 'bg-slate-900/60 border-slate-700/60 text-slate-500 line-through cursor-not-allowed opacity-50'
            : isHost
            ? 'bg-[#081545] hover:bg-[#0c1d5c] border-amber-400 text-amber-300 shadow-[0_0_15px_rgba(212,175,55,0.3)] cursor-pointer active:scale-95'
            : 'bg-[#060f33] border-amber-400/50 text-amber-200 cursor-default'
        }`}
      >
        <Split className="w-4 h-4 text-amber-400" />
        <span>50 : 50</span>
        {fiftyFiftyUsed && (
          <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[9px] px-1.5 py-0.2 rounded-full font-bold">
            USED
          </span>
        )}
      </button>

      {/* Lifeline 2: Call A Friend */}
      <button
        type="button"
        disabled={phoneFriendUsed || disabled || !isHost}
        onClick={onUsePhoneFriend}
        title="Call a Friend Lifeline (30s telephone consultation)"
        className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs md:text-sm border transition-all ${
          phoneFriendUsed
            ? 'bg-slate-900/60 border-slate-700/60 text-slate-500 line-through cursor-not-allowed opacity-50'
            : isHost
            ? 'bg-[#081545] hover:bg-[#0c1d5c] border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(0,210,255,0.3)] cursor-pointer active:scale-95'
            : 'bg-[#060f33] border-cyan-400/50 text-cyan-200 cursor-default'
        }`}
      >
        <Phone className="w-4 h-4 text-amber-400" />
        <span>CALL A FRIEND</span>
        {phoneFriendUsed && (
          <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[9px] px-1.5 py-0.2 rounded-full font-bold">
            USED
          </span>
        )}
      </button>

      {!isHost && (
        <span className="text-[10px] text-gray-400 italic hidden md:inline ml-1">
          (Controlled by Host on hot seat)
        </span>
      )}
    </div>
  );
};
