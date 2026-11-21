// src/components/GuestScreen.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { GameState, Contestant, Question, FFFQuestion, OptionKey } from '@/types/game';
import { syncEngine } from '@/utils/syncEngine';
import { BroadcastStage } from './BroadcastStage';
import { PhoneFriendModal } from './PhoneFriendModal';
import { CheckCircle, LogOut } from 'lucide-react';
import { audioManager } from '@/utils/audioManager';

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
  const [acceptingHotSeat, setAcceptingHotSeat] = useState(false);
  const [hotSeatError, setHotSeatError] = useState('');
  const [fffSubmitError, setFffSubmitError] = useState('');
  const celebratedRoundRef = useRef<string | null>(null);

  useEffect(() => {
    const unsub = syncEngine.subscribe((state, conts) => {
      setGameState({ ...state });
      setContestants([...conts]);
    });
    return unsub;
  }, []);

  useEffect(() => syncEngine.subscribeRealtimeStatus(setRealtimeStatus), []);

  useEffect(() => {
    if (gameState.phase !== 'ROUND_COMPLETE') return;
    const roundKey = `${gameState.active_contestant_id || 'unknown'}:${gameState.current_question_index}`;
    if (celebratedRoundRef.current === roundKey) return;
    celebratedRoundRef.current = roundKey;
    audioManager.resume();
    audioManager.stopAllBGM();
    audioManager.play('prize_milestone');
  }, [gameState.phase, gameState.active_contestant_id, gameState.current_question_index]);

  const me = contestants.find((c) => c.id === currentContestant.id) || currentContestant;
  const isMyHotSeat = gameState.active_contestant_id === me.id;
  const hasHotSeatInvitation = gameState.phase === 'FFF_LEADERBOARD' && isMyHotSeat && me.status === 'INVITED_TO_HOT_SEAT';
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
    setFffSubmitError('');
    return syncEngine.guestSubmitFFF(order, me.id).then((accepted) => {
      if (!accepted) setFffSubmitError('Order was not registered. Please submit again while the round is open.');
      return accepted;
    });
  };

  const acceptHotSeatInvitation = async () => {
    if (acceptingHotSeat) return;
    setAcceptingHotSeat(true);
    setHotSeatError('');
    try {
      const response = await fetch('/api/fff/accept', { method: 'POST', credentials: 'same-origin' });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Could not accept the invitation.');
      syncEngine.applyServerRoomSnapshot(result.state as GameState, result.contestants as Contestant[]);
    } catch (error) {
      setHotSeatError(error instanceof Error ? error.message : 'Could not accept the invitation.');
    } finally {
      setAcceptingHotSeat(false);
    }
  };

  return (
    <div className="guest-broadcast min-h-screen bg-[#020617] text-white flex flex-col justify-between select-none">
      {/* Discreet Television Broadcast Watermark Header with Official Logo */}
      <header className="guest-broadcast-header px-3.5 py-1.5 flex items-center justify-between border-b border-amber-500/30 bg-black/60 backdrop-blur-md z-30">
        <div className="guest-broadcast-identity flex items-center gap-2">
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
          <span className="guest-broadcast-title font-extrabold text-xs text-amber-400 tracking-wider">
            KAUN BANEGA CROREPATI <span>• BROADCAST STAGE</span>
          </span>
        </div>

        <div className="guest-broadcast-player flex items-center gap-3 text-xs">
          <span className={`guest-broadcast-live hidden sm:inline font-mono text-[9px] ${realtimeStatus === 'CONNECTED' ? 'text-emerald-300' : 'text-amber-300'}`}>
            {realtimeStatus === 'CONNECTED' ? 'REALTIME LIVE' : realtimeStatus === 'CONNECTING' ? 'CONNECTING' : 'SERVER SYNC'}
          </span>
          <div className="guest-broadcast-contestant text-right">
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
            className="guest-broadcast-logout p-1 rounded-lg bg-red-950/60 hover:bg-red-900 border border-red-500/40 text-red-300 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Unified Television Broadcast Stage (SAME AS HOST!) */}
      <main className="flex-1 w-full flex flex-col justify-between">
        {hasHotSeatInvitation && (
          <section className="mx-auto mt-4 w-[min(92%,36rem)] rounded-2xl border-2 border-amber-400 bg-[#081238] p-5 text-center shadow-[0_0_30px_rgba(245,158,11,0.3)]">
            <h2 className="text-lg font-extrabold text-amber-300">You won Fastest Finger First!</h2>
            <p className="mt-1 text-sm text-slate-200">The host invited you to the Hot Seat. Accept when you are ready to play.</p>
            {hotSeatError && <p role="alert" className="mt-2 text-sm text-red-300">{hotSeatError}</p>}
            <button
              type="button"
              disabled={acceptingHotSeat}
              onClick={acceptHotSeatInvitation}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 font-bold text-slate-950 disabled:opacity-60"
            >
              <CheckCircle className="h-5 w-5" />
              {acceptingHotSeat ? 'Accepting…' : 'Accept Hot Seat Invitation'}
            </button>
          </section>
        )}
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
