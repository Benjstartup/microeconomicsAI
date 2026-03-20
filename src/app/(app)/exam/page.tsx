import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { TOPIC_LABELS } from '@/types/domain';
import type { EconTopic } from '@/types/domain';

const AVAILABLE_TOPICS: EconTopic[] = [
  'principles',
  'trade',
  'supply-demand',
  'elasticity',
  'surplus',
];

export default function ExamPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Exam Mode</h2>
        <p className="mt-1 text-sm text-gray-500">
          Timed practice runs under exam conditions. All questions are exam-style.
        </p>
      </div>

      {/* Quick start options */}
      <div className="mb-6 grid grid-cols-2 gap-4">
        {[
          { label: '15 min Sprint', questions: 10, time: 15, desc: 'High pressure warmup' },
          { label: '30 min Block', questions: 20, time: 30, desc: 'Standard practice block' },
          { label: '60 min Half-exam', questions: 40, time: 60, desc: 'Simulate exam conditions' },
          { label: 'Custom', questions: null, time: null, desc: 'Choose your own settings' },
        ].map((preset) => (
          <Card
            key={preset.label}
            className="cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
          >
            <p className="font-semibold text-gray-900">{preset.label}</p>
            {preset.questions && (
              <p className="mt-0.5 text-xs text-gray-500">
                {preset.questions} questions · {preset.time} minutes
              </p>
            )}
            <p className="mt-1 text-xs text-gray-400">{preset.desc}</p>
          </Card>
        ))}
      </div>

      {/* Topic selector */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Topics to Include</CardTitle>
        </CardHeader>
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_TOPICS.map((topic) => (
            <label
              key={topic}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 px-3 py-1.5 text-sm hover:border-blue-400"
            >
              <input type="checkbox" defaultChecked className="accent-blue-600" />
              {TOPIC_LABELS[topic]}
            </label>
          ))}
        </div>
      </Card>

      {/* Start button */}
      <Button size="lg" className="w-full">
        Generate Exam →
      </Button>

      {/* Recent exam runs */}
      <div className="mt-10">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Recent Runs
        </h3>
        <div className="rounded-lg border border-dashed border-gray-200 p-8 text-center">
          <p className="text-sm text-gray-400">No exam runs yet. Start your first timed practice.</p>
        </div>
      </div>
    </div>
  );
}
