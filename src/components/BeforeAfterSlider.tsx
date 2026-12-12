import React, { useState } from 'react';
import { BeforeAfterComparison, Language } from '../data/economyData';

interface BeforeAfterSliderProps {
  comparison: BeforeAfterComparison;
  lang: Language;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({ comparison, lang }) => {
  const [sliderPct, setSliderPct] = useState(50);

  const maxVal = Math.max(Math.abs(comparison.beforeValue), Math.abs(comparison.afterValue), 1);
  const beforeBarPct = Math.round((Math.abs(comparison.beforeValue) / maxVal) * 100);
  const afterBarPct = Math.round((Math.abs(comparison.afterValue) / maxVal) * 100);

  return (
    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-800/40 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium text-stone-500 dark:text-slate-400">
            {lang === 'en' ? 'Before / After Comparison Slider' : 'पूर्व / पश्चात् तुलना स्लाइडर'}
          </p>
          <h4 className="text-sm font-semibold text-stone-900 dark:text-slate-100 mt-0.5">
            {comparison.metricLabel[lang]}
          </h4>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSliderPct(15)}
            className="px-2 py-1 text-[11px] font-medium rounded border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-300 cursor-pointer"
          >
            {lang === 'en' ? 'After' : 'पश्चात्'}
          </button>
          <button
            type="button"
            onClick={() => setSliderPct(85)}
            className="px-2 py-1 text-[11px] font-medium rounded border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-300 cursor-pointer"
          >
            {lang === 'en' ? 'Before' : 'पूर्व'}
          </button>
        </div>
      </div>

      {/* Interactive Split Reveal Stage */}
      <div className="relative h-28 rounded-lg overflow-hidden border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 select-none">
        {/* After Layer (Background) */}
        <div className="absolute inset-0 p-4 flex flex-col justify-between bg-red-50/70 dark:bg-red-950/25">
          <div className="flex justify-end">
            <span className="text-[11px] font-medium text-red-800 dark:text-red-300">
              {comparison.afterLabel[lang]}
            </span>
          </div>
          <div className="flex items-end justify-end gap-3">
            <div className="w-28 h-2.5 rounded-full bg-red-200 dark:bg-red-900/50 overflow-hidden">
              <div
                className="h-full bg-red-700 dark:bg-red-400"
                style={{ width: `${afterBarPct}%` }}
              />
            </div>
            <span className="text-xl font-semibold font-mono-tabular text-red-800 dark:text-red-300">
              {comparison.afterValue}
              {comparison.unit}
            </span>
          </div>
        </div>

        {/* Before Layer (Clipped by sliderPct) */}
        <div
          className="absolute inset-0 p-4 flex flex-col justify-between bg-blue-50/90 dark:bg-slate-800"
          style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
        >
          <div>
            <span className="text-[11px] font-medium text-blue-900 dark:text-sky-300">
              {comparison.beforeLabel[lang]}
            </span>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-xl font-semibold font-mono-tabular text-blue-900 dark:text-sky-300">
              {comparison.beforeValue}
              {comparison.unit}
            </span>
            <div className="w-28 h-2.5 rounded-full bg-blue-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-blue-700 dark:bg-sky-400"
                style={{ width: `${beforeBarPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Vertical Divider Line */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-0.5 bg-stone-900 dark:bg-white pointer-events-none"
          style={{ left: `${sliderPct}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-stone-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center text-[10px] font-bold shadow">
            ↔
          </div>
        </div>
      </div>

      <input
        type="range"
        min={5}
        max={95}
        value={sliderPct}
        onChange={(e) => setSliderPct(Number(e.target.value))}
        aria-label={lang === 'en' ? 'Slide to compare before and after' : 'पूर्व र पश्चात् तुलना स्लाइडर'}
        className="w-full accent-blue-700 dark:accent-sky-400 cursor-pointer"
      />

      <p className="text-xs text-stone-500 dark:text-slate-400 leading-relaxed">
        {comparison.note[lang]}
      </p>
    </div>
  );
};
