// src/app/api/room/action/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { verifyHostRequest } from '@/lib/server/auth';
import { OptionKey } from '@/types/game';

export async function POST(req: NextRequest) {
  try {
    const isHost = verifyHostRequest(req);
    if (!isHost) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Host credentials required' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { action, room_pin = '7860', payload = {} } = body;

    let currentState = await GameRepository.getRoomState(room_pin);
    let contestants = await GameRepository.getContestants(room_pin);

    switch (action) {
      case 'START_GAME': {
        currentState = await GameRepository.updateRoomState(room_pin, {
          phase: 'SELECTING_CONTESTANT',
        });
        break;
      }

      case 'FFF_ANNOUNCEMENT': {
        currentState = await GameRepository.updateRoomState(room_pin, {
          phase: 'FFF_ANNOUNCEMENT',
        });
        break;
      }

      case 'LOCK_FFF': {
        currentState = await GameRepository.updateRoomState(room_pin, {
          phase: 'FFF_LOCKED',
          timer_active: false,
        });
        break;
      }

      case 'REVEAL_FFF_LEADERBOARD': {
        // Find winner among eligible correct submissions
        const eligible = contestants
          .filter((c) => c.group === currentState.current_group && c.last_fff_result?.is_correct)
          .map((c) => c.last_fff_result!)
          .sort((a, b) => a.time_taken_ms - b.time_taken_ms);

        const winnerId = eligible.length > 0 ? eligible[0].player_id : null;

        currentState = await GameRepository.updateRoomState(room_pin, {
          phase: 'FFF_LEADERBOARD',
          active_contestant_id: winnerId,
          timer_active: false,
        });
        break;
      }

      case 'BRING_TO_HOT_SEAT': {
        const contestantId = payload.contestant_id;
        currentState = await GameRepository.updateRoomState(room_pin, {
          active_contestant_id: contestantId,
          phase: 'CONTESTANT_INTRO',
          current_question_index: 0,
          selected_option: null,
          is_locked: false,
          is_revealed: false,
          eliminated_options: [],
          host_revealed_result: false,
        });
        break;
      }

      case 'SHOW_QUESTION': {
        const seconds = 45;
        currentState = await GameRepository.updateRoomState(room_pin, {
          phase: 'QUESTION_ACTIVE',
          selected_option: null,
          is_locked: false,
          is_revealed: false,
          host_revealed_result: false,
          eliminated_options: [],
          timer_seconds: seconds,
          timer_active: true,
          timer_end_timestamp: Date.now() + seconds * 1000,
        });
        break;
      }

      case 'SELECT_OPTION': {
        if (currentState.is_locked) break;
        currentState = await GameRepository.updateRoomState(room_pin, {
          selected_option: payload.option as OptionKey,
          phase: 'ANSWER_SELECTED',
        });
        break;
      }

      case 'CONFIRM_ANSWER': {
        if (!currentState.selected_option || currentState.is_locked) break;

        // Canonical server verification
        const activeContestant = contestants.find((c) => c.id === currentState.active_contestant_id);
        const fullQ = activeContestant
          ? GameRepository.getCurrentQuestion(activeContestant.assigned_set, currentState.current_question_index + 1, true)
          : null;

        const isCorrect = !!fullQ && currentState.selected_option === fullQ.correct_option;
        const prizeAmounts = [1000, 2000, 5000, 10000, 20000, 50000, 100000];
        const winAmount = prizeAmounts[currentState.current_question_index] || 1000;

        currentState = await GameRepository.updateRoomState(room_pin, {
          is_locked: true,
          phase: 'ANSWER_LOCKED',
          is_revealed: true,
          host_revealed_result: true,
          timer_active: false,
        });

        // Update contestant score if correct
        if (activeContestant && isCorrect) {
          activeContestant.score = Math.max(activeContestant.score, winAmount);
          activeContestant.questions_completed += 1;
        }
        break;
      }

      case 'TRIGGER_5050': {
        const activeContestant = contestants.find((c) => c.id === currentState.active_contestant_id);
        const fullQ = activeContestant
          ? GameRepository.getCurrentQuestion(activeContestant.assigned_set, currentState.current_question_index + 1, true)
          : null;

        if (fullQ && currentState.eliminated_options.length === 0) {
          const incorrect = (['A', 'B', 'C', 'D'] as OptionKey[]).filter((opt) => opt !== fullQ.correct_option);
          const eliminated = incorrect.sort(() => 0.5 - Math.random()).slice(0, 2);

          currentState = await GameRepository.updateRoomState(room_pin, {
            eliminated_options: eliminated,
          });
        }
        break;
      }

      case 'TRIGGER_CALL_FRIEND': {
        const activeContestant = contestants.find((c) => c.id === currentState.active_contestant_id);
        const fullQ = activeContestant
          ? GameRepository.getCurrentQuestion(activeContestant.assigned_set, currentState.current_question_index + 1, true)
          : null;

        currentState = await GameRepository.updateRoomState(room_pin, {
          call_friend: {
            active: true,
            phase: 'CONNECTED',
            friend_name: 'Dr. Ramesh Sundaram',
            friend_avatar: '👨‍🏫',
            friend_occupation: 'Senior Academician',
            suggested_option: fullQ ? fullQ.correct_option : 'B',
            confidence_percent: 85,
            advice_text: 'Based on my knowledge, I recommend this option.',
            timer_seconds: 30,
          },
        });
        break;
      }

      case 'DISMISS_CALL_FRIEND': {
        currentState = await GameRepository.updateRoomState(room_pin, {
          call_friend: {
            ...currentState.call_friend,
            active: false,
            phase: 'ENDED',
          },
        });
        break;
      }

      case 'NEXT_QUESTION': {
        if (currentState.current_question_index < 6) {
          const nextIndex = currentState.current_question_index + 1;
          const seconds = 45;
          currentState = await GameRepository.updateRoomState(room_pin, {
            current_question_index: nextIndex,
            phase: 'QUESTION_ACTIVE',
            selected_option: null,
            is_locked: false,
            is_revealed: false,
            host_revealed_result: false,
            eliminated_options: [],
            timer_seconds: seconds,
            timer_active: true,
            timer_end_timestamp: Date.now() + seconds * 1000,
          });
        } else {
          // Completed hot seat!
          currentState = await GameRepository.updateRoomState(room_pin, {
            phase: 'ROUND_COMPLETE',
            timer_active: false,
          });
        }
        break;
      }

      case 'UPDATE_CONTESTANT_NAME': {
        const { contestant_id, name } = payload;
        if (contestant_id && name) {
          await GameRepository.updateContestantName(room_pin, contestant_id, name);
          contestants = await GameRepository.getContestants(room_pin);
        }
        break;
      }

      case 'RESET_GAME': {
        currentState = await GameRepository.updateRoomState(room_pin, {
          phase: 'LOBBY',
          current_group: 1,
          active_contestant_id: null,
          current_question_index: 0,
          current_fff_index: 0,
          selected_option: null,
          is_locked: false,
          is_revealed: false,
          eliminated_options: [],
          timer_seconds: 30,
          timer_active: false,
          host_revealed_result: false,
        });
        break;
      }

      default:
        return NextResponse.json({ success: false, error: `Unknown action: ${action}` }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      state: currentState,
      contestants,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
