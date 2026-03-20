import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { MasteryBadge } from '@/components/mastery/MasteryBadge';
import { ALL_SEED_CONCEPTS, CONCEPT_IDS } from '@/content/concepts';
import { TOPIC_LABELS } from '@/types/domain';
import type { MasteryLevel, ReviewReason } from '@/types/domain';
import Link from 'next/link';

// Mock review queue — replace with Supabase query
const MOCK_REVIEW_QUEUE = [
  {
    conceptId: CONCEPT_IDS.OPPORTUNITY_COST,
    dueDate: '2026-03-21',
    priority: 7.5,
    reason: 'srs-due' as ReviewReason,
    masteryLevel: 2 as MasteryLevel,
  },
  {
    conceptId: CONCEPT_IDS.DEMAND,
    dueDate: '2026-03-21',
    priority: 5.0,
    reason: 'prereq-gap' as ReviewReason,
    masteryLevel: 0 as MasteryLevel,
  },
];

const REASON_LABELS: Record<ReviewReason, { label: string; variant: 'info' | 'warning' | 'danger' | 'default' }> = {
  'srs-due': { label: 'Due for review', variant: 'info' },
  'prereq-gap': { label: 'Prereq gap', variant: 'warning' },
  'exam-proximity': { label: 'Exam soon', variant: 'danger' },
  'interference-risk': { label: 'Interference risk', variant: 'warning' },
  'graph-weakness': { label: 'Graph weakness', variant: 'danger' },
  'false-confidence': { label: 'False confidence', variant: 'warning' },
};

export default function ReviewPage() {
  const conceptMap = new Map(ALL_SEED_CONCEPTS.map((c) => [c.id, c]));
  const dueItems = MOCK_REVIEW_QUEUE;

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Review Queue</h2>
        <p className="mt-1 text-sm text-gray-500">
          {dueItems.length} concept{dueItems.length !== 1 ? 's' : ''} due today, ordered by priority
        </p>
      </div>

      {dueItems.length === 0 ? (
        <Card>
          <p className="text-sm text-gray-500 text-center py-8">
            No concepts due for review today. Start today&apos;s session to make progress.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {dueItems.map(({ conceptId, priority, reason, masteryLevel }) => {
            const concept = conceptMap.get(conceptId);
            if (!concept) return null;
            const reasonInfo = REASON_LABELS[reason];

            return (
              <Card key={conceptId} className="hover:border-blue-300 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <MasteryBadge level={masteryLevel} size="sm" />
                      <Badge variant={reasonInfo.variant}>{reasonInfo.label}</Badge>
                    </div>
                    <h3 className="font-semibold text-gray-900">{concept.name}</h3>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {TOPIC_LABELS[concept.topic]} · Week {concept.week}
                    </p>
                    <p className="mt-1 text-sm text-gray-600 line-clamp-2">{concept.summary}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-gray-400 mb-2">Priority: {priority.toFixed(1)}</p>
                    <Link
                      href={`/review/${conceptId}`}
                      className="inline-flex h-8 items-center justify-center rounded-lg bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-700"
                    >
                      Review →
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* All concepts list */}
      <div className="mt-10">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
          All Concepts — Week 1 & 2
        </h3>
        <div className="space-y-2">
          {ALL_SEED_CONCEPTS.map((concept) => (
            <Link
              key={concept.id}
              href={`/review/${concept.id}`}
              className="flex items-center justify-between rounded-lg border border-gray-100 bg-white px-4 py-3 hover:border-blue-200 hover:bg-blue-50 transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-gray-900">{concept.name}</p>
                <p className="text-xs text-gray-400">Week {concept.week} · {TOPIC_LABELS[concept.topic]}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">
                  {'★'.repeat(concept.difficulty)}{'☆'.repeat(5 - concept.difficulty)}
                </span>
                <Badge variant={concept.assessmentRelevance === 'critical' ? 'danger' : 'outline'}>
                  {concept.assessmentRelevance}
                </Badge>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
