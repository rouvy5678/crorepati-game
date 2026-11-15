// src/app/api/auth/guest-login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { generateSessionToken } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const accessCode = String(body.access_code || '').trim().toUpperCase();
    const roomPin = String(body.room_pin || '7860').trim();

    const contestants = await GameRepository.getContestants(roomPin);
    const contestant = contestants.find((c) => c.access_code.toUpperCase() === accessCode);

    if (!contestant) {
      return NextResponse.json(
        { success: false, error: 'Invalid contestant access code' },
        { status: 401 }
      );
    }

    const sessionToken = generateSessionToken(contestant.id, roomPin);

    return NextResponse.json({
      success: true,
      contestant,
      session_token: sessionToken,
      room_pin: roomPin,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
