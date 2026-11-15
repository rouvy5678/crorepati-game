// src/app/api/room/state/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { verifyHostRequest } from '@/lib/server/auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roomPin = searchParams.get('room_pin') || '7860';
    const isHost = verifyHostRequest(req);

    const [state, contestants] = await Promise.all([
      GameRepository.getRoomState(roomPin),
      GameRepository.getContestants(roomPin),
    ]);

    let activeQuestion = null;
    if (state.active_contestant_id) {
      const activeContestant = contestants.find((c) => c.id === state.active_contestant_id);
      if (activeContestant) {
        activeQuestion = GameRepository.getCurrentQuestion(
          activeContestant.assigned_set,
          state.current_question_index + 1,
          isHost
        );
      }
    }

    const sanitizedContestants = isHost
      ? contestants
      : contestants.map(({ access_code, ...rest }) => ({
          ...rest,
          access_code: 'PROTECTED',
        }));

    return NextResponse.json({
      success: true,
      state,
      contestants: sanitizedContestants,
      question: activeQuestion,
      is_host: isHost,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
