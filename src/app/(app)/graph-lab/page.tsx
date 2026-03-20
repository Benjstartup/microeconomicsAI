import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ALL_GRAPH_TEMPLATES } from '@/content/graph-templates';
import { ALL_SEED_CONCEPTS } from '@/content/concepts';
import Link from 'next/link';

export default function GraphLabPage() {
  const conceptMap = new Map(ALL_SEED_CONCEPTS.map((c) => [c.id, c]));

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Graph Lab</h2>
        <p className="mt-1 text-sm text-gray-500">
          Interact with economic models. Shift curves, compute equilibria, shade surplus areas.
        </p>
      </div>

      <div className="space-y-4">
        {ALL_GRAPH_TEMPLATES.map((template) => {
          const relatedConcepts = template.conceptIds
            .map((id) => conceptMap.get(id))
            .filter(Boolean);

          return (
            <Card key={template.id} className="hover:border-blue-300 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <Badge variant="info">{template.type}</Badge>
                    {template.interactiveFeatures.slice(0, 2).map((f) => (
                      <Badge key={f} variant="outline">{f}</Badge>
                    ))}
                  </div>
                  <h3 className="font-semibold text-gray-900">{template.name}</h3>
                  <p className="mt-1 text-sm text-gray-500">{template.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {relatedConcepts.map((c) => c && (
                      <span
                        key={c.id}
                        className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
                      >
                        {c.name}
                      </span>
                    ))}
                  </div>
                </div>
                <Link
                  href={`/graph-lab/${template.id}`}
                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Open →
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mt-8 rounded-lg border border-dashed border-gray-300 p-8 text-center">
        <p className="text-sm text-gray-400">
          More graph templates unlock as you progress through the curriculum.
        </p>
      </div>
    </div>
  );
}
