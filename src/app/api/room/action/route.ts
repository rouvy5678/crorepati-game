// src/app/api/room/action/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { verifyHostRequest } from '@/lib/server/auth';
import { OptionKey } from '@/types/game';

export async function POST(req: NextRequest) {
  try {
    const session = await verifyHostRequest(req);
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Host credentials required' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { action, payload = {} } = body;
    const room_pin = session.roomPin;

    let currentState = await GameRepository.getRoomState(room_pin);
    let contestants = await GameRepository.getContestants(room_pin);
    let answerResult: boolean | null = null;

    switch (action) {
      case 'START_GAME': {
        if (!['LOBBY', 'ROUND_COMPLETE'].includes(currentState.phase)) return NextResponse.json({ success: false, error: 'A contestant can only be selected between rounds.' }, { status: 409 });
        const contestantId = String(payload.contestant_id || '');
        const contestant = contestants.find((c) => c.id === contestantId && c.status !== 'COMPLETED' && c.status !== 'ELIMINATED');
        if (!contestant) return NextResponse.json({ success: false, error: 'Choose an available contestant.' }, { status: 400 });
        await GameRepository.updateContestantStatus(room_pin, contestant.id, 'ON_HOT_SEAT');
        contestants = await GameRepository.getContestants(room_pin);
        currentState = await GameRepository.updateRoomState(room_pin, {
          phase: 'CONTESTANT_INTRO', active_contestant_id: contestant.id,
          current_question_index: 0, selected_option: null, is_locked: false,
          is_revealed: false, host_revealed_result: false, eliminated_options: [],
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
        if (session.phase !== 'FFF_ACTIVE') return NextResponse.json({ success: false, error: 'Only an active FFF round can be locked.' }, { status: 409 });
        currentState = await GameRepository.updateRoomState(room_pin, {
          phase: 'FFF_LOCKED',
          timer_active: false,
        });
        break;
      }

      case 'REVEAL_FFF_LEADERBOARD': {
        if (session.phase !== 'FFF_LOCKED') return NextResponse.json({ success: false, error: 'Lock the FFF round before revealing results.' }, { status: 409 });
        // Find winner among eligible correct submissions
        const eligible = contestants
          .filter((c) => c.group === currentState.current_group && c.last_fff_result?.is_correct)
          .map((c) => c.last_fff_result!)
          .sort((a, b) => a.time_taken_ms - b.time_taken_ms);

        const winnerId = eligible.length > 0 ? eligible[0].player_id : null;

        await Promise.all(contestants
          .filter((c) => c.group === currentState.current_group)
          .map((c) => GameRepository.updateContestantStatus(
            room_pin,
            c.id,
            c.id === winnerId ? 'FFF_WINNER' : 'ELIGIBLE_FOR_FFF',
          )));

        currentState = await GameRepository.updateRoomState(room_pin, {
          phase: 'FFF_LEADERBOARD',
          active_contestant_id: winnerId,
          timer_active: false,
        });
        contestants = await GameRepository.getContestants(room_pin);
        break;
      }

      case 'INVITE_FFF_WINNER': {
        const contestantId = payload.contestant_id;
        if (session.phase !== 'FFF_LEADERBOARD' || !contestantId || contestantId !== currentState.active_contestant_id) {
          return NextResponse.json({ success: false, error: 'Only the revealed FFF winner can be invited.' }, { status: 409 });
        }
        const winner = contestants.find((c) => c.id === contestantId && c.group === currentState.current_group);
        if (!winner || winner.status !== 'FFF_WINNER' || !winner.last_fff_result?.is_correct) {
          return NextResponse.json({ success: false, error: 'The fastest correct contestant is not available to invite.' }, { status: 409 });
        }
        const updated = await GameRepository.updateContestantStatus(room_pin, contestantId, 'INVITED_TO_HOT_SEAT');
        if (!updated) return NextResponse.json({ success: false, error: 'Unable to invite the FFF winner.' }, { status: 500 });
        contestants = await GameRepository.getContestants(room_pin);
        break;
      }

      case 'SHOW_QUESTION': {
        if (session.phase !== 'CONTESTANT_INTRO' && session.phase !== 'ANSWER_LOCKED') return NextResponse.json({ success: false, error: 'A question cannot be shown in the current phase.' }, { status: 409 });
        const requestedQuestionIndex = Number(payload.question_index ?? currentState.current_question_index);
        const expectedQuestionIndex = session.phase === 'CONTESTANT_INTRO'
          ? 0
          : currentState.current_question_index + 1;
        if (!Number.isInteger(requestedQuestionIndex) || requestedQuestionIndex !== expectedQuestionIndex || requestedQuestionIndex > 6) {
          return NextResponse.json({ success: false, error: 'Question progression is out of sequence.' }, { status: 409 });
        }
        const seconds = 45;
        currentState = await GameRepository.updateRoomState(room_pin, {
          phase: 'QUESTION_ACTIVE',
          current_question_index: requestedQuestionIndex,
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
        if (session.phase !== 'QUESTION_ACTIVE' && session.phase !== 'ANSWER_SELECTED') return NextResponse.json({ success: false, error: 'Answers can only be selected during an active question.' }, { status: 409 });
        if (!['A', 'B', 'C', 'D'].includes(payload.option)) return NextResponse.json({ success: false, error: 'Invalid answer option.' }, { status: 400 });
        if (currentState.is_locked) break;
        currentState = await GameRepository.updateRoomState(room_pin, {
          selected_option: payload.option as OptionKey,
          phase: 'ANSWER_SELECTED',
        });
        break;
      }

      case 'CONFIRM_ANSWER': {
        if (session.phase !== 'ANSWER_SELECTED') return NextResponse.json({ success: false, error: 'Select an answer before confirming it.' }, { status: 409 });
        if (!currentState.selected_option || currentState.is_locked) break;

        // Canonical server verification
        const activeContestant = contestants.find((c) => c.id === currentState.active_contestant_id);
        const fullQ = activeContestant
          ? GameRepository.getCurrentQuestion(activeContestant.assigned_set, currentState.current_question_index + 1, true, currentState.current_fff_index)
          : null;

        const isCorrect = !!fullQ && currentState.selected_option === fullQ.correct_option;
        answerResult = isCorrect;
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
        if (activeContestant) {
          const history = [
            ...(activeContestant.answers_history || []),
            {
              question_id: fullQ?.id || '',
              question_number: currentState.current_question_index + 1,
              submitted_option: currentState.selected_option!,
              is_correct: isCorrect,
              time_taken_ms: 0,
            },
          ];
          const saved = await GameRepository.updateContestantAnswerProgress(
            room_pin,
            activeContestant.id,
            isCorrect ? Math.max(activeContestant.score, winAmount) : activeContestant.score,
            activeContestant.questions_completed + 1,
            history,
          );
          if (!saved) return NextResponse.json({ success: false, error: 'Answer was revealed but contestant progress could not be saved.' }, { status: 500 });
          contestants = await GameRepository.getContestants(room_pin);
        }
        break;
      }

      case 'TRIGGER_5050': {
        if (session.phase !== 'QUESTION_ACTIVE' && session.phase !== 'ANSWER_SELECTED') return NextResponse.json({ success: false, error: '50:50 is unavailable in the current phase.' }, { status: 409 });
        const activeContestant = contestants.find((c) => c.id === currentState.active_contestant_id);
        const fullQ = activeContestant
          ? GameRepository.getCurrentQuestion(activeContestant.assigned_set, currentState.current_question_index + 1, true, currentState.current_fff_index)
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
        if (session.phase !== 'QUESTION_ACTIVE' && session.phase !== 'ANSWER_SELECTED') return NextResponse.json({ success: false, error: 'Call a Friend is unavailable in the current phase.' }, { status: 409 });
        const activeContestant = contestants.find((c) => c.id === currentState.active_contestant_id);
        const fullQ = activeContestant
          ? GameRepository.getCurrentQuestion(activeContestant.assigned_set, currentState.current_question_index + 1, true, currentState.current_fff_index)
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
        if (session.phase !== 'ANSWER_LOCKED') return NextResponse.json({ success: false, error: 'The selected answer must be locked before advancing.' }, { status: 409 });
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
      ...(answerResult !== null ? { answer_result: answerResult } : {}),
      server_now: Date.now(),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
