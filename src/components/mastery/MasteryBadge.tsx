import { cn } from '@/lib/utils/cn';
import type { MasteryLevel } from '@/types/domain';
import { MASTERY_LABELS } from '@/types/domain';

interface MasteryBadgeProps {
  level: MasteryLevel;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const levelConfig: Record<MasteryLevel, { bg: string; text: string; border: string; dot: string }> = {
  0: { bg: 'bg-gray-100', text: 'text-gray-500', border: 'border-gray-200', dot: 'bg-gray-300' },
  1: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-400' },
  2: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-400' },
  3: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-400' },
  4: { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-300', dot: 'bg-emerald-600' },
};

const sizeConfig = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-2.5 py-1 text-sm gap-1.5',
  lg: 'px-3 py-1.5 text-base gap-2',
};

const dotSizeConfig = {
  sm: 'h-1.5 w-1.5',
  md: 'h-2 w-2',
  lg: 'h-2.5 w-2.5',
};

export function MasteryBadge({ level, showLabel = true, size = 'md', className }: MasteryBadgeProps) {
  const config = levelConfig[level];

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-medium',
        config.bg,
        config.text,
        config.border,
        sizeConfig[size],
        className
      )}
    >
      <span className={cn('rounded-full', config.dot, dotSizeConfig[size])} />
      {showLabel && MASTERY_LABELS[level]}
    </span>
  );
}
