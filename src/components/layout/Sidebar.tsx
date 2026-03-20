'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

const NAV_ITEMS = [
  {
    href: '/today',
    label: 'Today',
    icon: CalendarIcon,
    description: 'Daily session',
  },
  {
    href: '/review',
    label: 'Review',
    icon: RotateIcon,
    description: 'Spaced repetition',
  },
  {
    href: '/graph-lab',
    label: 'Graph Lab',
    icon: ChartIcon,
    description: 'Model sandbox',
  },
  {
    href: '/cases',
    label: 'Cases',
    icon: BookIcon,
    description: 'Applied scenarios',
  },
  {
    href: '/exam',
    label: 'Exam Mode',
    icon: ClockIcon,
    description: 'Timed practice',
  },
  {
    href: '/progress',
    label: 'Progress',
    icon: TrendingIcon,
    description: 'Mastery map',
  },
] as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-56 flex-col border-r border-gray-200 bg-white px-3 py-6">
      {/* App brand */}
      <div className="mb-8 px-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
          ECON10004
        </p>
        <h1 className="mt-0.5 text-lg font-bold text-gray-900 leading-tight">
          Microeconomics<br />Mastery
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon, description }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                active
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              )}
            >
              <Icon
                className={cn('h-4 w-4 shrink-0', active ? 'text-blue-600' : 'text-gray-400')}
              />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Week indicator */}
      <div className="mt-auto px-2 pt-4">
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="text-xs font-medium text-gray-500">Current Week</p>
          <p className="mt-0.5 text-sm font-semibold text-gray-900">Week 2 of 12</p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-gray-200">
            <div className="h-1.5 rounded-full bg-blue-500" style={{ width: '16.7%' }} />
          </div>
        </div>
      </div>
    </aside>
  );
}

// ---- Inline SVG Icons (no external dep) ----

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function RotateIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M1 4v6h6M23 20v-6h-6" />
      <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15" />
    </svg>
  );
}

function ChartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

function BookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function TrendingIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}
