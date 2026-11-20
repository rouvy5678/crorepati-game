// src/components/GuestLogin.tsx
'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Contestant } from '@/types/game';
import { Sparkles, Key, User, ArrowRight } from 'lucide-react';

interface GuestLoginProps {
  onLogin: (contestant: Contestant, roomPin: string) => void;
  onBackToHome: () => void;
}

export const GuestLogin: React.FC<GuestLoginProps> = ({
  onLogin,
  onBackToHome,
}) => {
  const [pin, setPin] = useState('7860');
  const [accessCode, setAccessCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/auth/guest-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ room_pin: pin.trim(), access_code: accessCode.trim() }),
      });
      const result = await response.json();
      if (!response.ok || !result.success || !result.contestant) {
        setError(result.error || 'Unable to sign in with those credentials.');
        return;
      }
      onLogin(result.contestant as Contestant, result.room_pin as string);
    } catch {
      setError('Unable to reach the authentication service. Try again.');
    } finally {
      setIsSubmitting(false);
    }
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
                placeholder="KB-XXXX-XXXX"
                className="w-full bg-[#030617] border border-amber-500/40 rounded-lg px-4 py-2.5 text-cyan-300 font-mono font-bold text-base focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Enter Hot Seat Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm md:text-base py-2.5 rounded-lg shadow transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{isSubmitting ? 'Signing in…' : 'Enter Contestant Room'}</span>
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
