import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

// Placeholder — case studies will be seeded in the next phase
const MOCK_CASES = [
  {
    id: 'case-001',
    title: 'The Sydney Housing Market',
    context: 'Sydney\'s housing market has seen significant price increases over the past decade. Using supply and demand analysis...',
    conceptIds: ['concept-demand', 'concept-supply', 'concept-market-equilibrium'],
    difficulty: 3 as const,
    estimatedMinutes: 15,
    topics: ['Supply & Demand', 'Equilibrium'],
  },
  {
    id: 'case-002',
    title: 'Coffee vs Tea: Opportunity Cost in Café Decisions',
    context: 'A student chooses between studying economics or law. Using opportunity cost...',
    conceptIds: ['concept-opportunity-cost'],
    difficulty: 2 as const,
    estimatedMinutes: 10,
    topics: ['Opportunity Cost'],
  },
  {
    id: 'case-003',
    title: 'Australian–Chinese Trade Specialisation',
    context: 'Australia exports iron ore and imports manufactured goods from China. Explain using comparative advantage...',
    conceptIds: ['concept-comparative-advantage', 'concept-gains-from-trade'],
    difficulty: 3 as const,
    estimatedMinutes: 12,
    topics: ['Comparative Advantage', 'Trade'],
  },
];

export default function CasesPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Case Studies</h2>
        <p className="mt-1 text-sm text-gray-500">
          Apply economic concepts to real-world scenarios using exam-style structured questions.
        </p>
      </div>

      <div className="space-y-4">
        {MOCK_CASES.map((cs) => (
          <Card key={cs.id} className="hover:border-blue-300 transition-colors cursor-pointer">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="mb-2 flex flex-wrap gap-1">
                  {cs.topics.map((t) => (
                    <Badge key={t} variant="info">{t}</Badge>
                  ))}
                  <Badge variant="outline">
                    {'★'.repeat(cs.difficulty)}{'☆'.repeat(5 - cs.difficulty)}
                  </Badge>
                </div>
                <h3 className="font-semibold text-gray-900">{cs.title}</h3>
                <p className="mt-1 text-sm text-gray-500 line-clamp-2">{cs.context}</p>
                <p className="mt-2 text-xs text-gray-400">{cs.estimatedMinutes} min · {cs.conceptIds.length} concepts</p>
              </div>
              <a
                href={`/cases/${cs.id}`}
                className="shrink-0 inline-flex h-9 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700"
              >
                Start →
              </a>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-8 rounded-lg border border-dashed border-gray-300 p-8 text-center">
        <p className="text-sm text-gray-400">
          More case studies unlock as you cover later weeks.
        </p>
      </div>
    </div>
  );
}
