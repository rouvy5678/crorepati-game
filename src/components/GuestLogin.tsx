// src/components/GuestLogin.tsx
'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Contestant } from '@/types/game';
import { INITIAL_CONTESTANTS } from '@/data/initialContestants';
import { Sparkles, Key, User, ArrowRight } from 'lucide-react';

interface GuestLoginProps {
  onLogin: (contestant: Contestant) => void;
  onBackToHome: () => void;
}

export const GuestLogin: React.FC<GuestLoginProps> = ({
  onLogin,
  onBackToHome,
}) => {
  const [pin, setPin] = useState('7860');
  const [accessCode, setAccessCode] = useState('KBC-101');
  const [selectedContestantId, setSelectedContestantId] = useState('GUEST-01');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError('Please enter a valid room PIN.');
      return;
    }

    // Match either by access code or selected contestant
    const found = INITIAL_CONTESTANTS.find(
      (c) =>
        c.access_code.toLowerCase() === accessCode.trim().toLowerCase() ||
        c.id === selectedContestantId
    );

    if (!found) {
      setError('Invalid guest access code. Please choose from the 20 registered contestants.');
      return;
    }

    onLogin(found);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-[#020617] text-white"
      style={{
        background: 'radial-gradient(circle at 50% 40%, #0d1a4d 0%, #060b26 50%, #020617 100%)',
      }}
    >
      <div className="w-full max-w-md bg-[#060c29] border-2 border-amber-500/70 rounded-2xl p-6 md:p-8 shadow-xl backdrop-blur-md">
        {/* Supplied Official Logo */}
        <div className="flex justify-center mb-4">
          <div className="relative w-20 h-20 rounded-full bg-gradient-to-b from-amber-400 to-amber-700 p-1 shadow-lg border border-amber-300/40">
            <div className="w-full h-full bg-[#03071e] rounded-full flex items-center justify-center p-1 overflow-hidden border border-white/10">
              <Image
                src="/assets/brand/crorepati-logo-transparent.png"
                alt="Crorepati Emblem"
                width={72}
                height={72}
                priority
                className="object-contain w-full h-full drop-shadow"
              />
            </div>
          </div>
        </div>

        <h2 className="text-xl md:text-2xl font-bold text-center text-amber-300 uppercase tracking-wider mb-1">
          JOIN AS CONTESTANT
        </h2>
        <p className="text-xs text-center text-slate-400 mb-6">
          Enter your Room PIN and unique Contestant Access Code
        </p>

        {error && (
          <div className="mb-4 bg-red-950/80 border border-red-500 text-red-200 text-xs p-3 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          {/* Room PIN */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Room PIN:
            </label>
            <div className="relative">
              <input
                type="text"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="7860"
                className="w-full bg-[#030617] border border-amber-500/40 rounded-lg px-4 py-2.5 text-amber-300 font-mono font-bold text-base focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Quick Contestant Select Picker (for seamless simulation/testing) */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Select Your Contestant Identity (20 Registered):
            </label>
            <select
              value={selectedContestantId}
              onChange={(e) => {
                setSelectedContestantId(e.target.value);
                const match = INITIAL_CONTESTANTS.find((c) => c.id === e.target.value);
                if (match) setAccessCode(match.access_code);
              }}
              className="w-full bg-[#030617] border border-amber-500/40 rounded-lg px-3 py-2 text-slate-200 text-sm focus:outline-none focus:border-amber-400"
            >
              {INITIAL_CONTESTANTS.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#030617] text-white">
                  [{c.id}] {c.name} (Group {c.group} • Set {c.assigned_set})
                </option>
              ))}
            </select>
          </div>

          {/* Guest Access Code */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Access Code:
            </label>
            <div className="relative">
              <input
                type="text"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="KBC-101"
                className="w-full bg-[#030617] border border-amber-500/40 rounded-lg px-4 py-2.5 text-cyan-300 font-mono font-bold text-base focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Enter Hot Seat Button */}
          <button
            type="submit"
            className="w-full mt-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm md:text-base py-2.5 rounded-lg shadow transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Enter Contestant Room</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onBackToHome}
            className="text-xs text-gray-400 hover:text-amber-400 underline transition"
          >
            ← Back to Homepage
          </button>
        </div>
      </div>
    </div>
  );
};
