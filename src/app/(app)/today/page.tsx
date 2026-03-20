import { generateMockSessionPlan } from '@/lib/mock/session-mock';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatDateDisplay } from '@/lib/utils/dates';
import { todayIso } from '@/lib/utils/dates';
import Link from 'next/link';

const PHASE_LABELS: Record<string, string> = {
  warmup: '1. Retrieval Warm-up',
  'new-concept': '2. New Concept',
  'graph-training': '3. Graph Training',
  interleaved: '4. Interleaved Questions',
  reflection: '5. Reflection',
};

const PHASE_DESCRIPTIONS: Record<string, string> = {
  warmup: 'Retrieval practice on recently studied concepts',
  'new-concept': 'Introduce and drill one new concept',
  'graph-training': 'Model diagrams and curve mechanics',
  interleaved: 'Mixed-topic questions to break interference',
  reflection: 'Self-rating + next session preview',
};

export default function TodayPage() {
  // In production this reads from Supabase. For now uses mock data.
  const { plan, warnings } = generateMockSessionPlan(45);
  const today = todayIso();

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-sm font-medium text-gray-500">{formatDateDisplay(today)}</p>
        <h2 className="mt-1 text-2xl font-bold text-gray-900">Today&apos;s Session</h2>
        <p className="mt-1 text-sm text-gray-500">
          Estimated {plan.estimatedMinutes} minutes · {plan.phases.length} phases
        </p>
      </div>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
          {warnings.map((w, i) => (
            <p key={i} className="text-sm text-amber-800">⚠ {w}</p>
          ))}
        </div>
      )}

      {/* Session Progress Overview */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Session Plan</CardTitle>
          <Badge variant="info">{plan.estimatedMinutes}m total</Badge>
        </CardHeader>
        <div className="space-y-4">
          {plan.phases.map((phase, idx) => (
            <div key={phase.phase} className="flex items-start gap-4">
              {/* Phase number dot */}
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                {idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">
                    {PHASE_LABELS[phase.phase] ?? phase.phase}
                  </p>
                  <span className="text-xs text-gray-400">{phase.estimatedMinutes}m</span>
                </div>
                <p className="mt-0.5 text-xs text-gray-500">
                  {PHASE_DESCRIPTIONS[phase.phase]}
                </p>
                {phase.questionIds.length > 0 && (
                  <p className="mt-1 text-xs text-gray-400">
                    {phase.questionIds.length} question{phase.questionIds.length !== 1 ? 's' : ''}
                    {phase.conceptIds.length > 0 && ` · ${phase.conceptIds.length} concept${phase.conceptIds.length !== 1 ? 's' : ''}`}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Start CTA */}
      <div className="flex gap-3">
        <Link href="/today/session" className="flex-1">
          <Button size="lg" className="w-full">
            Start Session →
          </Button>
        </Link>
        <Button variant="secondary" size="lg">
          Adjust Goal
        </Button>
      </div>

      {/* Quick stats strip */}
      <div className="mt-8 grid grid-cols-3 gap-4">
        <Card padding="sm">
          <p className="text-xs text-gray-500">Streak</p>
          <p className="mt-1 text-xl font-bold text-gray-900">3 days</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-gray-500">Concepts mastered</p>
          <p className="mt-1 text-xl font-bold text-emerald-600">2 / 13</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-gray-500">Due for review</p>
          <p className="mt-1 text-xl font-bold text-amber-600">2</p>
        </Card>
      </div>
    </div>
  );
}
