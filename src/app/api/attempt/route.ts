import { NextResponse } from 'next/server';
import { computeSchedule, initMasteryState } from '@/lib/engine/scheduler';
import { ALL_SEED_QUESTIONS } from '@/content/questions';
import { ALL_SEED_CONCEPTS } from '@/content/concepts';
import { todayIso } from '@/lib/utils/dates';
import type { RecordAttemptRequest, RecordAttemptResponse, ApiError } from '@/types/api';
import type { MasteryState, Attempt, MCQPayload } from '@/types/domain';

export async function POST(
  request: Request
): Promise<NextResponse<RecordAttemptResponse | ApiError>> {
  try {
    const body: RecordAttemptRequest = await request.json();
    const { questionId, conceptId, sessionId, phase, responsePayload, timeSpentSeconds } = body;

    const question = ALL_SEED_QUESTIONS.find((q) => q.id === questionId);
    if (!question) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 });
    }

    const concept = ALL_SEED_CONCEPTS.find((c) => c.id === conceptId);
    if (!concept) {
      return NextResponse.json({ error: 'Concept not found' }, { status: 404 });
    }

    // Determine correctness
    let isCorrect = false;
    let partialScore: number | undefined;

    if (question.type === 'mcq') {
      const payload = question.payload as MCQPayload;
      isCorrect = responsePayload === payload.correctOptionId;
    } else {
      // Short answer / numerical — stub: not auto-marked yet
      isCorrect = false;
      partialScore = 0.5;
    }

    const attempt: Attempt = {
      id: `attempt-${Date.now()}`,
      userId: 'mock-user-001',
      questionId,
      conceptId,
      skillType: question.skillType,
      sessionId,
      answeredAt: new Date().toISOString(),
      isCorrect,
      partialScore,
      responsePayload,
      timeSpentSeconds,
      selfConfidence: undefined,
      phase,
    };

    // Update mastery (mock — in production reads from Supabase first)
    const mockCurrentState: MasteryState = initMasteryState('mock-user-001', conceptId);

    const { updatedState } = computeSchedule({
      state: mockCurrentState,
      attempt,
      concept,
    });

    return NextResponse.json({
      attempt,
      isCorrect,
      partialScore,
      updatedMastery: updatedState,
    });
  } catch (err) {
    console.error('[attempt]', err);
    return NextResponse.json(
      { error: 'Failed to record attempt', details: String(err) },
      { status: 500 }
    );
  }
}
