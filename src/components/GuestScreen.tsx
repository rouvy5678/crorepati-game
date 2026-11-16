// src/components/GuestScreen.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { GameState, Contestant, Question, FFFQuestion, OptionKey } from '@/types/game';
import { syncEngine } from '@/utils/syncEngine';
import { BroadcastStage } from './BroadcastStage';
import { PhoneFriendModal } from './PhoneFriendModal';
import { LogOut } from 'lucide-react';

interface GuestScreenProps {
  currentContestant: Contestant;
  onLogout: () => void;
}

export const GuestScreen: React.FC<GuestScreenProps> = ({
  currentContestant,
  onLogout,
}) => {
  const [gameState, setGameState] = useState<GameState>(syncEngine.getState());
  const [contestants, setContestants] = useState<Contestant[]>(syncEngine.getContestants());
  const [realtimeStatus, setRealtimeStatus] = useState(syncEngine.getRealtimeStatus());

  useEffect(() => {
    const unsub = syncEngine.subscribe((state, conts) => {
      setGameState({ ...state });
      setContestants([...conts]);
    });
    return unsub;
  }, []);

  useEffect(() => syncEngine.subscribeRealtimeStatus(setRealtimeStatus), []);

  const me = contestants.find((c) => c.id === currentContestant.id) || currentContestant;
  const isMyHotSeat = gameState.active_contestant_id === me.id;
  // Keep the answer key out of the guest screen until the host explicitly reveals it.
  // Once revealed, the same question bank entry is used so host and guest see the
  // exact answer that was verified by the host.
  const guestQuestion = gameState.is_revealed && gameState.host_revealed_result
    ? syncEngine.getCurrentQuestion()
    : syncEngine.getGuestSanitizedQuestion();
  const currentFFFQuestion = syncEngine.getCurrentFFFQuestion();

  // Handlers
  // Note: During Hot Seat, guests are strictly VIEW-ONLY. Host selects and confirms all answers.
  const handleFFFSubmit = (order: OptionKey[]) => {
    syncEngine.guestSubmitFFF(order, me.id);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white flex flex-col justify-between select-none">
      {/* Discreet Television Broadcast Watermark Header with Official Logo */}
      <header className="px-3.5 py-1.5 flex items-center justify-between border-b border-amber-500/30 bg-black/60 backdrop-blur-md z-30">
        <div className="flex items-center gap-2">
          <div className="relative w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 p-0.5 shadow overflow-hidden">
            <div className="w-full h-full bg-[#03071e] rounded-full flex items-center justify-center p-0.5">
              <Image
                src="/assets/brand/crorepati-logo-transparent.png"
                alt="Crorepati Logo"
                width={28}
                height={28}
                priority
                className="object-contain w-full h-full"
              />
            </div>
          </div>
          <span className="font-extrabold text-xs text-amber-400 tracking-wider">
            KAUN BANEGA CROREPATI • BROADCAST STAGE
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className={`hidden sm:inline font-mono text-[9px] ${realtimeStatus === 'CONNECTED' ? 'text-emerald-300' : 'text-amber-300'}`}>
            {realtimeStatus === 'CONNECTED' ? 'REALTIME LIVE' : realtimeStatus === 'CONNECTING' ? 'CONNECTING' : 'SERVER SYNC'}
          </span>
          <div className="text-right">
            <span className="font-bold text-white block">
              {me.name} <span className="text-gray-400 font-mono text-[10px]">({me.access_code})</span>
            </span>
            <span className="text-[10px] text-cyan-300 font-mono">
              Group {me.group} • Banked: ₹{me.score.toLocaleString()}
            </span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Log Out / Switch Contestant"
            className="p-1 rounded-lg bg-red-950/60 hover:bg-red-900 border border-red-500/40 text-red-300 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Unified Television Broadcast Stage (SAME AS HOST!) */}
      <main className="flex-1 w-full flex flex-col justify-between">
        <BroadcastStage
          mode="GUEST_FULLSCREEN"
          gameState={gameState}
          contestants={contestants}
          activeContestant={contestants.find((c) => c.id === gameState.active_contestant_id) || null}
          currentQuestion={guestQuestion as Question | null}
          currentFFFQuestion={currentFFFQuestion}
          currentGuestId={me.id}
          hasSubmittedFFF={!!me.last_fff_result}
          timeTakenMs={me.last_fff_result?.time_taken_ms || 0}
          submittedFFFOrder={me.last_fff_result?.submitted_order || []}
          onSelectOption={undefined}
          onLockAnswer={undefined}
          onSubmitFFF={handleFFFSubmit}
          onTrigger5050={() => {}}
          onTriggerCallFriend={() => {}}
        />
      </main>

      {/* Call A Friend Telephone Dialog */}
      <PhoneFriendModal
        callState={gameState.call_friend}
        isHost={false}
      />
    </div>
  );
};
