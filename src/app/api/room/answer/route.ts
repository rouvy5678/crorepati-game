import { NextRequest, NextResponse } from 'next/server';
import { verifyGuestRequest } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  try {
    const session = await verifyGuestRequest(req);
    if (!session?.contestantId) {
      return NextResponse.json({ success: false, error: 'Contestant access is required.' }, { status: 401 });
    }

    return NextResponse.json({ success: false, error: 'Hot Seat answers are controlled by the host.' }, { status: 403 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to save the answer.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
