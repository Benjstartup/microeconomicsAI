import { ALL_GRAPH_TEMPLATES } from '@/content/graph-templates';
import { ALL_SEED_CONCEPTS } from '@/content/concepts';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ templateId: string }>;
}

export default async function GraphLabTemplatePage({ params }: Props) {
  const { templateId } = await params;
  const template = ALL_GRAPH_TEMPLATES.find((t) => t.id === templateId);
  if (!template) notFound();

  const conceptMap = new Map(ALL_SEED_CONCEPTS.map((c) => [c.id, c]));
  const relatedConcepts = template.conceptIds.map((id) => conceptMap.get(id)).filter(Boolean);

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <div className="mb-6">
        <a href="/graph-lab" className="text-sm text-blue-600 hover:underline">
          ← Graph Lab
        </a>
        <h2 className="mt-2 text-2xl font-bold text-gray-900">{template.name}</h2>
        <p className="mt-1 text-sm text-gray-500">{template.description}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Graph canvas placeholder */}
        <div className="lg:col-span-2">
          <Card padding="none">
            <div className="flex h-80 items-center justify-center rounded-xl bg-gray-50">
              <div className="text-center">
                <p className="text-4xl mb-2">📈</p>
                <p className="text-sm font-medium text-gray-600">{template.name}</p>
                <p className="mt-1 text-xs text-gray-400">
                  Interactive graph canvas — coming in Phase 2
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <Card>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Parameters</h3>
            <div className="space-y-4">
              {template.parameters.map((param) => (
                <div key={param.id}>
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <label>{param.label}</label>
                    <span>{param.defaultValue}{param.unit ?? ''}</span>
                  </div>
                  <input
                    type="range"
                    min={param.min}
                    max={param.max}
                    step={param.step}
                    defaultValue={param.defaultValue}
                    className="w-full accent-blue-600"
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Curves</h3>
            <div className="space-y-2">
              {template.defaultCurves.map((curve) => (
                <div key={curve.id} className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: curve.color }}
                  />
                  <div>
                    <p className="text-xs font-medium text-gray-700">{curve.label}</p>
                    <p className="text-xs text-gray-400 font-mono">{curve.equationLabel}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Related Concepts</h3>
            <div className="space-y-1">
              {relatedConcepts.map((c) => c && (
                <a
                  key={c.id}
                  href={`/review/${c.id}`}
                  className="block text-xs text-blue-600 hover:underline"
                >
                  {c.name} →
                </a>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
