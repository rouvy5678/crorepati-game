// src/app/api/questions/current/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { verifyHostRequest } from '@/lib/server/auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roomPin = searchParams.get('room_pin') || '7860';
    const isHost = verifyHostRequest(req);

    const state = await GameRepository.getRoomState(roomPin);
    if (!state.active_contestant_id) {
      return NextResponse.json({ success: true, question: null });
    }

    const contestants = await GameRepository.getContestants(roomPin);
    const active = contestants.find((c) => c.id === state.active_contestant_id);

    if (!active) {
      return NextResponse.json({ success: true, question: null });
    }

    const question = GameRepository.getCurrentQuestion(
      active.assigned_set,
      state.current_question_index + 1,
      isHost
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
