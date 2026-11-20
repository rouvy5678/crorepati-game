import { NextRequest, NextResponse } from 'next/server';
import { SignJWT, jwtVerify } from 'jose';
import { randomUUID, timingSafeEqual } from 'crypto';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const SESSION_COOKIE = 'crorepati_session';
const SESSION_ISSUER = 'crorepati-app';
const SESSION_AUDIENCE = 'crorepati-app';
const SESSION_TTL_SECONDS = 60 * 60 * 8;
const REALTIME_TTL_SECONDS = 120;

export type SessionRole = 'HOST' | 'GUEST';

export interface AuthenticatedSession {
  sessionId: string;
  role: SessionRole;
  roomPin: string;
  contestantId: string | null;
  phase: string;
  expiresAt: string;
}

export function getHostSecretPin(): string {
  const pin = process.env.HOST_SECRET_PIN?.trim();
  if (pin && pin.length >= 6) return pin;
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    throw new Error('CONFIGURATION_ERROR: HOST_SECRET_PIN must be configured and at least 6 characters.');
  }
  return pin || '7860';
}

function getSessionSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || Buffer.byteLength(secret) < 32) {
    if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
      throw new Error('CONFIGURATION_ERROR: SESSION_SECRET must contain at least 32 bytes.');
    }
    return new TextEncoder().encode('local-only-crorepati-session-secret-not-for-production');
  }
  return new TextEncoder().encode(secret);
}

function getSupabaseJwtSecret(): Uint8Array {
  const secret = process.env.SUPABASE_JWT_SECRET?.trim();
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('CONFIGURATION_ERROR: SUPABASE_JWT_SECRET is required to issue Realtime access tokens.');
  }
  return new TextEncoder().encode(secret);
}

export function pinMatches(candidate: string, expected = getHostSecretPin()): boolean {
  const candidateBytes = Buffer.from(candidate, 'utf8');
  const expectedBytes = Buffer.from(expected, 'utf8');
  return candidateBytes.length === expectedBytes.length && timingSafeEqual(candidateBytes, expectedBytes);
}

export async function createAppSession(input: {
  role: SessionRole;
  roomPin: string;
  contestantId?: string;
}): Promise<{ sessionId: string; cookieValue: string; expiresAt: string }> {
  const supabase = getSupabaseServerClient();
  if (!supabase) throw new Error('Supabase server credentials are not configured.');
  const db = supabase as any;

  const sessionId = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
  const contestantId = input.role === 'GUEST' ? input.contestantId : null;
  if (input.role === 'GUEST' && !contestantId) throw new Error('Guest identity is required.');

  // Host devices must have independent sessions so a host login on one screen
  // does not revoke the host session on another. Guest sessions remain
  // single-session per contestant to prevent a reused access code from
  // silently keeping an older guest device authenticated.
  if (input.role === 'GUEST') {
    const now = new Date().toISOString();
    const { error: revokeError } = await db.from('app_sessions').update({ revoked_at: now })
      .eq('role', input.role)
      .eq('room_pin', input.roomPin)
      .eq('contestant_id', contestantId)
      .is('revoked_at', null);
    if (revokeError) throw new Error('Unable to rotate the previous session.');
  }

  const insert = db.from('app_sessions').insert({
    id: sessionId,
    role: input.role,
    room_pin: input.roomPin,
    contestant_id: contestantId,
    expires_at: expiresAt,
  });
  const { error } = await insert;
  if (error) throw new Error('Unable to create an authenticated session.');

  const cookieValue = await new SignJWT({
    session_id: sessionId,
    role: input.role,
    room_pin: input.roomPin,
    contestant_id: contestantId,
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuer(SESSION_ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSessionSecret());

  return { sessionId, cookieValue, expiresAt };
}

export function setSessionCookie(response: NextResponse, cookieValue: string, maxAge = SESSION_TTL_SECONDS) {
  response.cookies.set(SESSION_COOKIE, cookieValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
    sameSite: 'strict',
    path: '/',
    maxAge,
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });
}

export async function getAuthenticatedSession(req: NextRequest): Promise<AuthenticatedSession | null> {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  let claims: Record<string, unknown>;
  try {
    const verified = await jwtVerify(token, getSessionSecret(), {
      algorithms: ['HS256'],
      issuer: SESSION_ISSUER,
      audience: SESSION_AUDIENCE,
    });
    claims = verified.payload as Record<string, unknown>;
  } catch {
    return null;
  }

  const sessionId = typeof claims.session_id === 'string' ? claims.session_id : '';
  const role = claims.role === 'HOST' || claims.role === 'GUEST' ? claims.role : null;
  const roomPin = typeof claims.room_pin === 'string' ? claims.room_pin : '';
  const contestantId = typeof claims.contestant_id === 'string' ? claims.contestant_id : null;
  if (!sessionId || !role || !roomPin || (role === 'HOST' && contestantId) || (role === 'GUEST' && !contestantId)) {
    return null;
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) return null;
  const db = supabase as any;
  const { data: row, error } = await db
    .from('app_sessions')
    .select('id, role, room_pin, contestant_id, expires_at, revoked_at')
    .eq('id', sessionId)
    .maybeSingle();
  if (error || !row || row.revoked_at || new Date(row.expires_at).getTime() <= Date.now()) return null;
  if (row.role !== role || row.room_pin !== roomPin || row.contestant_id !== contestantId) return null;

  const { data: room, error: roomError } = await db
    .from('game_rooms')
    .select('phase')
    .eq('room_pin', roomPin)
    .maybeSingle();
  if (roomError || !room || typeof room.phase !== 'string' || !room.phase) return null;

  if (role === 'GUEST') {
    const { data: contestant, error: contestantError } = await db
      .from('contestants')
      .select('id, room_pin, status')
      .eq('id', contestantId)
      .eq('room_pin', roomPin)
      .maybeSingle();
    if (contestantError || !contestant || contestant.status === 'ELIMINATED') return null;
  }

  return {
    sessionId,
    role,
    roomPin,
    contestantId,
    phase: room.phase,
    expiresAt: row.expires_at,
  };
}

export async function verifyHostRequest(req: NextRequest): Promise<AuthenticatedSession | null> {
  const session = await getAuthenticatedSession(req);
  return session?.role === 'HOST' ? session : null;
}

export async function verifyGuestRequest(req: NextRequest): Promise<AuthenticatedSession | null> {
  const session = await getAuthenticatedSession(req);
  return session?.role === 'GUEST' ? session : null;
}

export async function revokeSession(req: NextRequest) {
  const session = await getAuthenticatedSession(req);
  if (!session) return;
  const supabase = getSupabaseServerClient();
  if (!supabase) return;
  await (supabase as any).from('app_sessions').update({ revoked_at: new Date().toISOString() }).eq('id', session.sessionId);
}

export async function createRealtimeAccessToken(session: AuthenticatedSession): Promise<string> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) throw new Error('Supabase URL is not configured.');
  const now = Math.floor(Date.now() / 1000);
  const appMetadata: Record<string, string> = {
    session_id: session.sessionId,
    crorepati_role: session.role,
    room_pin: session.roomPin,
  };
  if (session.contestantId) appMetadata.contestant_id = session.contestantId;

  return new SignJWT({
    role: 'authenticated',
    app_metadata: appMetadata,
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuer(`${supabaseUrl}/auth/v1`)
    .setAudience('authenticated')
    .setSubject(session.sessionId)
    .setIssuedAt(now)
    .setExpirationTime(now + REALTIME_TTL_SECONDS)
    .sign(getSupabaseJwtSecret());
}
