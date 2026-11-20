// src/components/QuestionPanel.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { BilingualText } from './BilingualText';

interface QuestionPanelProps {
  questionNumber: number;
  category: string;
  difficulty: string;
  questionText: string;
  hindiQuestionText?: string;
  isHostPreview?: boolean;
}

export const QuestionPanel: React.FC<QuestionPanelProps> = ({
  questionNumber,
  category,
  difficulty,
  questionText,
  hindiQuestionText,
  isHostPreview = false,
}) => {
  return (
    <div className={`relative w-full max-w-4xl mx-auto z-20 ${isHostPreview ? 'my-1 px-1.5' : 'my-2 md:my-3 px-2 md:px-4'}`}>
      {/* Symmetrical Horizontal Broadcast Stage Connector Beam */}
      <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent z-0 opacity-80 pointer-events-none" />

      {/* Main Beveled Broadcast Question Frame */}
      <motion.div
        key={questionText}
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className={`relative z-10 bg-gradient-to-b from-[#0e1942] via-[#08102d] to-[#04081c] border-2 border-amber-400/90 rounded-2xl shadow-[0_4px_30px_rgba(245,158,11,0.3)] text-center overflow-hidden ${
          isHostPreview ? 'px-3 py-2 md:py-2.5' : 'px-4 md:px-8 py-3.5 md:py-5'
        }`}
      >
        {/* Subtle Overhead Stage Rim Highlight */}
        <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-200 to-transparent" />

        {/* Top Broadcast Telemetry Pill Row */}
        <div className={`flex items-center justify-between gap-2 font-bold tracking-wider uppercase ${isHostPreview ? 'mb-1 text-[9px]' : 'mb-2 text-[10px] md:text-xs'}`}>
          <span className="bg-[#04081c] border border-amber-400/70 text-amber-300 px-2.5 py-0.2 rounded-full shadow">
            ❖ QUESTION {questionNumber} OF 5
          </span>

          <span className="bg-blue-950/80 border border-cyan-400/50 px-2.5 py-0.2 rounded-full text-cyan-200 truncate max-w-[180px]">
            {category}
          </span>

          <span className="bg-[#060c29] border border-cyan-500/30 px-2 py-0.2 rounded-full text-cyan-200 hidden sm:inline font-mono">
            LEVEL: {difficulty.replace('_', ' ')}
          </span>
        </div>

        {/* Question Text */}
        <p className={`text-white font-medium tracking-wide drop-shadow-md select-text leading-snug ${
          isHostPreview ? 'text-xs md:text-sm lg:text-base' : 'text-base md:text-xl lg:text-2xl leading-relaxed'
        }`}>
          <BilingualText english={questionText} hindi={hindiQuestionText} />
        </p>

        {/* Symmetrical Left and Right Diamond Accents */}
        <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-700 rotate-45 border border-white/60 shadow-lg" />
        <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-700 rotate-45 border border-white/60 shadow-lg" />
      </motion.div>
    </div>
  );
};
