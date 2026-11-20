import { NextRequest, NextResponse } from 'next/server';
import { createAppSession, setSessionCookie } from '@/lib/server/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const accessCode = String(body.access_code || '').trim().toUpperCase();
    const roomPin = String(body.room_pin || '7860').trim();
    if (!/^[A-Z0-9-]{4,32}$/.test(accessCode) || !/^[A-Z0-9-]{1,10}$/.test(roomPin)) {
      return NextResponse.json({ success: false, error: 'Invalid room PIN or contestant access code.' }, { status: 401 });
    }

    const supabase = getSupabaseServerClient();
    if (!supabase) return NextResponse.json({ success: false, error: 'Backend unavailable.' }, { status: 503 });
    const { data: contestant, error } = await (supabase as any)
      .from('contestants')
      .select('id, room_pin, name, group_number, assigned_set, status, score, questions_completed, lifelines_used, answers_history, last_fff_result')
      .eq('room_pin', roomPin)
      .eq('access_code', accessCode)
      .maybeSingle();

    if (error || !contestant || contestant.status === 'ELIMINATED') {
      return NextResponse.json({ success: false, error: 'Invalid room PIN or contestant access code.' }, { status: 401 });
    }

    const session = await createAppSession({ role: 'GUEST', roomPin, contestantId: contestant.id });
    const response = NextResponse.json({
      success: true,
      contestant: {
        id: contestant.id,
        name: contestant.name,
        access_code: '',
        group: contestant.group_number,
        assigned_set: contestant.assigned_set,
        status: contestant.status,
        score: contestant.score,
        questions_completed: contestant.questions_completed,
        lifelines_used: contestant.lifelines_used,
        answers_history: contestant.answers_history,
        last_fff_result: contestant.last_fff_result,
      },
      room_pin: roomPin,
    }, { headers: { 'Cache-Control': 'no-store' } });
    setSessionCookie(response, session.cookieValue);
    return response;
  } catch {
    return NextResponse.json({ success: false, error: 'Unable to authenticate contestant.' }, { status: 500 });
  }
}
