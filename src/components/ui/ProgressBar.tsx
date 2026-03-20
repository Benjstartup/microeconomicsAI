import { cn } from '@/lib/utils/cn';

interface ProgressBarProps {
  value: number;    // 0–100
  max?: number;
  className?: string;
  color?: 'blue' | 'emerald' | 'amber' | 'red';
  size?: 'sm' | 'md';
  label?: string;
}

const colorClasses = {
  blue: 'bg-blue-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-400',
  red: 'bg-red-500',
};

const sizeClasses = {
  sm: 'h-1.5',
  md: 'h-2.5',
};

export function ProgressBar({
  value,
  max = 100,
  className,
  color = 'blue',
  size = 'md',
  label,
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={className}>
      {label && (
        <div className="mb-1 flex justify-between text-xs text-gray-500">
          <span>{label}</span>
          <span>{Math.round(pct)}%</span>
        </div>
      )}
      <div className={cn('w-full rounded-full bg-gray-100', sizeClasses[size])}>
        <div
          className={cn('rounded-full transition-all duration-500', colorClasses[color], sizeClasses[size])}
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
        />
      </div>
    </div>
  );
}
