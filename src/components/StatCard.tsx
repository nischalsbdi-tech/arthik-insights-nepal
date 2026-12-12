import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface StatCardProps {
  label: string;
  valueText: string;
  numericTarget?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  subtext?: string;
  sourceName?: string;
  delay?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  valueText,
  numericTarget,
  prefix = '',
  suffix = '',
  decimals = 1,
  subtext,
  sourceName,
  delay = 0,
}) => {
  const [displayValue, setDisplayValue] = useState<string>(valueText);

  useEffect(() => {
    if (numericTarget === undefined || Number.isNaN(numericTarget)) {
      setDisplayValue(valueText);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayValue(valueText);
      return;
    }

    let frameId = 0;
    const duration = 650;
    const startTime = performance.now();
    const isInteger = Number.isInteger(numericTarget);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = numericTarget * eased;

      if (progress >= 1) {
        setDisplayValue(valueText);
      } else {
        const formatted = isInteger
          ? Math.round(current).toLocaleString()
          : current.toFixed(decimals);
        setDisplayValue(`${prefix}${formatted}${suffix}`);
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [numericTarget, valueText, prefix, suffix, decimals]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-2"
    >
      <div className="text-xs font-medium text-stone-500 dark:text-slate-400">
        {label}
      </div>
      <div className="text-2xl sm:text-3xl font-semibold tracking-tight font-mono-tabular text-stone-900 dark:text-slate-50">
        {displayValue}
      </div>
      {(subtext || sourceName) && (
        <div className="text-xs text-stone-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5 pt-1 border-t border-stone-100 dark:border-slate-800/80">
          {subtext && <span>{subtext}</span>}
          {subtext && sourceName && <span aria-hidden="true">·</span>}
          {sourceName && <span>{sourceName}</span>}
        </div>
      )}
    </motion.div>
  );
};
