// src/app/api/questions/current/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { getAuthenticatedSession } from '@/lib/server/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await getAuthenticatedSession(req);
    if (!session) return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 401 });
    const roomPin = session.roomPin;
    const isHost = session.role === 'HOST';

    const state = await GameRepository.getRoomState(roomPin);
    if (!state.active_contestant_id) {
      return NextResponse.json({ success: true, question: null });
    }

    const contestants = await GameRepository.getContestants(roomPin);
    const active = contestants.find((c) => c.id === state.active_contestant_id);

    if (!active) {
      return NextResponse.json({ success: true, question: null });
    }

    const question = await GameRepository.getCurrentQuestion(
      active.assigned_set,
      state.current_question_index + 1,
      isHost || (state.is_revealed && state.host_revealed_result),
      state.current_fff_index
    );

    return NextResponse.json({
      success: true,
      question,
      is_host: isHost,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
