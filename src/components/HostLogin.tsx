'use client';

import React, { useState } from 'react';
import { ArrowRight, Key, Tv } from 'lucide-react';

interface HostLoginProps {
  onLogin: (roomPin: string) => void;
  onBack: () => void;
}

export function HostLogin({ onLogin, onBack }: HostLoginProps) {
  const [pin, setPin] = useState('');
  const [roomPin, setRoomPin] = useState('7860');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/host-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ pin, room_pin: roomPin.trim() }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setError(result.error || 'Unable to sign in as host.');
        return;
      }
      onLogin(result.room_pin as string);
    } catch {
      setError('Unable to reach the authentication service. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-[#020617] text-white">
      <section className="w-full max-w-md rounded-2xl border border-amber-500/50 bg-[#060c29] p-7 shadow-xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15">
          <Tv className="h-7 w-7 text-amber-300" />
        </div>
        <h1 className="text-center text-xl font-bold uppercase tracking-wider text-amber-200">Host authentication</h1>
        <p className="mt-2 text-center text-sm text-slate-400">Sign in to the selected room. Your session is stored in a secure HttpOnly cookie.</p>
        {error && <div role="alert" className="mt-5 rounded-lg border border-red-500/50 bg-red-950/60 p-3 text-sm text-red-200">{error}</div>}
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-xs font-semibold uppercase text-slate-300">
            Room PIN
            <input value={roomPin} onChange={(event) => setRoomPin(event.target.value)} required maxLength={10} autoComplete="off" className="mt-1.5 w-full rounded-lg border border-amber-500/40 bg-[#030617] px-4 py-3 font-mono text-base text-amber-200 outline-none focus:border-amber-300" />
          </label>
          <label className="block text-xs font-semibold uppercase text-slate-300">
            Host security PIN
            <span className="relative mt-1.5 block">
              <Key className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
              <input value={pin} onChange={(event) => setPin(event.target.value)} required type="password" autoComplete="current-password" className="w-full rounded-lg border border-amber-500/40 bg-[#030617] py-3 pl-10 pr-4 font-mono text-base text-amber-200 outline-none focus:border-amber-300" />
            </span>
          </label>
          <button disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-3 font-bold text-slate-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60">
            {submitting ? 'Signing in…' : 'Enter host studio'} <ArrowRight className="h-4 w-4" />
          </button>
        </form>
        <button type="button" onClick={onBack} className="mt-5 w-full text-center text-sm text-slate-400 underline hover:text-amber-200">Back to home</button>
      </section>
    </main>
  );
}
