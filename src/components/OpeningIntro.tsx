// src/components/OpeningIntro.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { audioManager } from '@/utils/audioManager';
import questionBank from '@/data/questions.json';
import fffQuestionBank from '@/data/fffQuestions.json';

interface OpeningIntroProps {
  onComplete: () => void;
}

export function OpeningIntro({ onComplete }: OpeningIntroProps) {
  // Phase sequence: 0: DARK, 1: LIGHTS_ON, 2: LOGO_REVEAL, 3: GOLD_SWEEP, 4: TITLE_REVEAL, 5: FINISHED
  const [phase, setPhase] = useState<number>(0);

  useEffect(() => {
    // Progressive choreography timing
    const t0 = setTimeout(() => {
      try {
        audioManager.init();
        audioManager.resume();
        audioManager.play('intro');
      } catch {}
      setPhase(1); // Lights activate
    }, 400);

    const t1 = setTimeout(() => setPhase(2), 1100); // Circular stage & logo reveal
    const t2 = setTimeout(() => setPhase(3), 2000); // Gold light sweep across emblem
    const t3 = setTimeout(() => setPhase(4), 2800); // Title typography reveal
    const t4 = setTimeout(() => {
      setPhase(5);
      onComplete();
    }, 5600); // Transition into main broadcast homepage

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  const handleSkip = () => {
    try {
      audioManager.stop('intro');
    } catch {}
    setPhase(5);
    onComplete();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center select-none overflow-hidden bg-[#020514]"
      style={{
        background: 'radial-gradient(circle at 50% 50%, #081238 0%, #040924 50%, #020514 100%)',
      }}
    >
      {/* Top Skip Button (Instant access, accessible within 16ms) */}
      <div className="absolute top-6 right-6 z-50">
        <button
          type="button"
          onClick={handleSkip}
          className="group flex items-center gap-2 px-4 py-2 rounded-full bg-[#060f33]/90 hover:bg-[#0c1d5c] border border-amber-400/40 hover:border-amber-400 text-amber-200 text-xs font-mono font-bold tracking-widest uppercase transition-all shadow-lg active:scale-95 cursor-pointer"
        >
          <span>Skip Intro</span>
          <span className="text-amber-400">❖</span>
        </button>
      </div>

      {/* Atmospheric Television Studio Stage Architecture */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Overhead Spotlights with progressive activation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: phase >= 1 ? 0.35 : 0 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="absolute -top-40 left-1/4 w-[600px] h-[900px] bg-gradient-to-b from-blue-600/30 via-blue-900/10 to-transparent blur-3xl transform -rotate-15"
        />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: phase >= 1 ? 0.25 : 0 }}
          transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
          className="absolute -top-40 right-1/4 w-[600px] h-[900px] bg-gradient-to-b from-amber-500/25 via-amber-900/10 to-transparent blur-3xl transform rotate-15"
        />

        {/* Concentric Television Studio Floor Rings (SVG) */}
        <motion.svg
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{
            opacity: phase >= 1 ? 0.45 : 0,
            scale: phase >= 1 ? 1 : 0.85,
          }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] pointer-events-none"
          viewBox="0 0 900 900"
          fill="none"
        >
          <circle cx="450" cy="450" r="420" stroke="#1d4ed8" strokeWidth="1.5" strokeDasharray="10 10" />
          <circle cx="450" cy="450" r="360" stroke="#0284c7" strokeWidth="2" />
          <circle cx="450" cy="450" r="300" stroke="#d97706" strokeWidth="2" strokeDasharray="6 6" />
          <circle cx="450" cy="450" r="240" stroke="#d4af37" strokeWidth="2.5" />
          <circle cx="450" cy="450" r="180" stroke="#00d2ff" strokeWidth="1.5" />
          {/* 12 Radiant Floor Lighting Beams */}
          {[...Array(12)].map((_, i) => (
            <line
              key={i}
              x1="450"
              y1="450"
              x2={450 + 420 * Math.cos((i * 30 * Math.PI) / 180)}
              y2={450 + 420 * Math.sin((i * 30 * Math.PI) / 180)}
              stroke="#1d4ed8"
              strokeWidth="1"
              opacity="0.3"
            />
          ))}
        </motion.svg>
      </div>

      {/* Main Television Center Stage */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 max-w-2xl">
        {/* Supplied Official Crorepati Logo Reveal with Metallic Sweep */}
        <motion.div
          initial={{ scale: 0.75, opacity: 0 }}
          animate={{
            scale: phase >= 2 ? 1 : 0.75,
            opacity: phase >= 2 ? 1 : 0,
          }}
          transition={{ type: 'spring', damping: 22, stiffness: 100, mass: 1 }}
          className="relative mb-6"
        >
          {/* Golden TV Bezel & Supplied Logo */}
          <div className="relative w-44 h-44 md:w-56 md:h-56 rounded-full p-1.5 bg-gradient-to-b from-[#f3d179] via-[#d4af37] to-[#926c15] shadow-[0_0_50px_rgba(212,175,55,0.35)] border border-amber-300/50 overflow-hidden">
            <div className="w-full h-full rounded-full bg-[#03071e] p-2 flex items-center justify-center overflow-hidden border border-white/20 relative">
              <Image
                src="/assets/brand/crorepati-logo-transparent.png"
                alt="Kaun Banega Crorepati Official Logo"
                width={220}
                height={220}
                priority
                className="object-contain w-full h-full drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]"
              />

              {/* Dynamic Metallic Light Sweep across the Logo */}
              {phase >= 3 && (
                <div
                  className="absolute inset-0 pointer-events-none animate-gold-sweep"
                  style={{
                    background:
                      'linear-gradient(105deg, transparent 20%, rgba(254, 249, 238, 0.45) 50%, transparent 80%)',
                    width: '60%',
                    height: '200%',
                    top: '-50%',
                  }}
                />
              )}
            </div>
          </div>
        </motion.div>

        {/* Title Typography Reveal with Apple-Quality Deceleration */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{
            opacity: phase >= 4 ? 1 : 0,
            y: phase >= 4 ? 0 : 24,
          }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center"
        >
          {/* Show Sub-badge */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-amber-400 font-serif text-sm">❖</span>
            <span className="text-xs md:text-sm font-mono uppercase tracking-[0.2em] text-cyan-300 font-bold">
              INDIAN TELEVISION QUIZ SHOW
            </span>
            <span className="text-amber-400 font-serif text-sm">❖</span>
          </div>

          {/* Majestic Display Title in Pure Gold Gradient Typography */}
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-[0.12em] text-gold-gradient drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)] mb-2">
            CROREPATI
          </h1>

          <p className="text-xs md:text-sm font-mono tracking-widest text-slate-300 uppercase">
            20 CONTESTANTS • 4 FFF GROUPS • {questionBank.length} HOT SEAT QUESTIONS • {fffQuestionBank.length} FFF SEQUENCES • 2 LIFELINES
          </p>
        </motion.div>

        {/* Status Indicator Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: phase >= 2 ? 1 : 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mt-8 flex items-center gap-2.5 bg-[#060f33]/90 border border-cyan-500/30 px-4 py-1.5 rounded-full shadow"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-beacon" />
          <span className="text-[11px] font-mono tracking-wider text-cyan-200 uppercase font-medium">
            BROADCAST STAGE READY
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
}
