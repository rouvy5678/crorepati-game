import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie, revokeSession } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  await revokeSession(req);
  const response = NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
  clearSessionCookie(response);
  return response;
}
