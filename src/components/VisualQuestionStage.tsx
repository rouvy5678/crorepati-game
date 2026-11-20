// src/components/VisualQuestionStage.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { OptionKey, GamePhase, Question } from '@/types/game';
import { AnswerOption } from './AnswerOption';
import { ShieldCheck, Eye, Sparkles } from 'lucide-react';
import { BilingualText } from './BilingualText';

interface VisualQuestionStageProps {
  question: Question;
  phase: GamePhase;
  isHostPreview?: boolean;
  canGuestAnswer?: boolean;
  selectedOption: OptionKey | null;
  isLocked: boolean;
  isRevealed: boolean;
  eliminatedOptions: OptionKey[];
  onSelectOption?: (opt: OptionKey) => void;
  onLockAnswer?: () => void;
}

export const VisualQuestionStage: React.FC<VisualQuestionStageProps> = ({
  question,
  phase,
  isHostPreview = false,
  canGuestAnswer = false,
  selectedOption,
  isLocked,
  isRevealed,
  eliminatedOptions,
  onSelectOption,
  onLockAnswer,
}) => {
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);

  // Reset image loaded flag when question changes
  useEffect(() => {
    setImageLoaded(false);
  }, [question.id]);

  const imageSrc = question.image_file || question.image_full_file || '/assets/brand/crorepati-logo.png';
  const isPlaceLocation = question.visual_category === 'place_location' || question.category?.toLowerCase().includes('heritage') || question.category?.toLowerCase().includes('geography');

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Top Visual Round Broadcast Badge */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-amber-950 via-indigo-950 to-blue-950 text-amber-300 border border-amber-500/60 shadow">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>{isPlaceLocation ? 'VISUAL IDENTIFICATION — HISTORIC INDIAN PLACES' : 'VISUAL IDENTIFICATION — FAMOUS INDIAN PERSONALITIES'}</span>
        </div>

        {/* Category Pill */}
        <div className="px-2.5 py-0.5 rounded-full text-[10px] md:text-[11px] font-mono font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
          {question.category}
        </div>
      </div>

      {/* Question Headline Banner */}
      <div
        className={`w-full max-w-4xl mx-auto rounded-xl text-center shadow-lg border-2 mb-2 relative overflow-hidden ${
          isHostPreview
            ? 'px-3 py-1.5 bg-[#070e2b] border-cyan-500/60'
            : 'px-5 py-2.5 md:py-3.5 bg-gradient-to-b from-[#0e1638] via-[#09112d] to-[#04081c] border-amber-400'
        }`}
      >
        <p
          className={`font-bold text-white tracking-wide leading-snug ${
            isHostPreview ? 'text-xs md:text-sm' : 'text-base md:text-lg'
          }`}
        >
          <BilingualText english={question.question} hindi={question.question_hi} />
        </p>
      </div>

      {/* Main Television Broadcast Stage Display (Full Face Portrait) */}
      <div
        className={`w-full max-w-xl mx-auto rounded-2xl border-2 border-amber-400/80 bg-[#020514] shadow-[0_0_35px_rgba(245,158,11,0.25)] mb-2 relative overflow-hidden flex flex-col items-center p-2 transition-all ${
          isHostPreview ? 'max-h-[175px]' : 'max-h-[350px]'
        }`}
      >
        <div className="relative w-full flex items-center justify-center overflow-hidden rounded-xl bg-black/90 border border-amber-500/30">
          <div
            className={`relative w-full flex items-center justify-center ${
              isHostPreview ? 'h-28 md:h-34' : 'h-56 md:h-72'
            }`}
          >
            {/* Loading Indicator */}
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-xs text-amber-300 animate-pulse">
                <Eye className="w-5 h-5 mr-1.5 text-amber-400 animate-spin" />
                Loading portrait photograph...
              </div>
            )}

            {/* Clean, Full Face Photograph of the Personality */}
            <img
              key={imageSrc}
              src={imageSrc}
              alt={question.image_caption || 'Famous Indian Personality'}
              className={`max-h-full max-w-full object-contain rounded-lg transition-all duration-300 ${
                imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
              onLoad={() => setImageLoaded(true)}
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/assets/brand/crorepati-logo.png';
                setImageLoaded(true);
              }}
            />
          </div>

          {/* Bottom Telemetry Overlay */}
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent px-3 py-1 text-center flex items-center justify-between">
            <span className="text-[10px] md:text-xs text-amber-300 font-semibold tracking-wide">
              {question.image_caption || `❖ ${question.category}`}
            </span>
            {question.source_info && (
              <span className="text-[9px] text-slate-400 font-mono hidden md:inline truncate max-w-xs">
                {question.source_info}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Host Private Answer Key Banner (Host only) */}
      {isHostPreview && (
        <div className="w-full max-w-4xl flex items-center justify-between bg-emerald-950/95 border-2 border-emerald-400 px-3 py-1 rounded-xl text-xs font-bold mb-1 shadow-lg">
          <span className="text-emerald-300 uppercase tracking-wider text-[10px] md:text-[11px] flex items-center gap-1.5 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            OFFICIAL HOST VISUAL KEY:
          </span>
          <span className="font-mono text-emerald-200 font-extrabold text-[11px] md:text-xs flex items-center gap-1.5">
            <span>CORRECT:</span>
            <strong className="text-white bg-emerald-600 px-2 py-0.5 rounded font-mono font-black">{question.correct_option}</strong>
            <span className="text-amber-300 font-bold max-w-[200px]">(<BilingualText english={question.options[question.correct_option]} hindi={question.options_hi?.[question.correct_option]} />)</span>
            <span className="text-emerald-400 font-black">✓</span>
          </span>
        </div>
      )}

      {/* 4 Multiple-Choice Answer Panels */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 gap-1.5 md:gap-2 w-full max-w-4xl ${
          isHostPreview ? 'mt-0.5' : 'mt-1.5'
        }`}
      >
        {(['A', 'B', 'C', 'D'] as OptionKey[]).map((optKey, idx) => (
          <AnswerOption
            key={optKey}
            optionKey={optKey}
            text={question.options[optKey]}
            textHindi={question.options_hi?.[optKey]}
            index={idx}
            isSelected={selectedOption === optKey}
            isLocked={isLocked}
            isRevealed={isRevealed}
            isCorrect={optKey === question.correct_option}
            isHost={isHostPreview}
            isHostPreview={isHostPreview}
            canSelect={canGuestAnswer}
            isEliminated={eliminatedOptions.includes(optKey)}
            disabled={isLocked || (phase !== 'QUESTION_ACTIVE' && !(canGuestAnswer && phase === 'ANSWER_SELECTED'))}
            onClick={() => onSelectOption && onSelectOption(optKey)}
          />
        ))}
      </div>

      {/* Guest Telemetry Banner (VIEW-ONLY - Never leaks answers) */}
      {!isHostPreview && (
        <div className="mt-2.5 text-center w-full max-w-4xl mx-auto">
          {selectedOption ? (
            <div className="inline-block bg-[#081238] border-2 border-amber-400/80 px-6 py-2 rounded-xl shadow-lg">
              <span className="text-amber-300 font-bold text-xs md:text-sm tracking-wide block uppercase">
                ANSWER SELECTED BY HOST: OPTION {selectedOption} ({question.options[selectedOption]} / {question.options_hi?.[selectedOption] || question.options[selectedOption]})
              </span>
              <span className="text-slate-300 text-[10px] md:text-xs tracking-wider uppercase mt-0.5 block">
                {isLocked ? 'ANSWER CONFIRMED BY HOST • WAITING FOR NEXT QUESTION' : 'WAITING FOR HOST TO CONFIRM & PROCEED'}
              </span>
            </div>
          ) : (
            <div className="inline-block bg-[#04081c] border border-cyan-500/40 px-5 py-1.5 rounded-xl text-[11px] text-cyan-300 font-mono tracking-wider">
              <span>❖ AWAITING CONTESTANT IDENTIFICATION VIA HOST</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
