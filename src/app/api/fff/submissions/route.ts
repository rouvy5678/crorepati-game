import { NextRequest, NextResponse } from 'next/server';
import { GameRepository } from '@/lib/server/gameRepository';
import { verifyHostRequest } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await verifyHostRequest(req);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Host credentials required.' }, { status: 403 });
    }

    const state = await GameRepository.getRoomState(session.roomPin);
    const submissions = await GameRepository.getFFFRoundSubmissions(
      session.roomPin,
      state.current_group,
      state.current_fff_index,
    );

    return NextResponse.json({
      success: true,
      group_number: state.current_group,
      fff_index: state.current_fff_index,
      submissions,
      server_now: Date.now(),
    }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
  } catch (error) {
    console.error('[FFF] Could not load live submissions.', error);
    return NextResponse.json(
      { success: false, error: 'Unable to load live FFF submissions.' },
      { status: 500, headers: { 'Cache-Control': 'no-store, max-age=0' } },
    );
  }
}
