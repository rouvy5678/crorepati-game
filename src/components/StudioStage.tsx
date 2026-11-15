// src/components/StudioStage.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface StudioStageProps {
  children?: React.ReactNode;
  activePhase?: string;
  isHostPreview?: boolean;
}

export const StudioStage: React.FC<StudioStageProps> = ({
  children,
  activePhase,
  isHostPreview = false,
}) => {
  return (
    <div
      className={`relative w-full h-full select-none bg-[#020617] ${
        isHostPreview ? 'rounded-xl border border-blue-900/60 shadow-2xl overflow-y-auto overflow-x-hidden' : 'min-h-0 flex-1 overflow-hidden'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 35%, #0f1c4d 0%, #060b26 50%, #020617 100%)',
      }}
    >
      {/* Studio Lighting Architecture */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Overhead Key Stage Spotlights */}
        <div className="absolute -top-32 left-1/4 w-[450px] h-[750px] bg-gradient-to-b from-blue-600/15 via-blue-900/5 to-transparent blur-2xl transform -rotate-12" />
        <div className="absolute -top-32 right-1/4 w-[450px] h-[750px] bg-gradient-to-b from-amber-500/10 via-amber-900/5 to-transparent blur-2xl transform rotate-12" />

        {/* 3D Circular Concentric Stage Floor (SVG) */}
        <svg
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1400px] h-[400px] opacity-40 pointer-events-none"
          viewBox="0 0 1400 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Concentric Outer Ellipses */}
          <ellipse cx="700" cy="380" rx="660" ry="180" stroke="#1e3a8a" strokeWidth="2" strokeDasharray="6 6" />
          <ellipse cx="700" cy="380" rx="540" ry="145" stroke="#2563eb" strokeWidth="2.5" />
          <ellipse cx="700" cy="380" rx="420" ry="110" stroke="#38bdf8" strokeWidth="2" />
          <ellipse cx="700" cy="380" rx="280" ry="75" stroke="#f59e0b" strokeWidth="3" />
          <ellipse cx="700" cy="380" rx="140" ry="38" fill="#1e1b4b" stroke="#eab308" strokeWidth="2" />

          {/* Radial Floor Beams Converging to Hot Seat */}
          <line x1="700" y1="380" x2="100" y2="400" stroke="#1d4ed8" strokeWidth="1.5" opacity="0.6" />
          <line x1="700" y1="380" x2="300" y2="400" stroke="#1d4ed8" strokeWidth="1.5" opacity="0.6" />
          <line x1="700" y1="380" x2="500" y2="400" stroke="#38bdf8" strokeWidth="1.5" opacity="0.7" />
          <line x1="700" y1="380" x2="900" y2="400" stroke="#38bdf8" strokeWidth="1.5" opacity="0.7" />
          <line x1="700" y1="380" x2="1100" y2="400" stroke="#1d4ed8" strokeWidth="1.5" opacity="0.6" />
          <line x1="700" y1="380" x2="1300" y2="400" stroke="#1d4ed8" strokeWidth="1.5" opacity="0.6" />
        </svg>

        {/* Ambient Starfield Particles */}
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:48px_48px] opacity-15" />
      </div>

      {/* Main Content Viewport */}
      <div className="relative z-10 w-full h-full min-h-full flex flex-col justify-between">
        {children}
      </div>
    </div>
  );
};
