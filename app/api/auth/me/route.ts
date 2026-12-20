import { NextRequest, NextResponse } from 'next/server';
import { readSessionTokenFromRequest } from '@/lib/server/auth';
import { getUserBySessionToken } from '@/lib/server/db';

export async function GET(req: NextRequest) {
  const token = readSessionTokenFromRequest(req);
  const user = getUserBySessionToken(token);
  return NextResponse.json({ user }, { status: 200 });
}
