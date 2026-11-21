'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { AnimatePresence } from 'framer-motion';
import { ArrowRight, Database, Radio, RotateCcw } from 'lucide-react';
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

export default function Home() {
  const [currentView, setCurrentView] = useState<'HOME' | 'HOST_LOGIN' | 'HOST' | 'GUEST_LOGIN' | 'GUEST' | 'WINNER'>('HOME');
  const [showIntro, setShowIntro] = useState(false);
  const [currentContestant, setCurrentContestant] = useState<Contestant | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [, setGameState] = useState<GameState>(syncEngine.getState());
  const [contestants, setContestants] = useState<Contestant[]>(syncEngine.getContestants());

  useEffect(() => {
    audioManager.init();
    if (!sessionStorage.getItem('kbc_has_seen_intro')) setShowIntro(true);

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

    return syncEngine.subscribe((state, conts) => {
      setGameState({ ...state });
      setContestants([...conts]);
      if (state.phase === 'FINAL_RESULTS' || state.phase === 'WINNER_CEREMONY') {
        setCurrentView((prev) => (prev === 'HOST' || prev === 'GUEST' ? 'WINNER' : prev));
      }
    });
  }, []);

  const handleIntroComplete = () => {
    sessionStorage.setItem('kbc_has_seen_intro', 'true');
    setShowIntro(false);
  };

  const handleEnterHost = () => {
    audioManager.resume();
    audioManager.play('intro');
    setCurrentView('HOST_LOGIN');
  };

  const handleEnterGuest = () => {
    audioManager.resume();
    setCurrentView(currentContestant ? 'GUEST' : 'GUEST_LOGIN');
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

  if (currentView === 'HOST') {
    return <div className="relative"><HostDashboard onLogout={handleHostLogout} />{showAdmin && <AdminQuestionManager onClose={() => setShowAdmin(false)} />}</div>;
  }
  if (currentView === 'HOST_LOGIN') return <HostLogin onLogin={handleHostLoggedIn} onBack={() => setCurrentView('HOME')} />;
  if (currentView === 'GUEST_LOGIN') return <GuestLogin onLogin={handleGuestLoggedIn} onBackToHome={() => setCurrentView('HOME')} />;
  if (currentView === 'GUEST' && currentContestant) return <GuestScreen currentContestant={currentContestant} onLogout={handleGuestLogout} />;
  if (currentView === 'WINNER') {
    return <WinnerScreen contestants={contestants} onRestartShow={() => { syncEngine.hostResetGame(); setCurrentView('HOME'); }} />;
  }

  return (
    <div className="home-shell relative min-h-screen flex flex-col text-white overflow-hidden">
      <div className="home-stage-art" aria-hidden="true"><div className="home-stage-rings" /></div>

      <AnimatePresence>{showIntro && <OpeningIntro onComplete={handleIntroComplete} />}</AnimatePresence>

      <header className="home-header relative z-20">
        <div className="home-header-status">
          <div className={`home-status${isProductionBackendMissing() ? ' home-status-error' : ''}`}>
            <span className="home-status-light" />
            <span>{isProductionBackendMissing() ? 'Backend connection required' : 'Broadcast studio ready'}</span>
          </div>
          <button type="button" onClick={() => setShowIntro(true)} className="home-utility-button" title="Replay opening sequence">
            <RotateCcw aria-hidden="true" size={14} /><span>Replay intro</span>
          </button>
        </div>
        <button type="button" onClick={() => setShowAdmin(true)} className="home-admin-button">
          <Database aria-hidden="true" size={15} />
          <span>Question bank <span className="home-admin-count">{questionBank.length}</span></span>
        </button>
      </header>

      <main className="home-main relative z-20">
        <div className="home-brandmark">
          <div className="home-brandmark-inner">
            <Image src="/assets/brand/crorepati-logo-transparent.png" alt="Kaun Banega Crorepati emblem" width={148} height={148} priority className="object-contain w-full h-full" />
          </div>
        </div>
        <p className="home-kicker"><Radio aria-hidden="true" size={14} /> AAPKA SWAGAT HAI</p>
        <h1 className="home-title">KAUN BANEGA <span>CROREPATI</span></h1>
        <p className="home-description">ज्ञान का खेल शुरू होने वाला है। अपनी जगह चुनिए।</p>

        <div className="home-roles">
          <button type="button" onClick={handleEnterHost} className="home-role home-role-host">
            <span className="home-role-key">H</span>
            <span className="home-role-copy">
              <span className="home-role-kicker">HOST</span>
              <span className="home-role-title">PRODUCTION CONTROL</span>
              <span className="home-role-description">Show ko yahan se sanchalit karein</span>
            </span>
            <ArrowRight className="home-role-arrow" aria-hidden="true" size={20} />
          </button>
          <button type="button" onClick={handleEnterGuest} className="home-role home-role-guest">
            <span className="home-role-key">C</span>
            <span className="home-role-copy">
              <span className="home-role-kicker">CONTESTANT</span>
              <span className="home-role-title">HOT SEAT MEIN AAIYE</span>
              <span className="home-role-description">Khel mein shamil hone ke liye</span>
            </span>
            <ArrowRight className="home-role-arrow" aria-hidden="true" size={20} />
          </button>
        </div>

        <div className="home-show-facts" aria-label="Show details">
          <span><strong>{questionBank.filter((question) => !question.type || question.type === 'regular').length}</strong> Hot Seat</span><i />
          <span><strong>20</strong> Contestants</span><i />
          <span><strong>{questionBank.filter((question) => question.type === 'audio').length}</strong> Audio</span><i />
          <span><strong>{questionBank.filter((question) => question.type === 'visual').length}</strong> Image</span>
          <i />
          <span><strong>{fffQuestionBank.length}</strong> FFF Questions</span>
        </div>
      </main>

      <footer className="home-footer relative z-20">
        <span className="home-room">ROOM PIN <strong>7860</strong></span>
        <span className="home-footer-note">A live, host-synchronized quiz show</span>
      </footer>

      {showAdmin && <AdminQuestionManager onClose={() => setShowAdmin(false)} />}
    </div>
  );
}
