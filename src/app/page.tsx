// src/app/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { OpeningIntro } from '@/components/OpeningIntro';
import { HostDashboard } from '@/components/HostDashboard';
import { GuestLogin } from '@/components/GuestLogin';
import { HostLogin } from '@/components/HostLogin';
import { GuestScreen } from '@/components/GuestScreen';
import { WinnerScreen } from '@/components/WinnerScreen';
import { AdminQuestionManager } from '@/components/AdminQuestionManager';
import { Contestant, GameState } from '@/types/game';
import { syncEngine, isProductionBackendMissing } from '@/utils/syncEngine';
import { audioManager } from '@/utils/audioManager';
import questionBank from '@/data/questions.json';
import fffQuestionBank from '@/data/fffQuestions.json';
import {
  Sparkles,
  Users,
  Tv,
  ArrowRight,
  Database,
  Trophy,
  Volume2,
  Radio,
  Play,
  RotateCcw,
  Target,
  Shield,
  Phone,
} from 'lucide-react';

export default function Home() {
  const [currentView, setCurrentView] = useState<'HOME' | 'HOST_LOGIN' | 'HOST' | 'GUEST_LOGIN' | 'GUEST' | 'WINNER'>('HOME');
  const [showIntro, setShowIntro] = useState(false);
  const [currentContestant, setCurrentContestant] = useState<Contestant | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [gameState, setGameState] = useState<GameState>(syncEngine.getState());
  const [contestants, setContestants] = useState<Contestant[]>(syncEngine.getContestants());

  useEffect(() => {
    // Initialize audio manager on client
    audioManager.init();

    // Check intro seen status
    const seenIntro = sessionStorage.getItem('kbc_has_seen_intro');
    if (!seenIntro) {
      setShowIntro(true);
    }

    // Restore the role and identity from the server-validated HttpOnly cookie.
    fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' })
      .then(async (response) => response.ok ? response.json() : null)
      .then((session) => {
        if (!session?.authenticated) return;
        syncEngine.connectAuthenticatedRoom(session.room_pin, session.role);
        if (session.role === 'HOST') setCurrentView('HOST');
        if (session.role === 'GUEST' && session.contestant) {
          setCurrentContestant(session.contestant);
          setCurrentView('GUEST');
        }
      })
      .catch(() => {});

    const unsub = syncEngine.subscribe((state, conts) => {
      setGameState({ ...state });
      setContestants([...conts]);

      if (state.phase === 'FINAL_RESULTS' || state.phase === 'WINNER_CEREMONY') {
        setCurrentView((prev) => (prev === 'HOST' || prev === 'GUEST' ? 'WINNER' : prev));
      }
    });

    return unsub;
  }, []);

  const handleIntroComplete = () => {
    sessionStorage.setItem('kbc_has_seen_intro', 'true');
    setShowIntro(false);
  };

  const handleReplayIntro = () => {
    setShowIntro(true);
  };

  const handleEnterHost = () => {
    audioManager.resume();
    audioManager.play('intro');
    setCurrentView('HOST_LOGIN');
  };

  const handleEnterGuest = () => {
    audioManager.resume();
    if (currentContestant) {
      setCurrentView('GUEST');
    } else {
      setCurrentView('GUEST_LOGIN');
    }
  };

  const handleHostLoggedIn = (roomPin: string) => {
    syncEngine.connectAuthenticatedRoom(roomPin, 'HOST');
    setCurrentView('HOST');
  };

  const handleGuestLoggedIn = (contestant: Contestant, roomPin: string) => {
    syncEngine.connectAuthenticatedRoom(roomPin, 'GUEST');
    setCurrentContestant(contestant);
    setCurrentView('GUEST');
  };

  const handleGuestLogout = () => {
    fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    syncEngine.disconnectAuthenticatedRoom();
    setCurrentContestant(null);
    setCurrentView('HOME');
  };

  const handleHostLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } catch {
      // Clear the local authenticated view even if the network is unavailable.
    } finally {
      syncEngine.disconnectAuthenticatedRoom();
      setCurrentView('HOME');
    }
  };

  // Render Subviews
  if (currentView === 'HOST') {
    return (
      <div className="relative">
        <HostDashboard onLogout={handleHostLogout} />
        {showAdmin && <AdminQuestionManager onClose={() => setShowAdmin(false)} />}
      </div>
    );
  }

  if (currentView === 'HOST_LOGIN') {
    return <HostLogin onLogin={handleHostLoggedIn} onBack={() => setCurrentView('HOME')} />;
  }

  if (currentView === 'GUEST_LOGIN') {
    return (
      <GuestLogin
        onLogin={handleGuestLoggedIn}
        onBackToHome={() => setCurrentView('HOME')}
      />
    );
  }

  if (currentView === 'GUEST' && currentContestant) {
    return (
      <GuestScreen
        currentContestant={currentContestant}
        onLogout={handleGuestLogout}
      />
    );
  }

  if (currentView === 'WINNER') {
    return (
      <WinnerScreen
        contestants={contestants}
        onRestartShow={() => {
          syncEngine.hostResetGame();
          setCurrentView('HOME');
        }}
      />
    );
  }

  // ================= CINEMATIC TELEVISION STUDIO HOMEPAGE =================
  return (
    <div
      className="relative min-h-screen flex flex-col justify-between p-4 md:p-8 text-white select-none overflow-hidden"
      style={{
        background: 'radial-gradient(circle at 50% 30%, #11205c 0%, #080f2d 45%, #020514 100%)',
      }}
    >
      {/* Broadcast Studio Concentric Stage Architecture */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Subtle Overhead Key Lights */}
        <div className="absolute -top-40 left-1/4 w-[500px] h-[700px] bg-gradient-to-b from-blue-600/15 via-blue-900/5 to-transparent blur-2xl transform -rotate-12" />
        <div className="absolute -top-40 right-1/4 w-[500px] h-[700px] bg-gradient-to-b from-amber-500/10 via-amber-900/5 to-transparent blur-2xl transform rotate-12" />

        {/* Central 3D Circular Illuminated Stage Floor (SVG) */}
        <svg
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1600px] h-[450px] opacity-40 pointer-events-none"
          viewBox="0 0 1600 450"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <ellipse cx="800" cy="420" rx="760" ry="200" stroke="#1d4ed8" strokeWidth="1.5" strokeDasharray="8 8" />
          <ellipse cx="800" cy="420" rx="620" ry="160" stroke="#2563eb" strokeWidth="2" />
          <ellipse cx="800" cy="420" rx="460" ry="120" stroke="#38bdf8" strokeWidth="1.5" />
          <ellipse cx="800" cy="420" rx="300" ry="80" stroke="#d97706" strokeWidth="2.5" />
          <ellipse cx="800" cy="420" rx="150" ry="40" fill="#0f172a" stroke="#eab308" strokeWidth="2" />

          {/* Converging Floor Light Beams */}
          <line x1="800" y1="420" x2="80" y2="450" stroke="#1d4ed8" strokeWidth="1.5" opacity="0.6" />
          <line x1="800" y1="420" x2="350" y2="450" stroke="#38bdf8" strokeWidth="1.5" opacity="0.7" />
          <line x1="800" y1="420" x2="600" y2="450" stroke="#d97706" strokeWidth="2" opacity="0.8" />
          <line x1="800" y1="420" x2="1000" y2="450" stroke="#d97706" strokeWidth="2" opacity="0.8" />
          <line x1="800" y1="420" x2="1250" y2="450" stroke="#38bdf8" strokeWidth="1.5" opacity="0.7" />
          <line x1="800" y1="420" x2="1520" y2="450" stroke="#1d4ed8" strokeWidth="1.5" opacity="0.6" />
        </svg>

        {/* Ambient Grid Rhythm */}
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:40px_40px] opacity-10" />
      </div>

      {/* Cinematic Opening Intro Sequence Overlay */}
      <AnimatePresence>
        {showIntro && <OpeningIntro onComplete={handleIntroComplete} />}
      </AnimatePresence>

      {/* Top Studio Watermark & Admin Access */}
      <header className="relative z-20 flex flex-col sm:flex-row items-center justify-between max-w-6xl mx-auto w-full gap-2">
        <div className="flex items-center gap-3">
          {isProductionBackendMissing() ? (
            <div className="flex items-center gap-2 bg-red-950/90 border border-red-500/50 px-3.5 py-1.5 rounded-full shadow-sm text-red-200">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-mono font-medium tracking-wider uppercase">
                BACKEND CONNECTION REQUIRED (Supabase Unconfigured)
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-[#060c29]/90 border border-cyan-500/30 px-3.5 py-1.5 rounded-full shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-mono font-medium tracking-wider text-cyan-200 uppercase">
                LIVE BROADCAST STUDIO • READY
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={handleReplayIntro}
            className="hidden sm:flex items-center gap-1.5 bg-[#060c29]/70 hover:bg-[#0c184d] border border-cyan-500/20 text-cyan-300 text-xs font-mono px-3 py-1.5 rounded-full transition"
            title="Replay Television Opening Sequence"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Replay Intro</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowAdmin(true)}
          className="flex items-center gap-1.5 bg-[#0a1438] hover:bg-[#0f1d52] border border-amber-500/40 text-amber-300 text-xs font-semibold px-3.5 py-1.5 rounded-lg shadow transition"
        >
          <Database className="w-3.5 h-3.5 text-amber-400" />
          <span>Question Bank Admin ({questionBank.length} Hot Seat + {fffQuestionBank.length} FFF)</span>
        </button>
      </header>

      {/* Main Hero Broadcast Presentation */}
      <main className="relative z-20 max-w-4xl mx-auto w-full my-auto text-center flex flex-col items-center py-6">
        {/* Supplied CROREPATI Official Logo with Authentic Studio Rim */}
        <div className="relative mb-6">
          <div className="w-36 h-36 md:w-44 md:h-44 rounded-full p-1.5 bg-gradient-to-b from-amber-400/80 via-yellow-600/40 to-amber-700/80 shadow-xl relative border border-amber-400/30">
            <div className="w-full h-full rounded-full bg-[#03071e] p-2 flex items-center justify-center overflow-hidden border border-white/10">
              <Image
                src="/assets/brand/crorepati-logo-transparent.png"
                alt="Kaun Banega Crorepati Official Emblem"
                width={180}
                height={180}
                priority
                className="object-contain w-full h-full drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]"
              />
            </div>
          </div>
        </div>

        {/* Main TV Show Title */}
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-black uppercase tracking-[0.1em] text-gold-gradient mb-2 drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
          KAUN BANEGA CROREPATI
        </h1>
        <p className="text-sm md:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed mb-8 font-medium">
          The official interactive broadcast engine. 20 contestants, 4 sequential Fastest Finger First groups, {questionBank.length} Hot Seat questions, {fffQuestionBank.length} FFF sequences, two authentic lifelines, and real-time host-synchronized television gameplay.
        </p>

        {/* ================= EXACTLY TWO PROMINENT ENTRY BUTTONS ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 w-full max-w-2xl mx-auto mb-6">
          {/* BUTTON 1: ENTER AS HOST */}
          <button
            type="button"
            onClick={handleEnterHost}
            className="group relative flex flex-col items-center justify-center p-6 md:p-7 rounded-2xl bg-[#060f33] hover:bg-[#0a1744] border-2 border-amber-500/60 hover:border-amber-400 shadow-xl transition-all duration-200 active:scale-[0.98] text-center cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center mb-3 group-hover:bg-amber-500/25 group-hover:scale-105 transition-all">
              <Tv className="w-6 h-6 text-amber-400" />
            </div>
            <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-widest mb-1">
              PRODUCTION CONTROL
            </span>
            <span className="text-lg md:text-xl font-bold text-white group-hover:text-amber-200 transition">
              ENTER AS HOST
            </span>
            <span className="text-xs text-slate-300 mt-2 leading-relaxed">
              16:9 Broadcast stage preview, 20-contestant queue, question controls, 20-cue soundboard, and private verification
            </span>
            <span className="mt-4 flex items-center gap-1.5 text-xs font-bold text-amber-400 group-hover:translate-x-1 transition-transform">
              Launch Host Studio <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </span>
          </button>

          {/* BUTTON 2: JOIN AS GUEST */}
          <button
            type="button"
            onClick={handleEnterGuest}
            className="group relative flex flex-col items-center justify-center p-6 md:p-7 rounded-2xl bg-[#060f33] hover:bg-[#0a1744] border-2 border-cyan-500/60 hover:border-cyan-400 shadow-xl transition-all duration-200 active:scale-[0.98] text-center cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center mb-3 group-hover:bg-cyan-500/25 group-hover:scale-105 transition-all">
              <Users className="w-6 h-6 text-cyan-300" />
            </div>
            <span className="text-[11px] font-mono font-bold text-cyan-400 uppercase tracking-widest mb-1">
              CONTESTANT HOT SEAT
            </span>
            <span className="text-lg md:text-xl font-bold text-white group-hover:text-cyan-200 transition">
              JOIN AS GUEST
            </span>
            <span className="text-xs text-slate-300 mt-2 leading-relaxed">
              Fastest Finger First ordering, live synchronized questions, locked answer status, and two lifelines
            </span>
            <span className="mt-4 flex items-center gap-1.5 text-xs font-bold text-cyan-300 group-hover:translate-x-1 transition-transform">
              Enter Guest Room <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </span>
          </button>
        </div>

        {/* Feature Badges — Professional Line Icons, No Emojis */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
          <span className="flex items-center gap-1.5 bg-[#050b24] border border-amber-500/25 px-3 py-1 rounded-lg">
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span>20 Registered Guests (4 FFF Groups)</span>
          </span>
          <span className="flex items-center gap-1.5 bg-[#050b24] border border-cyan-500/25 px-3 py-1 rounded-lg">
            <Target className="w-3.5 h-3.5 text-cyan-400" />
            <span>{questionBank.length} Hot Seat + {fffQuestionBank.length} FFF Questions</span>
          </span>
          <span className="flex items-center gap-1.5 bg-[#050b24] border border-amber-500/25 px-3 py-1 rounded-lg">
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>Host-Only Private Verification</span>
          </span>
          <span className="flex items-center gap-1.5 bg-[#050b24] border border-cyan-500/25 px-3 py-1 rounded-lg">
            <Phone className="w-3.5 h-3.5 text-cyan-400" />
            <span>50:50 &amp; Call a Friend</span>
          </span>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-20 text-center text-xs text-slate-400 max-w-4xl mx-auto w-full pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
        <span>Room PIN: <strong className="text-amber-400 font-mono tabular-nums">7860</strong></span>
        <span>Original KBC Television Production Design • All Audio Locally Verified</span>
        <button
          type="button"
          onClick={() => {
            syncEngine.hostResetGame();
          }}
          className="text-red-400 hover:text-red-300 underline"
        >
          Reset Session
        </button>
      </footer>

      {/* Admin Question Console Modal */}
      {showAdmin && <AdminQuestionManager onClose={() => setShowAdmin(false)} />}
    </div>
  );
}
