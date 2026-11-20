import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedSession } from '@/lib/server/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getAuthenticatedSession(req);
  if (!session) return NextResponse.json({ authenticated: false }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  if (session.role === 'HOST') return NextResponse.json({ authenticated: true, role: 'HOST', room_pin: session.roomPin }, { headers: { 'Cache-Control': 'no-store' } });

  const supabase = getSupabaseServerClient();
  if (!supabase || !session.contestantId) return NextResponse.json({ authenticated: false }, { status: 401 });
  const { data: c, error } = await (supabase as any).from('contestants')
    .select('id, name, group_number, assigned_set, status, score, questions_completed, lifelines_used, answers_history, last_fff_result')
    .eq('id', session.contestantId).eq('room_pin', session.roomPin).maybeSingle();
  if (error || !c) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({
    authenticated: true,
    role: 'GUEST',
    room_pin: session.roomPin,
    contestant: { ...c, access_code: '', group: c.group_number },
  }, { headers: { 'Cache-Control': 'no-store' } });
}
