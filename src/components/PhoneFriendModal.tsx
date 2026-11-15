// src/components/PhoneFriendModal.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { CallFriendState } from '@/types/game';
import { Phone, PhoneCall, PhoneOff, User, Sparkles, Clock, Volume2, UserCheck } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface PhoneFriendModalProps {
  callState: CallFriendState;
  isHost?: boolean;
  onDismiss?: () => void;
}

export const PhoneFriendModal: React.FC<PhoneFriendModalProps> = ({
  callState,
  isHost = false,
  onDismiss,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(callState.timer_seconds || 30);

  useEffect(() => {
    if (!callState.active || callState.phase !== 'CONNECTED') return;
    setSecondsLeft(callState.timer_seconds || 30);

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (onDismiss) onDismiss();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [callState.active, callState.phase, callState.timer_seconds, onDismiss]);

  if (!callState.active) return null;

  return (
    <Dialog open={callState.active} onOpenChange={(open) => { if (!open && onDismiss) onDismiss(); }}>
      <DialogContent className="max-w-md bg-[#060c29] border-2 border-amber-500/80 p-6 rounded-2xl shadow-2xl">
        <DialogHeader className="items-center pb-2 border-b border-amber-500/25">
          <div className="inline-flex items-center gap-2 bg-[#04081c] border border-amber-500/40 px-3.5 py-1 rounded-full text-[11px] font-bold text-amber-300 uppercase tracking-widest">
            <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
            <span>AUTHENTIC LIFELINE: CALL A FRIEND</span>
          </div>
          <DialogTitle className="sr-only">Call A Friend Lifeline</DialogTitle>
        </DialogHeader>

        {/* Dynamic Television Call State */}
        <div className="py-2">
          {callState.phase === 'DIALING' && (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-16 h-16 rounded-xl bg-[#04081c] border border-cyan-400/50 flex items-center justify-center shadow">
                <Phone className="w-8 h-8 text-cyan-300" />
              </div>
              <h3 className="text-xl font-bold text-cyan-300 tracking-wide">
                Dialing Secure Studio Line...
              </h3>
              <p className="text-xs text-slate-300 font-mono">
                Initiating DTMF tone sequence to {callState.friend_name}
              </p>
              {/* Audio Waveform visual */}
              <div className="flex items-center gap-1.5 h-6 mt-2">
                {[12, 24, 16, 28, 14, 20, 8].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}px` }}
                    className="w-1 bg-cyan-400 rounded-full opacity-80"
                  />
                ))}
              </div>
            </div>
          )}

          {callState.phase === 'RINGING' && (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-16 h-16 rounded-xl bg-amber-500/15 border border-amber-400/60 flex items-center justify-center shadow">
                <PhoneCall className="w-8 h-8 text-amber-300" />
              </div>
              <h3 className="text-xl font-bold text-amber-300 tracking-wide">
                Phone Ringing at Destination...
              </h3>
              <p className="text-xs text-slate-300">
                Awaiting contact pick up in television control room
              </p>
            </div>
          )}

          {callState.phase === 'CONNECTED' && (
            <div className="flex flex-col items-center gap-3">
              <div className="relative">
                <div className="w-18 h-18 rounded-2xl bg-[#081438] border-2 border-amber-400/80 p-3 shadow-lg flex items-center justify-center">
                  <UserCheck className="w-10 h-10 text-amber-300" />
                </div>
                <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-[#060c29] rounded-full shadow" />
              </div>

              <div className="text-center">
                <h3 className="text-lg md:text-xl font-extrabold text-white tracking-wide">
                  {callState.friend_name}
                </h3>
                <span className="text-[11px] text-amber-300 font-medium bg-[#04081c] border border-amber-500/40 px-3 py-0.5 rounded-full inline-block mt-1">
                  {callState.friend_occupation}
                </span>
              </div>

              {/* 30-Second Authentic Countdown */}
              <div className="flex items-center gap-2 bg-red-950/80 border border-red-500/50 px-4 py-1.5 rounded-full text-red-200 font-mono text-xs md:text-sm font-bold shadow">
                <Clock className="w-4 h-4 text-red-400" />
                <span>TIME REMAINING: 00:{secondsLeft < 10 ? `0${secondsLeft}` : secondsLeft} SEC</span>
              </div>

              {/* Advice Card */}
              {callState.advice_text && (
                <div className="w-full mt-2 p-3.5 bg-[#04081c] border border-cyan-400/40 rounded-xl shadow-inner text-left">
                  <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-cyan-500/25">
                    <span className="text-[10px] uppercase font-bold text-cyan-300 tracking-wider">
                      ❖ Live Telephonic Advice
                    </span>
                    <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/40">
                      Confidence: {callState.confidence_percent || 85}%
                    </span>
                  </div>
                  <p className="text-xs md:text-sm text-slate-100 italic leading-relaxed">
                    &quot;{callState.advice_text}&quot;
                  </p>
                  {callState.suggested_option && (
                    <div className="mt-2 text-[11px] font-bold text-amber-300">
                      Recommendation: Option <strong className="text-white text-sm bg-amber-600 px-2 py-0.5 rounded ml-1 font-mono">{callState.suggested_option}</strong>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer controls */}
        <div className="pt-2 border-t border-amber-500/25 flex justify-center">
          <button
            type="button"
            onClick={onDismiss}
            className="flex items-center gap-2 bg-[#04081c] hover:bg-red-950 border border-red-500/60 text-red-200 text-xs font-semibold px-5 py-2 rounded-lg transition shadow"
          >
            <PhoneOff className="w-4 h-4 text-red-400" />
            <span>End Call & Return to Question</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
