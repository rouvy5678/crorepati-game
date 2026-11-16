// src/app/api/fff/start/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { verifyHostRequest } from '@/lib/server/auth';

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
    const roomPin = session.roomPin;
    const fffIndex = Number(body.fff_index || 0);
    const groupNumber = Number(body.group_number || 1);

    if (session.phase !== 'FFF_ANNOUNCEMENT' && session.phase !== 'FFF_LOCKED' && session.phase !== 'LOBBY') {
      return NextResponse.json({ success: false, error: 'FFF cannot be started in the current game phase.' }, { status: 409 });
    }
    const result = await GameRepository.startFFFRound(roomPin, fffIndex, groupNumber);

    // Update room phase to FFF_ACTIVE
    await GameRepository.updateRoomState(roomPin, {
      phase: 'FFF_ACTIVE',
      current_fff_index: fffIndex,
      current_group: groupNumber as any,
      timer_seconds: 30,
      timer_active: true,
      timer_end_timestamp: result.serverDeadline,
    });

    return NextResponse.json({
      success: true,
      round_id: result.roundId,
      server_start_time: result.serverStartTime,
      server_deadline: result.serverDeadline,
      server_now: Date.now(),
      question: result.question,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
