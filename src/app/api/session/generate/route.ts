import { NextResponse } from 'next/server';
import { generateMockSessionPlan } from '@/lib/mock/session-mock';
import type { GenerateSessionRequest, GenerateSessionResponse, ApiError } from '@/types/api';

export async function POST(request: Request): Promise<NextResponse<GenerateSessionResponse | ApiError>> {
  try {
    const body: GenerateSessionRequest = await request.json().catch(() => ({}));

    // TODO: Replace with real Supabase query once auth is wired
    const { plan, warnings } = generateMockSessionPlan(45);

    return NextResponse.json({ plan, warnings });
  } catch (err) {
    console.error('[session/generate]', err);
    return NextResponse.json(
      { error: 'Failed to generate session plan', details: String(err) },
      { status: 500 }
    );
  }
}
