// src/app/api/room/action/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { verifyHostRequest } from '@/lib/server/auth';
import { GameState, OptionKey } from '@/types/game';
import fffQuestionsData from '@/data/fffQuestions.json';
import { DEFAULT_PRIZE_LADDER } from '@/data/initialContestants';

function nextQuestionCycleSeed(currentSeed: number) {
  const steps = Array.from({ length: 210 }, (_, index) => index + 1)
    .filter((step) => [2, 3, 5, 7].every((factor) => step % factor !== 0));
  return currentSeed + steps[Math.floor(Math.random() * steps.length)];
}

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
    let answerRegistered: boolean | null = null;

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
        const canStart = ['LOBBY', 'SELECTING_CONTESTANT', 'ROUND_COMPLETE'].includes(session.phase) ||
          (session.phase === 'FFF_LEADERBOARD' && !currentState.active_contestant_id);
        if (!canStart) return NextResponse.json({ success: false, error: 'A fresh FFF round cannot start during an active contestant turn.' }, { status: 409 });
        const requestedGroup = Number(payload.group_number);
        if (!Number.isInteger(requestedGroup) || requestedGroup < 1 || requestedGroup > 4) {
          return NextResponse.json({ success: false, error: 'Invalid FFF round selection.' }, { status: 400 });
        }
        // Pick from the persisted room index, not the host tab's potentially
        // stale localStorage snapshot. This guarantees a fresh question even
        // after reconnects/reloads and keeps every device on the same round.
        const nextFFFIndex = (currentState.current_fff_index + 1) % fffQuestionsData.length;
        currentState = await GameRepository.updateRoomState(room_pin, {
          phase: 'FFF_ANNOUNCEMENT',
          current_fff_index: nextFFFIndex,
          current_group: requestedGroup as 1 | 2 | 3 | 4,
          timer_active: false,
          timer_end_timestamp: null,
        });
        break;
      }

      case 'LOCK_FFF': {
        if (session.phase !== 'FFF_ACTIVE') return NextResponse.json({ success: false, error: 'Only an active FFF round can be locked.' }, { status: 409 });
        await GameRepository.lockFFFRound(room_pin);
        currentState = await GameRepository.getRoomState(room_pin);
        break;
      }

      case 'REVEAL_FFF_LEADERBOARD': {
        if (session.phase !== 'FFF_LOCKED') return NextResponse.json({ success: false, error: 'Lock the FFF round before revealing results.' }, { status: 409 });
        await GameRepository.resolveFFFRound(room_pin);
        currentState = await GameRepository.getRoomState(room_pin);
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
        if (!Number.isInteger(requestedQuestionIndex) || requestedQuestionIndex !== expectedQuestionIndex || requestedQuestionIndex > 4) {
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
        if (session.phase !== 'QUESTION_ACTIVE' && session.phase !== 'ANSWER_SELECTED' && session.phase !== 'ANSWER_LOCKED') {
          return NextResponse.json({ success: false, error: 'An answer can only be locked during an active question.' }, { status: 409 });
        }
        const selectedOption = currentState.is_locked
          ? currentState.selected_option
          : (payload.option ?? currentState.selected_option);
        if (!['A', 'B', 'C', 'D'].includes(selectedOption)) {
          return NextResponse.json({ success: false, error: 'Select a valid answer before confirming it.' }, { status: 400 });
        }

        // Canonical server verification
        const activeContestant = contestants.find((c) => c.id === currentState.active_contestant_id);
        const fullQ = activeContestant
          ? await GameRepository.getCurrentQuestion(activeContestant.assigned_set, currentState.current_question_index + 1, true, currentState.current_fff_index)
          : null;
        if (!activeContestant || !fullQ) {
          return NextResponse.json({ success: false, error: 'No active contestant question is available to register.' }, { status: 409 });
        }

        const isCorrect = selectedOption === fullQ.correct_option;
        answerResult = isCorrect;
        const winAmount = DEFAULT_PRIZE_LADDER.find((tier) => tier.level === currentState.current_question_index + 1)?.amount || 0;

        const saved = await GameRepository.confirmHotSeatAnswer({
          roomPin: room_pin,
          questionId: fullQ.id,
          questionNumber: currentState.current_question_index + 1,
          selectedOption: selectedOption as OptionKey,
          correctOption: fullQ.correct_option,
          scoreAmount: winAmount,
        });
        if (!saved.success || !saved.answer_registered) {
          return NextResponse.json({ success: false, error: saved.error || 'Unable to save the answer.' }, { status: 409 });
        }
        currentState = await GameRepository.getRoomState(room_pin);
        contestants = await GameRepository.getContestants(room_pin);
        answerResult = saved.answer_result === true;
        answerRegistered = true;
        break;
      }

      case 'TRIGGER_5050': {
        if (session.phase !== 'QUESTION_ACTIVE' && session.phase !== 'ANSWER_SELECTED') return NextResponse.json({ success: false, error: '50:50 is unavailable in the current phase.' }, { status: 409 });
        const activeContestant = contestants.find((c) => c.id === currentState.active_contestant_id);
        const fullQ = activeContestant
          ? await GameRepository.getCurrentQuestion(activeContestant.assigned_set, currentState.current_question_index + 1, true, currentState.current_fff_index)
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
          ? await GameRepository.getCurrentQuestion(activeContestant.assigned_set, currentState.current_question_index + 1, true, currentState.current_fff_index)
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
        if (currentState.current_question_index < 4) {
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
          // Persist the contestant completion and next-group eligibility. The
          // client-only version left Supabase contestant rows stale, which made
          // later FFF rounds disagree with the host screen.
          const activeContestant = contestants.find((contestant) => contestant.id === currentState.active_contestant_id);
          if (activeContestant && activeContestant.status !== 'COMPLETED') {
            const saved = await GameRepository.updateContestantStatus(room_pin, activeContestant.id, 'COMPLETED');
            if (!saved) return NextResponse.json({ success: false, error: 'Unable to mark the contestant as completed.' }, { status: 500 });
            contestants = await GameRepository.getContestants(room_pin);
          }

          let nextGroup = currentState.current_group;
          let nextPhase: GameState['phase'] = 'ROUND_COMPLETE';
          const remainingInGroup = contestants.filter(
            (contestant) => contestant.group === currentState.current_group && contestant.status !== 'COMPLETED'
          );
          if (remainingInGroup.length === 0) {
            if (currentState.current_group < 4) {
              nextGroup = (currentState.current_group + 1) as 1 | 2 | 3 | 4;
              const nextGroupContestants = contestants.filter((contestant) => contestant.group === nextGroup);
              const statusUpdates = await Promise.all(nextGroupContestants.map((contestant) =>
                GameRepository.updateContestantStatus(room_pin, contestant.id, 'ELIGIBLE_FOR_FFF')
              ));
              if (statusUpdates.some((saved) => !saved)) {
                return NextResponse.json({ success: false, error: 'Unable to prepare the next group.' }, { status: 500 });
              }
              contestants = await GameRepository.getContestants(room_pin);
            } else {
              nextPhase = 'FINAL_RESULTS';
            }
          }

          currentState = await GameRepository.updateRoomState(room_pin, {
            phase: nextPhase,
            current_group: nextGroup,
            timer_active: false,
            timer_end_timestamp: null,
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
        const contestantsReset = await GameRepository.resetContestants(room_pin);
        if (!contestantsReset) {
          return NextResponse.json({ success: false, error: 'Unable to reset contestant progress.' }, { status: 500 });
        }
        currentState = await GameRepository.updateRoomState(room_pin, {
          phase: 'LOBBY',
          current_group: 1,
          active_contestant_id: null,
          current_question_index: 0,
          // This room-wide cycle seed selects fresh media/regular variants for
          // the next game while keeping host and contestant views in sync.
          current_fff_index: nextQuestionCycleSeed(currentState.current_fff_index),
          selected_option: null,
          is_locked: false,
          is_revealed: false,
          eliminated_options: [],
          timer_seconds: 45,
          timer_active: false,
          timer_end_timestamp: null,
          host_revealed_result: false,
          call_friend: {
            active: false,
            phase: 'DIALING',
            friend_name: 'Dr. Ramesh Sundaram',
            friend_avatar: '👨‍🏫',
            friend_occupation: 'History & Civics Professor',
            suggested_option: 'B',
            confidence_percent: 85,
            advice_text: 'Based on the facts, I am quite certain the answer is option B.',
            timer_seconds: 30,
          },
        });
        contestants = await GameRepository.getContestants(room_pin);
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
      ...(answerRegistered !== null ? { answer_registered: answerRegistered } : {}),
      server_now: Date.now(),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
