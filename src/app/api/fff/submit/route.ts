// src/app/api/fff/submit/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { verifyGuestRequest } from '@/lib/server/auth';
import { OptionKey } from '@/types/game';

export async function POST(req: NextRequest) {
  try {
    const { isValid, contestantId, roomPin } = verifyGuestRequest(req);
    if (!isValid || !contestantId || !roomPin) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Guest credentials required' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const order = body.order as OptionKey[];

    if (!Array.isArray(order) || order.length !== 4) {
      return NextResponse.json(
        { success: false, error: 'Invalid submission order: Must provide exactly 4 options' },
        { status: 400 }
      );
    }

    const result = await GameRepository.submitFFFAnswer(roomPin, contestantId, order);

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
