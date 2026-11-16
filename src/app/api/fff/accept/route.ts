import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { verifyGuestRequest } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const session = await verifyGuestRequest(req);
    const contestantId = session?.contestantId;
    if (!session || !contestantId) {
      return NextResponse.json({ success: false, error: 'Contestant login is required.' }, { status: 401 });
    }

    const state = await GameRepository.getRoomState(session.roomPin);
    if (state.phase !== 'FFF_LEADERBOARD' || state.active_contestant_id !== contestantId) {
      return NextResponse.json({ success: false, error: 'There is no Hot Seat invitation for this contestant.' }, { status: 409 });
    }

    const contestants = await GameRepository.getContestants(session.roomPin);
    const winner = contestants.find((contestant) => contestant.id === contestantId);
    if (!winner || winner.status !== 'INVITED_TO_HOT_SEAT' || !winner.last_fff_result?.is_correct) {
      return NextResponse.json({ success: false, error: 'The host invitation is not active.' }, { status: 409 });
    }

    const statusUpdated = await GameRepository.updateContestantStatus(session.roomPin, contestantId, 'ON_HOT_SEAT');
    if (!statusUpdated) {
      return NextResponse.json({ success: false, error: 'Unable to accept the invitation.' }, { status: 500 });
    }

    try {
      const nextState = await GameRepository.updateRoomState(session.roomPin, {
        phase: 'CONTESTANT_INTRO',
        active_contestant_id: contestantId,
        current_question_index: 0,
        selected_option: null,
        is_locked: false,
        is_revealed: false,
        eliminated_options: [],
        host_revealed_result: false,
        timer_seconds: 45,
        timer_active: false,
        timer_end_timestamp: null,
      });
      const updatedContestants = await GameRepository.getContestants(session.roomPin);
      return NextResponse.json({
        success: true,
        state: {
          ...nextState,
          call_friend: {
            ...nextState.call_friend,
            suggested_option: null,
            advice_text: nextState.call_friend.active ? 'Your friend is still thinking.' : '',
          },
        },
        contestants: updatedContestants.map(({ access_code, ...contestant }) => ({
          ...contestant,
          access_code: 'PROTECTED',
        })),
      }, { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
      await GameRepository.updateContestantStatus(session.roomPin, contestantId, 'INVITED_TO_HOT_SEAT');
      throw error;
    }
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Unable to accept the Hot Seat invitation.' }, { status: 500 });
  }
}
