// src/app/api/fff/submit/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { verifyGuestRequest } from '@/lib/server/auth';
import { OptionKey } from '@/types/game';

export async function POST(req: NextRequest) {
  try {
    const session = await verifyGuestRequest(req);
    if (!session?.contestantId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Guest credentials required' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const order = body.order as OptionKey[];

    if (!Array.isArray(order) || order.length !== 4 || new Set(order).size !== 4 ||
      order.some((option) => !['A', 'B', 'C', 'D'].includes(option))) {
      return NextResponse.json(
        { success: false, error: 'Invalid submission order: Must provide exactly 4 options' },
        { status: 400 }
      );
    }

    if (session.phase !== 'FFF_ACTIVE') {
      return NextResponse.json({ success: false, error: 'The FFF round is not accepting submissions.' }, { status: 409 });
    }
    const contestants = await GameRepository.getContestants(session.roomPin);
    const contestant = contestants.find((candidate) => candidate.id === session.contestantId);
    if (!contestant || contestant.status !== 'IN_FFF') {
      return NextResponse.json({ success: false, error: 'This contestant is not eligible for the active FFF round.' }, { status: 403 });
    }
    const result = await GameRepository.submitFFFAnswer(session.roomPin, session.contestantId, order);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      time_taken_ms: result.time_taken_ms,
      is_correct: result.is_correct,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
