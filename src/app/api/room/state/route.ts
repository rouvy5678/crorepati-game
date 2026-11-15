// src/app/api/room/state/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { getAuthenticatedSession } from '@/lib/server/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await getAuthenticatedSession(req);
    if (!session) return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 401 });
    const roomPin = session.roomPin;
    const isHost = session.role === 'HOST';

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
      : contestants.map(({ access_code, last_fff_result, ...rest }) => ({
          ...rest,
          access_code: 'PROTECTED',
        }));

    const guestSafeState = isHost ? state : {
      ...state,
      call_friend: {
        ...state.call_friend,
        suggested_option: null,
        advice_text: state.call_friend.active ? 'Your friend is still thinking.' : '',
      },
    };

    return NextResponse.json({
      success: true,
      state: guestSafeState,
      contestants: sanitizedContestants,
      question: activeQuestion,
      is_host: isHost,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
