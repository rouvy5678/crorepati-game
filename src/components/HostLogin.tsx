'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ArrowRight, Key } from 'lucide-react';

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
    <main className="kbc-auth-page min-h-screen flex items-center justify-center p-4 text-white">
      <div className="kbc-auth-rings" aria-hidden="true" />
      <section className="kbc-auth-panel">
        <div className="kbc-auth-emblem">
          <Image src="/assets/brand/crorepati-logo-transparent.png" alt="Kaun Banega Crorepati emblem" width={78} height={78} priority className="h-full w-full object-contain" />
        </div>
        <h1 className="kbc-auth-heading">Host enters the studio</h1>
        <p className="kbc-auth-description">Production control · Sign in to your show room</p>
        {error && <div role="alert" className="kbc-auth-error mt-5 rounded-sm border p-3 text-sm">{error}</div>}
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="kbc-auth-label">
            Room PIN
            </span>
            <input value={roomPin} onChange={(event) => setRoomPin(event.target.value)} required maxLength={10} autoComplete="off" className="kbc-auth-input font-mono tabular-nums" />
          </label>
          <label className="block">
            <span className="kbc-auth-label">Host security PIN</span>
            <span className="relative block">
              <Key className="pointer-events-none absolute left-3 top-4 h-4 w-4 text-[#9eacc4]" />
              <input value={pin} onChange={(event) => setPin(event.target.value)} required type="password" autoComplete="current-password" className="kbc-auth-input pl-10 font-mono" />
            </span>
          </label>
          <button disabled={submitting} className="kbc-auth-submit flex w-full items-center justify-center gap-2 px-4 py-3 disabled:cursor-wait disabled:opacity-60">
            {submitting ? 'Signing in…' : 'Enter host studio'} <ArrowRight className="h-4 w-4" />
          </button>
        </form>
        <button type="button" onClick={onBack} className="kbc-auth-back mt-4 w-full text-center">← Back to the show</button>
      </section>
    </main>
  );
}
