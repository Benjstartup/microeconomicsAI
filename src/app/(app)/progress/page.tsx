import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { MasteryBadge } from '@/components/mastery/MasteryBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ALL_SEED_CONCEPTS } from '@/content/concepts';
import { TOPIC_LABELS, MASTERY_LABELS } from '@/types/domain';
import type { MasteryLevel, EconTopic } from '@/types/domain';

// Mock mastery data — replace with Supabase query
const MOCK_MASTERY: Record<string, MasteryLevel> = {
  'concept-scarcity': 3,
  'concept-opportunity-cost': 2,
  'concept-absolute-advantage': 0,
  'concept-comparative-advantage': 0,
  'concept-gains-from-trade': 0,
  'concept-demand': 1,
  'concept-supply': 0,
  'concept-market-equilibrium': 0,
  'concept-elasticity-price-demand': 0,
  'concept-elasticity-price-supply': 0,
  'concept-consumer-surplus': 0,
  'concept-producer-surplus': 0,
  'concept-total-surplus': 0,
};

function computeTopicProgress(topic: EconTopic): { done: number; total: number; pct: number } {
  const topicConcepts = ALL_SEED_CONCEPTS.filter((c) => c.topic === topic);
  const mastered = topicConcepts.filter((c) => (MOCK_MASTERY[c.id] ?? 0) >= 3).length;
  return { done: mastered, total: topicConcepts.length, pct: topicConcepts.length > 0 ? (mastered / topicConcepts.length) * 100 : 0 };
}

const LEVEL_COLORS: Record<MasteryLevel, string> = {
  0: 'bg-gray-100',
  1: 'bg-amber-200',
  2: 'bg-blue-200',
  3: 'bg-emerald-300',
  4: 'bg-emerald-500',
};

export default function ProgressPage() {
  const overallMastered = ALL_SEED_CONCEPTS.filter((c) => (MOCK_MASTERY[c.id] ?? 0) >= 3).length;
  const overallTotal = ALL_SEED_CONCEPTS.length;
  const overallPct = Math.round((overallMastered / overallTotal) * 100);

  const topicGroups = [...new Set(ALL_SEED_CONCEPTS.map((c) => c.topic))];

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Progress</h2>
        <p className="mt-1 text-sm text-gray-500">
          Your mastery map across all ECON10004 concepts.
        </p>
      </div>

      {/* Overall progress */}
      <Card className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-gray-500">Overall Mastery</p>
            <p className="text-3xl font-bold text-gray-900">{overallPct}%</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Proficient or above</p>
            <p className="text-xl font-semibold text-emerald-600">{overallMastered} / {overallTotal}</p>
          </div>
        </div>
        <ProgressBar value={overallPct} color="emerald" />
      </Card>

      {/* Mastery legend */}
      <div className="mb-6 flex flex-wrap gap-3">
        {([0, 1, 2, 3, 4] as MasteryLevel[]).map((level) => (
          <div key={level} className="flex items-center gap-1.5">
            <div className={`h-3 w-3 rounded ${LEVEL_COLORS[level]}`} />
            <span className="text-xs text-gray-500">{MASTERY_LABELS[level]}</span>
          </div>
        ))}
      </div>

      {/* Concept grid (mastery heatmap) */}
      <Card>
        <CardHeader>
          <CardTitle>Concept Mastery Map</CardTitle>
        </CardHeader>
        <div className="space-y-6">
          {topicGroups.map((topic) => {
            const topicConcepts = ALL_SEED_CONCEPTS.filter((c) => c.topic === topic);
            const { done, total, pct } = computeTopicProgress(topic);

            return (
              <div key={topic}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-gray-700">{TOPIC_LABELS[topic]}</p>
                  <p className="text-xs text-gray-400">{done}/{total} proficient</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {topicConcepts.map((concept) => {
                    const level = MOCK_MASTERY[concept.id] ?? 0;
                    return (
                      <a
                        key={concept.id}
                        href={`/review/${concept.id}`}
                        title={`${concept.name} — ${MASTERY_LABELS[level]}`}
                        className={`relative flex h-10 w-10 items-center justify-center rounded-lg text-xs font-bold transition-all hover:ring-2 hover:ring-blue-400 hover:ring-offset-1 ${LEVEL_COLORS[level]}`}
                      >
                        {level}
                      </a>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Per-concept detail list */}
      <div className="mt-8">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
          All Concepts
        </h3>
        <div className="space-y-2">
          {ALL_SEED_CONCEPTS.map((concept) => {
            const level = MOCK_MASTERY[concept.id] ?? 0;
            return (
              <div
                key={concept.id}
                className="flex items-center gap-3 rounded-lg border border-gray-100 bg-white px-4 py-2.5"
              >
                <div className={`h-2.5 w-2.5 rounded-full ${LEVEL_COLORS[level]}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{concept.name}</p>
                  <p className="text-xs text-gray-400">Week {concept.week}</p>
                </div>
                <MasteryBadge level={level} size="sm" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
