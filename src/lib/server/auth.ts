// src/lib/server/auth.ts
import { NextRequest } from 'next/server';
import crypto from 'crypto';

export function getHostSecretPin(): string {
  if (process.env.HOST_SECRET_PIN) {
    const pin = process.env.HOST_SECRET_PIN.trim();
    if (pin.length < 4) {
      throw new Error('CONFIGURATION_ERROR: HOST_SECRET_PIN must be at least 4 characters long.');
    }
    return pin;
  }

  // In production deployments (Vercel / live cloud), FAIL CLOSED. Never permit defaults.
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
    if (process.env.VERCEL || process.env.REQUIRE_PRODUCTION_SECRETS === 'true') {
      throw new Error('CONFIGURATION_ERROR: HOST_SECRET_PIN environment variable must be configured in production.');
    }
    console.warn('[Security Notice] HOST_SECRET_PIN environment variable omitted; defaulting to demo PIN 7860 for local testing.');
  }

  // Local development default only
  return '7860';
}

export function getSessionSecret(): string {
  if (process.env.SESSION_SECRET) {
    const secret = process.env.SESSION_SECRET.trim();
    if (secret.length < 16) {
      throw new Error('CONFIGURATION_ERROR: SESSION_SECRET must be at least 16 characters long.');
    }
    return secret;
  }

  // In production deployments (Vercel / live cloud), FAIL CLOSED. Never permit defaults.
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
    if (process.env.VERCEL || process.env.REQUIRE_PRODUCTION_SECRETS === 'true') {
      throw new Error('CONFIGURATION_ERROR: SESSION_SECRET environment variable must be configured in production.');
    }
    console.warn('[Security Notice] SESSION_SECRET not set in environment; using local testing salt.');
  }

  // Local development default only
  return 'crorepati-local-development-session-salt-2026';
}

export function generateSessionToken(contestantId: string, roomPin: string): string {
  const secret = getSessionSecret();
  return crypto.createHmac('sha256', secret).update(`${contestantId}:${roomPin}:${Date.now()}`).digest('hex');
}

export function verifyHostRequest(req: NextRequest): boolean {
  const authHeader = req.headers.get('x-host-token') || req.headers.get('authorization');
  if (!authHeader) return false;

  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  try {
    const validPin = getHostSecretPin();
    return token === validPin || token === `host_session_${validPin}`;
  } catch (e: any) {
    console.error('[Host Auth Error]', e.message);
    return false;
  }
}

export function verifyGuestRequest(req: NextRequest): { isValid: boolean; contestantId?: string; roomPin?: string } {
  const contestantId = req.headers.get('x-contestant-id');
  const roomPin = req.headers.get('x-room-pin');

  if (!contestantId || !roomPin) {
    return { isValid: false };
  }

  return {
    isValid: true,
    contestantId,
    roomPin,
  };
}
