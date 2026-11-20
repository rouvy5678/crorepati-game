// src/app/api/room/state/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { getAuthenticatedSession, verifyHostRequest } from '@/lib/server/auth';
import { GamePhase, GameState, OptionKey } from '@/types/game';

const GAME_PHASES: GamePhase[] = [
  'LOBBY', 'SELECTING_CONTESTANT', 'FFF_ANNOUNCEMENT', 'FFF_ACTIVE', 'FFF_LOCKED',
  'FFF_LEADERBOARD', 'CONTESTANT_INTRO', 'QUESTION_READY', 'QUESTION_ANNOUNCEMENT',
  'QUESTION_ACTIVE', 'ANSWER_SELECTED', 'ANSWER_LOCKED', 'ANSWER_REVEAL',
  'ROUND_COMPLETE', 'FINAL_RESULTS', 'WINNER_CEREMONY',
];
const OPTIONS: OptionKey[] = ['A', 'B', 'C', 'D'];

export const dynamic = 'force-dynamic';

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
        activeQuestion = await GameRepository.getCurrentQuestion(
          activeContestant.assigned_set,
          state.current_question_index + 1,
          isHost,
          state.current_fff_index
        );
      }
    }

    const sanitizedContestants = isHost
      ? contestants
      : contestants.map(({ access_code, last_fff_result, ...rest }) => ({
          ...rest,
          access_code: 'PROTECTED',
          ...(state.phase === 'FFF_LEADERBOARD' && rest.group === state.current_group && last_fff_result
            ? { last_fff_result }
            : {}),
        }));

    const guestSafeState = isHost ? state : {
      ...state,
      call_friend: {
        ...state.call_friend,
        suggested_option: null,
        advice_text: state.call_friend.active ? 'Your friend is still thinking.' : '',
      },
    };

    const revealedQuestion = !isHost && state.is_revealed && state.host_revealed_result && activeQuestion
      ? await GameRepository.getCurrentQuestion(
          contestants.find((c) => c.id === state.active_contestant_id)!.assigned_set,
          state.current_question_index + 1,
          true,
          state.current_fff_index,
        )
      : null;

    return NextResponse.json({
      success: true,
      state: guestSafeState,
      contestants: sanitizedContestants,
      question: isHost ? activeQuestion : revealedQuestion || activeQuestion,
      is_host: isHost,
      server_now: Date.now(),
    }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await verifyHostRequest(req);
    if (!session) return NextResponse.json({ success: false, error: 'Host access required.' }, { status: 403 });

    const body = await req.json();
    const state = body?.state as Partial<GameState> | undefined;
    if (!state || state.room_pin !== session.roomPin || !GAME_PHASES.includes(state.phase as GamePhase)) {
      return NextResponse.json({ success: false, error: 'Invalid room state.' }, { status: 400 });
    }
    if (!Number.isInteger(state.current_group) || (state.current_group as number) < 1 || (state.current_group as number) > 4 ||
        !Number.isInteger(state.current_question_index) || (state.current_question_index as number) < 0 || (state.current_question_index as number) > 4 ||
        !Number.isInteger(state.current_fff_index) || (state.current_fff_index as number) < 0 ||
        !Number.isInteger(state.timer_seconds) || (state.timer_seconds as number) < 0 || (state.timer_seconds as number) > 300 ||
        typeof state.timer_active !== 'boolean' || typeof state.is_locked !== 'boolean' || typeof state.is_revealed !== 'boolean' ||
        typeof state.host_revealed_result !== 'boolean') {
      return NextResponse.json({ success: false, error: 'Invalid room state.' }, { status: 400 });
    }
    if (state.selected_option !== null && !OPTIONS.includes(state.selected_option as OptionKey)) {
      return NextResponse.json({ success: false, error: 'Invalid selected option.' }, { status: 400 });
    }
    if (!Array.isArray(state.eliminated_options) || state.eliminated_options.length > 2 ||
        state.eliminated_options.some((option) => !OPTIONS.includes(option))) {
      return NextResponse.json({ success: false, error: 'Invalid eliminated options.' }, { status: 400 });
    }

    if (state.active_contestant_id !== null) {
      if (typeof state.active_contestant_id !== 'string') {
        return NextResponse.json({ success: false, error: 'Invalid active contestant.' }, { status: 400 });
      }
      const contestants = await GameRepository.getContestants(session.roomPin);
      if (!contestants.some((contestant) => contestant.id === state.active_contestant_id)) {
        return NextResponse.json({ success: false, error: 'Active contestant is not in this room.' }, { status: 400 });
      }
    }

    const updates: Partial<GameState> = {
      phase: state.phase,
      current_group: state.current_group,
      active_contestant_id: state.active_contestant_id,
      current_question_index: state.current_question_index,
      current_fff_index: state.current_fff_index,
      selected_option: state.selected_option,
      is_locked: state.is_locked,
      is_revealed: state.is_revealed,
      host_revealed_result: state.host_revealed_result,
      eliminated_options: state.eliminated_options,
      timer_seconds: state.timer_seconds,
      timer_active: state.timer_active,
    };
    if (state.timer_end_timestamp === null ||
        (typeof state.timer_end_timestamp === 'number' && Number.isFinite(state.timer_end_timestamp))) {
      updates.timer_end_timestamp = state.timer_end_timestamp;
    }
    if (state.call_friend && typeof state.call_friend === 'object') {
      updates.call_friend = state.call_friend;
    }

    await GameRepository.updateRoomState(session.roomPin, updates);
    return NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ success: false, error: 'Unable to synchronize room state.' }, { status: 500 });
  }
}
