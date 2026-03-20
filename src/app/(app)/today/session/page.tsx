'use client';

import { useState } from 'react';
import { generateMockSessionPlan } from '@/lib/mock/session-mock';
import { ALL_SEED_CONCEPTS } from '@/content/concepts';
import { ALL_SEED_QUESTIONS } from '@/content/questions';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { PhaseBlock } from '@/types/session';
import type { Question, Concept } from '@/types/domain';

// ---- State machine for active session ----
type PhaseStatus = 'pending' | 'active' | 'completed';

interface PhaseState {
  block: PhaseBlock;
  status: PhaseStatus;
  answeredCount: number;
}

export default function SessionPage() {
  const { plan } = generateMockSessionPlan(45);
  const [phaseStates, setPhaseStates] = useState<PhaseState[]>(
    plan.phases.map((block) => ({ block, status: 'pending', answeredCount: 0 }))
  );
  const [currentPhaseIdx, setCurrentPhaseIdx] = useState(0);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);

  const conceptMap = new Map(ALL_SEED_CONCEPTS.map((c) => [c.id, c]));
  const questionMap = new Map(ALL_SEED_QUESTIONS.map((q) => [q.id, q]));

  const currentPhase = phaseStates[currentPhaseIdx];
  const currentQuestionIds = currentPhase?.block.questionIds ?? [];
  const currentQuestion = currentQuestionIds[currentQuestionIdx]
    ? questionMap.get(currentQuestionIds[currentQuestionIdx])
    : null;

  const totalQuestions = phaseStates.reduce((sum, p) => sum + p.block.questionIds.length, 0);
  const completedQuestions = phaseStates.reduce(
    (sum, p, i) =>
      i < currentPhaseIdx
        ? sum + p.block.questionIds.length
        : i === currentPhaseIdx
        ? sum + currentQuestionIdx
        : sum,
    0
  );
  const progressPct = totalQuestions > 0 ? (completedQuestions / totalQuestions) * 100 : 0;

  function handleAnswer(optionId: string) {
    if (showExplanation) return;
    setSelectedOption(optionId);
    setShowExplanation(true);
  }

  function handleNextQuestion() {
    setSelectedOption(null);
    setShowExplanation(false);

    if (currentQuestionIdx + 1 < currentQuestionIds.length) {
      setCurrentQuestionIdx((i) => i + 1);
    } else {
      // Phase complete
      setPhaseStates((prev) =>
        prev.map((p, i) =>
          i === currentPhaseIdx ? { ...p, status: 'completed' } : p
        )
      );
      if (currentPhaseIdx + 1 < phaseStates.length) {
        setCurrentPhaseIdx((i) => i + 1);
        setCurrentQuestionIdx(0);
      } else {
        setSessionComplete(true);
      }
    }
  }

  function skipPhase() {
    setSelectedOption(null);
    setShowExplanation(false);
    if (currentPhaseIdx + 1 < phaseStates.length) {
      setPhaseStates((prev) =>
        prev.map((p, i) => (i === currentPhaseIdx ? { ...p, status: 'completed' } : p))
      );
      setCurrentPhaseIdx((i) => i + 1);
      setCurrentQuestionIdx(0);
    } else {
      setSessionComplete(true);
    }
  }

  if (sessionComplete) {
    return <SessionComplete plan={plan} phaseStates={phaseStates} />;
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm text-gray-500">
          <span className="font-medium text-gray-900">
            {PHASE_LABELS[currentPhase.block.phase]}
          </span>
          <span>Phase {currentPhaseIdx + 1} of {phaseStates.length}</span>
        </div>
        <ProgressBar value={progressPct} color="blue" />
      </div>

      {/* Phase header */}
      <Card className="mb-4 bg-blue-50 border-blue-100">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          {PHASE_LABELS[currentPhase.block.phase]}
        </p>
        <p className="mt-1 text-sm text-blue-800">
          {PHASE_DESCRIPTIONS[currentPhase.block.phase]}
        </p>
      </Card>

      {/* Question or no-question phase */}
      {currentQuestion ? (
        <QuestionView
          question={currentQuestion}
          selectedOption={selectedOption}
          showExplanation={showExplanation}
          onAnswer={handleAnswer}
          onNext={handleNextQuestion}
          questionNumber={currentQuestionIdx + 1}
          totalInPhase={currentQuestionIds.length}
        />
      ) : (
        <Card>
          <p className="text-sm text-gray-600">
            This phase has no practice questions.
          </p>
          <Button className="mt-4" onClick={skipPhase}>
            Continue to next phase →
          </Button>
        </Card>
      )}

      {/* Skip phase */}
      {currentQuestion && (
        <button
          onClick={skipPhase}
          className="mt-4 text-sm text-gray-400 hover:text-gray-600 underline"
        >
          Skip this phase
        </button>
      )}
    </div>
  );
}

// ---- Sub-components ----

function QuestionView({
  question,
  selectedOption,
  showExplanation,
  onAnswer,
  onNext,
  questionNumber,
  totalInPhase,
}: {
  question: Question;
  selectedOption: string | null;
  showExplanation: boolean;
  onAnswer: (id: string) => void;
  onNext: () => void;
  questionNumber: number;
  totalInPhase: number;
}) {
  const payload = question.payload as { options?: Array<{ id: string; text: string }>; correctOptionId?: string };
  const isCorrect = selectedOption === payload.correctOptionId;

  return (
    <div className="space-y-4">
      {/* Question meta */}
      <div className="flex items-center gap-2">
        <Badge variant="outline">
          Q{questionNumber}/{totalInPhase}
        </Badge>
        <Badge variant={question.examStyle ? 'info' : 'default'}>
          {question.examStyle ? 'Exam style' : 'Practice'}
        </Badge>
        <Badge variant="outline">
          {'★'.repeat(question.difficulty)}{'☆'.repeat(5 - question.difficulty)}
        </Badge>
      </div>

      {/* Stem */}
      <Card>
        <p className="text-sm font-medium text-gray-900 leading-relaxed">{question.stem}</p>
      </Card>

      {/* MCQ options */}
      {question.type === 'mcq' && payload.options && (
        <div className="space-y-2">
          {payload.options.map((opt) => {
            const isSelected = selectedOption === opt.id;
            const isAnswer = payload.correctOptionId === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => onAnswer(opt.id)}
                disabled={showExplanation}
                className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                  showExplanation
                    ? isAnswer
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : isSelected && !isAnswer
                      ? 'border-red-400 bg-red-50 text-red-800'
                      : 'border-gray-200 bg-white text-gray-500'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-blue-400 hover:bg-blue-50'
                }`}
              >
                <span className="font-medium mr-2">{opt.id.toUpperCase()}.</span>
                {opt.text}
              </button>
            );
          })}
        </div>
      )}

      {/* Short answer / numerical placeholder */}
      {(question.type === 'short-answer' || question.type === 'numerical') && !showExplanation && (
        <div className="space-y-2">
          <textarea
            className="w-full rounded-lg border border-gray-200 p-3 text-sm focus:border-blue-500 focus:outline-none"
            rows={4}
            placeholder="Type your answer here..."
          />
          <Button onClick={() => onAnswer('user-answer')}>Submit Answer</Button>
        </div>
      )}

      {/* Explanation */}
      {showExplanation && (
        <Card className={`border-2 ${isCorrect ? 'border-emerald-300 bg-emerald-50' : 'border-red-300 bg-red-50'}`}>
          <p className={`mb-2 font-semibold text-sm ${isCorrect ? 'text-emerald-700' : 'text-red-700'}`}>
            {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
          </p>
          <p className="text-sm text-gray-700">{question.explanation}</p>
          {question.commonErrors.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Common errors to avoid:</p>
              <ul className="mt-1 space-y-1">
                {question.commonErrors.map((e, i) => (
                  <li key={i} className="text-xs text-gray-600">• {e}</li>
                ))}
              </ul>
            </div>
          )}
          <Button className="mt-4" onClick={onNext}>
            Next →
          </Button>
        </Card>
      )}
    </div>
  );
}

function SessionComplete({ plan, phaseStates }: { plan: ReturnType<typeof generateMockSessionPlan>['plan']; phaseStates: PhaseState[] }) {
  return (
    <div className="mx-auto max-w-xl px-6 py-16 text-center">
      <div className="mb-4 text-5xl">🎯</div>
      <h2 className="text-2xl font-bold text-gray-900">Session Complete!</h2>
      <p className="mt-2 text-gray-500">
        You completed {plan.phases.length} phases in approximately {plan.estimatedMinutes} minutes.
      </p>
      <div className="mt-8 space-y-2 text-left">
        {phaseStates.map((p) => (
          <div key={p.block.phase} className="flex items-center gap-3 rounded-lg border border-gray-100 bg-white p-3">
            <span className="text-emerald-500">✓</span>
            <span className="text-sm text-gray-700">{PHASE_LABELS[p.block.phase]}</span>
            {p.block.questionIds.length > 0 && (
              <span className="ml-auto text-xs text-gray-400">
                {p.block.questionIds.length}q
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="mt-8 flex gap-3 justify-center">
        <a href="/today" className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700">
          Back to Today
        </a>
        <a href="/progress" className="inline-flex h-10 items-center justify-center rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50">
          View Progress
        </a>
      </div>
    </div>
  );
}

const PHASE_LABELS: Record<string, string> = {
  warmup: 'Retrieval Warm-up',
  'new-concept': 'New Concept',
  'graph-training': 'Graph Training',
  interleaved: 'Interleaved Questions',
  reflection: 'Reflection',
};

const PHASE_DESCRIPTIONS: Record<string, string> = {
  warmup: 'Recall what you already know before new information is introduced',
  'new-concept': 'Learn a new concept with a graduated question sequence',
  'graph-training': 'Practice identifying and manipulating economic diagrams',
  interleaved: 'Answer mixed-topic questions to strengthen discrimination between concepts',
  reflection: 'Rate your understanding and preview what comes next',
};
