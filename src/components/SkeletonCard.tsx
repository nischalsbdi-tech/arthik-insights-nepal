import React from 'react';

interface SkeletonCardProps {
  heightClass?: string;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({ heightClass = 'h-48' }) => (
  <div
    aria-busy="true"
    aria-label="Loading data"
    className={`rounded-xl border border-neutral-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 ${heightClass}`}
  >
    <div className="h-3 w-1/3 rounded bg-neutral-200 dark:bg-slate-800 animate-pulse" />
    <div className="h-6 w-1/2 rounded bg-neutral-200 dark:bg-slate-800 animate-pulse" />
    <div className="h-24 w-full rounded bg-neutral-100 dark:bg-slate-800/70 animate-pulse" />
  </div>
);

export const SkeletonStatsRow: React.FC = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-busy="true">
    {[0, 1, 2, 3].map((idx) => (
      <div
        key={idx}
        className="rounded-xl border border-neutral-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
      >
        <div className="h-3 w-2/3 rounded bg-neutral-200 dark:bg-slate-800 animate-pulse" />
        <div className="h-8 w-1/2 rounded bg-neutral-200 dark:bg-slate-800 animate-pulse" />
        <div className="h-3 w-3/4 rounded bg-neutral-100 dark:bg-slate-800/70 animate-pulse" />
      </div>
    ))}
  </div>
);
