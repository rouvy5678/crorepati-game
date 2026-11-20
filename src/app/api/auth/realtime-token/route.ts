import { NextRequest, NextResponse } from 'next/server';
import { createRealtimeAccessToken, getAuthenticatedSession } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getAuthenticatedSession(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  try {
    const token = await createRealtimeAccessToken(session);
    return NextResponse.json({ token, expires_in: 120 }, { headers: { 'Cache-Control': 'no-store, private' } });
  } catch (error) {
    // Keep secrets out of logs; preserve only the configuration error class
    // needed to diagnose why this endpoint cannot issue Supabase JWTs.
    const detail = error instanceof Error && error.message.startsWith('CONFIGURATION_ERROR:')
      ? error.message
      : 'JWT signing failed.';
    console.error(`[Realtime Auth] ${detail}`);
    return NextResponse.json({ error: 'Realtime authentication is not configured.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
