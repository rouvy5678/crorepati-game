// src/components/CircularTimer.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface CircularTimerProps {
  secondsRemaining: number;
  totalSeconds?: number;
  isActive: boolean;
  size?: number;
}

export const CircularTimer: React.FC<CircularTimerProps> = ({
  secondsRemaining,
  totalSeconds = 45,
  isActive,
  size = 90,
}) => {
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const displaySeconds = Math.max(0, secondsRemaining);
  const progress = Math.max(0, Math.min(1, displaySeconds / totalSeconds));
  const strokeDashoffset = circumference - progress * circumference;

  let strokeColor = '#38bdf8'; // Cyan
  let textColor = 'text-cyan-300';
  let glowColor = 'rgba(56, 189, 248, 0.4)';

  if (displaySeconds === 0) {
    strokeColor = '#ef4444'; // Red
    textColor = 'text-red-500 font-extrabold';
    glowColor = 'rgba(239, 68, 68, 0.9)';
  } else if (displaySeconds <= 5) {
    strokeColor = '#ef4444'; // Red
    textColor = 'text-red-400 animate-pulse';
    glowColor = 'rgba(239, 68, 68, 0.8)';
  } else if (displaySeconds <= 15) {
    strokeColor = '#f59e0b'; // Amber
    textColor = 'text-amber-400';
    glowColor = 'rgba(245, 158, 11, 0.5)';
  }

  return (
    <div
      className="relative flex items-center justify-center rounded-full bg-gradient-to-b from-[#090e2b] to-[#030617] border-2 border-amber-500/60 shadow-2xl"
      role="timer"
      aria-label={`${displaySeconds} seconds remaining`}
      style={{
        width: size,
        height: size,
        boxShadow: `0 0 25px ${glowColor}`,
      }}
    >
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#1e293b"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Animated countdown stroke */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          initial={false}
          animate={{ strokeDashoffset }}
          transition={{ duration: isActive ? 0.95 : 0, ease: 'linear' }}
        />
      </svg>

      {/* Center Countdown Display */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-mono text-2xl md:text-3xl font-extrabold tracking-tighter ${textColor}`}>
          {displaySeconds < 10 ? `0${displaySeconds}` : displaySeconds}
        </span>
        <span className="text-[8px] md:text-[9px] uppercase tracking-wider text-gray-400 font-bold -mt-1">
          {displaySeconds === 0 ? 'OVER' : 'SEC'}
        </span>
      </div>
    </div>
  );
};
