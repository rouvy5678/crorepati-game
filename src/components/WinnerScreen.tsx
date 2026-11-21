// src/components/WinnerScreen.tsx
'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Contestant } from '@/types/game';
import confetti from 'canvas-confetti';
import { Trophy, Award, Download, RotateCcw, Medal, CheckCircle, Crown } from 'lucide-react';
import { audioManager } from '@/utils/audioManager';

interface WinnerScreenProps {
  contestants: Contestant[];
  onRestartShow: () => void;
}

export const WinnerScreen: React.FC<WinnerScreenProps> = ({
  contestants,
  onRestartShow,
}) => {
  // Fire celebratory fireworks confetti on mount
  useEffect(() => {
    audioManager.resume();
    audioManager.play('final_winner');
    const duration = 4.5 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 65,
        origin: { x: 0 },
        colors: ['#f59e0b', '#eab308', '#38bdf8', '#10b981'],
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 65,
        origin: { x: 1 },
        colors: ['#f59e0b', '#eab308', '#38bdf8', '#10b981'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  // Sort contestants by score desc
  const ranked = [...contestants].sort((a, b) => b.score - a.score);
  const champion = ranked[0];

  const handleExportCSV = () => {
    const headers = 'Rank,ID,Name,Group,AssignedSet,QuestionsCompleted,Score,Status\n';
    const rows = ranked
      .map(
        (c, i) =>
          `${i + 1},${c.id},"${c.name}",${c.group},${c.assigned_set},${c.questions_completed},${c.score},${c.status}`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'kbc_crorepati_final_results.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div
      className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-between text-white"
      style={{
        background: 'radial-gradient(circle at 50% 25%, #0c1d5c 0%, #060f33 60%, #020514 100%)',
      }}
    >
      {/* Top Victory Header with Official Show Logo */}
      <div className="text-center my-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative w-28 h-28 mx-auto rounded-full bg-gradient-to-b from-amber-400 via-yellow-600 to-amber-700 p-1 mb-3 shadow-xl overflow-hidden border border-amber-300/40"
        >
          <div className="w-full h-full bg-[#04081c] rounded-full flex items-center justify-center p-1.5 border border-white/10">
            <Image
              src="/assets/brand/crorepati-logo-transparent.png"
              alt="Crorepati Champion Emblem"
              width={100}
              height={100}
              priority
              className="object-contain w-full h-full drop-shadow"
            />
          </div>
        </motion.div>

        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-[0.1em] text-gold-gradient drop-shadow-md">
          CROREPATI GRAND FINALE
        </h1>
        <p className="text-xs md:text-sm text-cyan-300 tracking-wider font-mono mt-1">
          ALL 20 CONTESTANTS COMPLETED • TOURNAMENT FINAL LEADERBOARD
        </p>
      </div>

      {/* Champion Podium Spotlight */}
      {champion && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="w-full max-w-2xl bg-[#060c29] border-2 border-amber-500/80 rounded-2xl p-6 text-center shadow-xl my-4 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 bg-amber-400 text-slate-950 font-bold text-xs px-3.5 py-1 rounded-bl-lg shadow flex items-center gap-1">
            <Crown className="w-3.5 h-3.5 text-amber-900" />
            <span>TOURNAMENT CHAMPION</span>
          </div>

          <Medal className="w-8 h-8 text-amber-400 mx-auto mb-2" />
          <h2 className="text-2xl md:text-4xl font-extrabold text-white mb-1">
            {champion.name}
          </h2>
          <p className="text-xs text-amber-300 font-mono mb-3">
            {champion.id} • Group {champion.group} • Set {champion.assigned_set}
          </p>

          <div className="inline-block bg-[#030617] border border-amber-500/40 px-6 py-2.5 rounded-xl shadow-inner">
            <span className="text-xs text-slate-400 uppercase tracking-widest block font-medium">
              Total Virtual Winnings
            </span>
            <span className="text-3xl md:text-5xl font-black font-mono tabular-nums text-gold-gradient block">
              ₹{champion.score.toLocaleString()}
            </span>
          </div>
        </motion.div>
      )}

      {/* Complete 20-Contestant Final Leaderboard */}
      <div className="w-full max-w-4xl bg-[#060c29] border border-amber-500/40 rounded-2xl p-4 md:p-6 shadow-xl my-4 flex-1 flex flex-col justify-between">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-amber-500/25">
          <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" /> Complete Tournament Rankings (20 Guests)
          </h3>
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 bg-[#0a1438] hover:bg-[#0f1d52] border border-cyan-400/50 text-cyan-200 text-xs font-semibold px-3 py-1.5 rounded-lg shadow transition"
          >
            <Download className="w-4 h-4 text-cyan-400" /> Export CSV Report
          </button>
        </div>

        <div className="overflow-y-auto max-h-72 space-y-1.5 pr-1">
          {ranked.map((c, idx) => (
            <div
              key={c.id}
              className={`flex items-center justify-between px-3.5 py-2 rounded-xl border text-xs md:text-sm ${
                idx === 0
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                  : idx === 1
                  ? 'bg-slate-700/30 border-slate-400 text-slate-200 font-semibold'
                  : idx === 2
                  ? 'bg-amber-900/30 border-amber-700 text-amber-300 font-semibold'
                  : 'bg-black/30 border-white/5 text-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-6 font-mono font-extrabold text-amber-400">
                  #{idx + 1}
                </span>
                <div>
                  <span className="font-bold text-white block">{c.name}</span>
                  <span className="text-[10px] text-gray-400 font-mono">
                    {c.id} • Group {c.group} • {c.questions_completed}/7 Answered
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="font-mono font-extrabold text-emerald-400 text-base md:text-lg block">
                  ₹{c.score.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="flex items-center gap-4 my-4">
        <button
          type="button"
          onClick={onRestartShow}
          className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm px-6 py-2.5 rounded-lg shadow transition"
        >
          <RotateCcw className="w-4 h-4 stroke-[2.5]" />
          <span>Start New Show Session</span>
        </button>
      </div>
    </div>
  );
};
