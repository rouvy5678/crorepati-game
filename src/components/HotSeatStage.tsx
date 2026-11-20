// src/components/HotSeatStage.tsx
'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Question, OptionKey, Contestant, GamePhase } from '@/types/game';
import { QuestionPanel } from './QuestionPanel';
import { AnswerOption } from './AnswerOption';
import { VisualQuestionStage } from './VisualQuestionStage';
import { AudioQuestionStage } from './AudioQuestionStage';
import { PrizeLadder } from './PrizeLadder';
import { CircularTimer } from './CircularTimer';
import { LifelineControls } from './LifelineControls';
import { ShieldCheck, Lock, ArrowRight } from 'lucide-react';
import { BilingualText } from './BilingualText';

interface HotSeatStageProps {
  question: Question | null;
  phase: GamePhase;
  currentQuestionIndex: number; // 0 to 4
  timerSeconds: number;
  timerActive: boolean;
  selectedOption: OptionKey | null;
  isLocked: boolean;
  isRevealed: boolean;
  eliminatedOptions: OptionKey[];
  activeContestant: Contestant | null;
  isHostPreview?: boolean;
  canGuestAnswer?: boolean;
  onSelectOption?: (opt: OptionKey) => void;
  onLockAnswer?: () => void;
  onTrigger5050?: () => void;
  onTriggerCallFriend?: () => void;
}

export const HotSeatStage: React.FC<HotSeatStageProps> = ({
  question,
  phase,
  currentQuestionIndex,
  timerSeconds,
  timerActive,
  selectedOption,
  isLocked,
  isRevealed,
  eliminatedOptions,
  activeContestant,
  isHostPreview = false,
  canGuestAnswer = false,
  onSelectOption,
  onLockAnswer,
  onTrigger5050,
  onTriggerCallFriend,
}) => {
  if (!question) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 text-white">
        <h3 className="text-2xl font-bold text-amber-300 mb-2">Preparing Hot Seat...</h3>
        <p className="text-sm text-gray-400">Loading contestant round and question sets.</p>
      </div>
    );
  }

  const currentPrizeAmounts = [100000, 200000, 500000, 500000, 10000000];
  const currentPrize = currentPrizeAmounts[currentQuestionIndex] || currentPrizeAmounts[0];

  return (
    <div className={`w-full h-full flex flex-col justify-between text-white select-none relative ${
      isHostPreview ? 'p-2 md:p-2.5 overflow-y-auto' : 'p-3 md:p-6'
    }`}>
      {/* Top Television Header: Contestant Name, Circular Timer, Two Lifelines */}
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b-2 border-amber-500/40 z-20 ${
        isHostPreview ? 'pb-1.5' : 'pb-3'
      }`}>
        {/* Contestant Name & Score with Official Show Logo */}
        <div className="flex items-center gap-2.5">
          <div className="relative w-8 h-8 md:w-9 md:h-9 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 p-0.5 shadow-[0_0_15px_rgba(245,158,11,0.5)] overflow-hidden shrink-0">
            <div className="w-full h-full bg-[#03071e] rounded-full flex items-center justify-center p-0.5">
              <Image
                src="/assets/brand/crorepati-logo-transparent.png"
                alt="Crorepati"
                width={32}
                height={32}
                priority
                className="object-contain w-full h-full"
              />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] md:text-[10px] font-bold bg-amber-500/20 border border-amber-400 text-amber-300 px-1.5 py-0.2 rounded font-mono">
                Q{currentQuestionIndex + 1} OF 5
              </span>
              <h2 className="font-extrabold text-xs md:text-sm text-white tracking-wide truncate max-w-[140px] md:max-w-xs">
                {activeContestant?.name || 'CONTESTANT'}
              </h2>
            </div>
            <span className="text-[11px] font-mono font-bold text-emerald-400">
              Banked Score: ₹{(activeContestant?.score || 0).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Center Countdown Clock */}
        <div className="flex items-center justify-center">
          <CircularTimer
            secondsRemaining={timerSeconds}
            totalSeconds={45}
            isActive={timerActive}
            size={isHostPreview ? 56 : 72}
          />
        </div>

        {/* Two Lifelines (50:50 and Call a Friend) */}
        <div className="flex items-center gap-2">
          <LifelineControls
            fiftyFiftyUsed={activeContestant?.lifelines_used.fifty_fifty || false}
            phoneFriendUsed={activeContestant?.lifelines_used.phone_friend || false}
            isHost={isHostPreview}
            onUse5050={onTrigger5050}
            onUsePhoneFriend={onTriggerCallFriend}
            disabled={isLocked || phase !== 'QUESTION_ACTIVE'}
          />
        </div>

      </div>

      {/* Main Broadcast Center: Question Box + 4 Options Grid + Prize Ladder */}
      <div className={`flex-1 flex flex-col lg:flex-row items-center justify-between gap-2.5 my-auto w-full max-w-6xl mx-auto z-10 ${
        isHostPreview ? 'py-1' : 'my-auto'
      }`}>
        {/* Left / Center Area: Question & 4 Options (Regular, Visual, or Audio) */}
        <div className="flex-1 w-full flex flex-col justify-center items-center">
          {question.type === 'visual' ? (
            <VisualQuestionStage
              question={question}
              phase={phase}
              isHostPreview={isHostPreview}
              canGuestAnswer={canGuestAnswer}
              selectedOption={selectedOption}
              isLocked={isLocked}
              isRevealed={isRevealed}
              eliminatedOptions={eliminatedOptions}
              onSelectOption={onSelectOption}
              onLockAnswer={onLockAnswer}
            />
          ) : question.type === 'audio' ? (
            <AudioQuestionStage
              question={question}
              phase={phase}
              isHostPreview={isHostPreview}
              canGuestAnswer={canGuestAnswer}
              selectedOption={selectedOption}
              isLocked={isLocked}
              isRevealed={isRevealed}
              eliminatedOptions={eliminatedOptions}
              onSelectOption={onSelectOption}
              onLockAnswer={onLockAnswer}
            />
          ) : (
            <>
              {/* Question Hexagonal Panel */}
              <QuestionPanel
                questionNumber={currentQuestionIndex + 1}
                category={question.category}
                difficulty={question.difficulty}
                questionText={question.question}
                hindiQuestionText={question.question_hi}
                isHostPreview={isHostPreview}
              />
              {/* Host Private Answer Notice above options */}
              {isHostPreview && (
                <div className="w-full max-w-4xl flex items-center justify-between bg-emerald-950/95 border-2 border-emerald-400 px-3 py-1 rounded-xl text-xs font-bold mb-1 shadow-lg">
                  <span className="text-emerald-300 uppercase tracking-wider text-[10px] md:text-[11px] flex items-center gap-1.5 font-mono">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    OFFICIAL HOST ANSWER KEY:
                  </span>
                  <span className="font-mono text-emerald-200 font-extrabold text-[11px] md:text-xs flex items-center gap-1.5">
                    <span>CORRECT:</span>
                    <strong className="text-white bg-emerald-600 px-2 py-0.5 rounded font-mono font-black">{question.correct_option}</strong>
                    <span className="text-amber-300 font-bold max-w-[200px]">(<BilingualText english={question.options[question.correct_option]} hindi={question.options_hi?.[question.correct_option]} />)</span>
                    <span className="text-emerald-400 font-black">✓</span>
                  </span>
                </div>
              )}

              {/* 4 Answer Panels (2x2 Grid with Metallic Side Beams) */}
              <div className={`grid grid-cols-1 md:grid-cols-2 gap-1.5 md:gap-2 w-full max-w-4xl ${isHostPreview ? 'mt-1' : 'mt-2'}`}>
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
                    disabled={isLocked || (phase !== 'QUESTION_ACTIVE' && !(phase === 'ANSWER_SELECTED' && (isHostPreview || canGuestAnswer)))}
                    onClick={() => onSelectOption && onSelectOption(optKey)}
                  />
                ))}
              </div>

              {/* Guest sees correctness and the answer only after host reveal. */}
              {!isHostPreview && (
                <div className="mt-3 text-center w-full max-w-4xl mx-auto">
                  {isRevealed && question.correct_option ? (
                    <div className={`inline-block border-2 px-6 py-2 rounded-xl shadow-lg ${
                      selectedOption === question.correct_option
                        ? 'bg-emerald-950/90 border-emerald-400'
                        : 'bg-red-950/90 border-red-400'
                    }`} role="status" aria-live="polite">
                      <span className={`font-black text-sm md:text-base tracking-wide block uppercase ${
                        selectedOption === question.correct_option ? 'text-emerald-300' : 'text-red-300'
                      }`}>
                        {selectedOption === question.correct_option ? 'CORRECT ANSWER ✓' : 'INCORRECT ANSWER ✗'}
                      </span>
                      <span className="text-white text-xs md:text-sm tracking-wide mt-1 block">
                        सही उत्तर: {question.correct_option} — {question.options_hi?.[question.correct_option] || question.options[question.correct_option]}
                      </span>
                    </div>
                  ) : selectedOption ? (
                    <div className="inline-block bg-[#081238] border-2 border-amber-400/80 px-6 py-2 rounded-xl shadow-lg">
                      <span className="text-amber-300 font-bold text-xs md:text-sm tracking-wide block uppercase">
                        {canGuestAnswer ? 'YOUR ANSWER' : 'ANSWER SELECTED BY HOST'}: OPTION {selectedOption} ({question.options[selectedOption]} / {question.options_hi?.[selectedOption] || question.options[selectedOption]})
                      </span>
                      <span className="text-slate-300 text-[10px] md:text-xs tracking-wider uppercase mt-0.5 block">
                        {isLocked ? 'ANSWER CONFIRMED BY HOST • WAITING FOR NEXT QUESTION' : 'WAITING FOR HOST TO CONFIRM & PROCEED'}
                      </span>
                    </div>
                  ) : (
                    <div className="inline-block bg-[#04081c] border border-cyan-500/40 px-5 py-1.5 rounded-xl text-[11px] text-cyan-300 font-mono tracking-wider">
                      <span>❖ AWAITING CONTESTANT ANSWER VIA HOST</span>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Area: Vertical 5-Tier Money Ladder */}
        <div className="hidden md:flex shrink-0">
          <PrizeLadder
            currentQuestionIndex={currentQuestionIndex}
            compact={true}
          />
        </div>
      </div>

      {/* Bottom Milestone Information Bar */}
      <div className="pt-2 border-t border-amber-500/30 flex items-center justify-between text-xs text-gray-400 z-10">
        <div className="flex items-center gap-1.5 text-cyan-300">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span>Safe Havens: Q3 (₹5,00,000) & Q5 (₹1,00,00,000)</span>
        </div>

        <div className="font-mono text-amber-300 font-bold">
          Playing for: <span className="text-white font-extrabold">₹{currentPrize.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};
