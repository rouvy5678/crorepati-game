import { NextRequest, NextResponse } from 'next/server';
import { createAppSession, getHostSecretPin, pinMatches, setSessionCookie } from '@/lib/server/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const pin = String(body.pin || '').trim();
    const roomPin = String(body.room_pin || '7860').trim();
    if (!pinMatches(pin, getHostSecretPin())) {
      return NextResponse.json({ success: false, error: 'Invalid Host Security PIN.' }, { status: 401 });
    }
    if (!/^[A-Z0-9-]{1,10}$/.test(roomPin)) {
      return NextResponse.json({ success: false, error: 'Invalid room PIN.' }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    if (!supabase) return NextResponse.json({ success: false, error: 'Backend unavailable.' }, { status: 503 });
    const { data: room, error } = await supabase.from('game_rooms').select('room_pin').eq('room_pin', roomPin).maybeSingle();
    if (error || !room) return NextResponse.json({ success: false, error: 'Room not found.' }, { status: 404 });

    const session = await createAppSession({ role: 'HOST', roomPin });
    const response = NextResponse.json({ success: true, role: 'HOST', room_pin: roomPin }, { headers: { 'Cache-Control': 'no-store' } });
    setSessionCookie(response, session.cookieValue);
    return response;
  } catch {
    return NextResponse.json({ success: false, error: 'Unable to authenticate host.' }, { status: 500 });
  }
}
