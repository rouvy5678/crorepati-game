// src/app/api/auth/host-login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getHostSecretPin } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const pin = String(body.pin || '').trim();

    const expectedPin = getHostSecretPin();

    if (pin === expectedPin) {
      return NextResponse.json({
        success: true,
        token: `host_session_${expectedPin}`,
        role: 'HOST',
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid Host Security PIN' },
      { status: 401 }
    );
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
