// src/components/BroadcastStage.tsx
'use client';

import React from 'react';
import { StudioStage } from './StudioStage';
import { FFFStage } from './FFFStage';
import { HotSeatStage } from './HotSeatStage';
import { WinnerScreen } from './WinnerScreen';
import { GameState, Contestant, Question, FFFQuestion, OptionKey } from '@/types/game';
import { Sparkles, Trophy, Users } from 'lucide-react';

interface BroadcastStageProps {
  mode: 'HOST_PREVIEW' | 'GUEST_FULLSCREEN';
  gameState: GameState;
  contestants: Contestant[];
  activeContestant: Contestant | null;
  currentQuestion: Question | null;
  currentFFFQuestion: FFFQuestion;
  currentGuestId?: string;
  hasSubmittedFFF?: boolean;
  timeTakenMs?: number;
  submittedFFFOrder?: OptionKey[];
  onSelectOption?: (opt: OptionKey) => void;
  onLockAnswer?: () => void;
  onSubmitFFF?: (order: OptionKey[]) => void;
  onTrigger5050?: () => void;
  onTriggerCallFriend?: () => void;
  onRestartShow?: () => void;
}

export const BroadcastStage: React.FC<BroadcastStageProps> = ({
  mode,
  gameState,
  contestants,
  activeContestant,
  currentQuestion,
  currentFFFQuestion,
  currentGuestId,
  hasSubmittedFFF = false,
  timeTakenMs = 0,
  submittedFFFOrder = [],
  onSelectOption,
  onLockAnswer,
  onSubmitFFF,
  onTrigger5050,
  onTriggerCallFriend,
  onRestartShow,
}) => {
  const isHost = mode === 'HOST_PREVIEW';

  return (
    <div
      className={`relative w-full h-full flex flex-col justify-between ${
        isHost
          ? 'rounded-2xl border border-amber-500/40 shadow-[0_0_40px_rgba(0,0,0,0.8)] h-full w-full overflow-hidden'
          : 'flex-1 min-h-0 w-full overflow-hidden'
      }`}
    >
      <StudioStage activePhase={gameState.phase} isHostPreview={isHost}>
        {/* SCENARIO 1: FASTEST FINGER FIRST STAGE */}
        {gameState.phase.startsWith('FFF_') ? (
          <FFFStage
            question={currentFFFQuestion}
            phase={gameState.phase}
            timerSeconds={gameState.timer_seconds}
            currentGroup={gameState.current_group}
            contestants={contestants}
            isHostPreview={isHost}
            currentGuestId={currentGuestId}
            hasSubmitted={hasSubmittedFFF}
            timeTakenMs={timeTakenMs}
            submittedOrder={submittedFFFOrder}
            onSubmit={onSubmitFFF}
          />
        ) : gameState.phase === 'CONTESTANT_INTRO' ? (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center text-white">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-amber-300/40 bg-gradient-to-b from-amber-400 to-amber-700 shadow-lg">
              <Users className="h-10 w-10 text-slate-950" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">Hot Seat invitation accepted</p>
            <h2 className="mt-2 text-2xl font-extrabold text-amber-300">{activeContestant?.name || 'Contestant'}, welcome!</h2>
            <p className="mt-2 max-w-md text-sm text-slate-300">
              {isHost ? 'The contestant is ready. Start the first question when you are ready.' : 'You are in the Hot Seat. The host will show your first question shortly.'}
            </p>
          </div>
        ) : currentQuestion && (gameState.phase.startsWith('QUESTION_') || gameState.phase.startsWith('ANSWER_') || gameState.phase === 'ROUND_COMPLETE') ? (
          /* SCENARIO 2: HOT SEAT BROADCAST STAGE */
          <HotSeatStage
            question={currentQuestion}
            phase={gameState.phase}
            currentQuestionIndex={gameState.current_question_index}
            timerSeconds={gameState.timer_seconds}
            timerActive={gameState.timer_active}
            selectedOption={gameState.selected_option}
            isLocked={gameState.is_locked}
            isRevealed={gameState.is_revealed}
            eliminatedOptions={gameState.eliminated_options}
            activeContestant={activeContestant}
            isHostPreview={isHost}
            onSelectOption={onSelectOption}
            onLockAnswer={onLockAnswer}
            onTrigger5050={onTrigger5050}
            onTriggerCallFriend={onTriggerCallFriend}
          />
        ) : gameState.phase === 'FINAL_RESULTS' || gameState.phase === 'WINNER_CEREMONY' ? (
          /* SCENARIO 3: GRAND FINALE CEREMONY */
          <WinnerScreen
            contestants={contestants}
            onRestartShow={onRestartShow || (() => {})}
          />
        ) : (
          /* SCENARIO 4: LOBBY / CONTESTANT SELECTION STAGE */
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 text-white my-auto">
            <div className="w-20 h-20 rounded-full bg-gradient-to-b from-amber-400 to-amber-700 p-1 mb-4 shadow-lg border border-amber-300/40">
              <div className="w-full h-full bg-[#03071e] rounded-full flex items-center justify-center">
                <Trophy className="w-10 h-10 text-amber-400" />
              </div>
            </div>

            <h2 className="text-2xl md:text-3xl font-extrabold uppercase tracking-widest text-amber-300 mb-2 drop-shadow">
              KAUN BANEGA CROREPATI
            </h2>
            <p className="text-xs md:text-sm text-cyan-300 font-mono tracking-wider uppercase mb-4">
              STAGE ILLUMINATION READY • TOURNAMENT GROUP {gameState.current_group} OF 4
            </p>

            <div className="bg-[#04081c] border border-amber-500/40 rounded-xl px-6 py-3 text-xs text-slate-300 max-w-md shadow">
              {isHost ? (
                <span>
                  Host Control Active: Click <strong>&quot;Launch Group {gameState.current_group} FFF Round&quot;</strong> on the right panel to commence.
                </span>
              ) : (
                <span>
                  Welcome, Contestant. Please take your position for Group {gameState.current_group} Fastest Finger First.
                </span>
              )}
            </div>
          </div>
        )}
      </StudioStage>
    </div>
  );
};
