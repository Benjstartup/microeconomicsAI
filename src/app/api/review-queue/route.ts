import { NextResponse } from 'next/server';
import { todayIso } from '@/lib/utils/dates';
import type { ReviewQueueResponse, ApiError } from '@/types/api';
import type { ReviewQueueItem } from '@/types/domain';
import { CONCEPT_IDS } from '@/content/concepts';

// TODO: Replace with Supabase query
function getMockReviewQueue(): ReviewQueueItem[] {
  return [
    {
      id: 'rq-1',
      userId: 'mock-user-001',
      conceptId: CONCEPT_IDS.OPPORTUNITY_COST,
      dueDate: todayIso(),
      priority: 7.5,
      reason: 'srs-due',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rq-2',
      userId: 'mock-user-001',
      conceptId: CONCEPT_IDS.DEMAND,
      dueDate: todayIso(),
      priority: 5.0,
      reason: 'prereq-gap',
      createdAt: new Date().toISOString(),
    },
  ];
}

export async function GET(): Promise<NextResponse<ReviewQueueResponse | ApiError>> {
  try {
    const items = getMockReviewQueue();
    const urgentCount = items.filter((i) => i.priority > 5).length;

    return NextResponse.json({ items, totalDue: items.length, urgentCount });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to load review queue' }, { status: 500 });
  }
}
