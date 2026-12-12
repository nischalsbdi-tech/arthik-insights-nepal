import React, { useState } from 'react';
import {
  ECONOMY_EVENTS,
  YEARLY_INDICATORS,
  INDICATOR_META,
  CATEGORY_LABELS,
  IndicatorKey,
  Language,
} from '../data/economyData';
import { ExternalLink } from 'lucide-react';

interface CompareViewProps {
  lang: Language;
}

export const CompareView: React.FC<CompareViewProps> = ({ lang }) => {
  const [mode, setMode] = useState<'events' | 'years'>('events');
  const [eventAId, setEventAId] = useState<string>('earthquake-blockade');
  const [eventBId, setEventBId] = useState<string>('covid-tourism-remittance');
  const [yearA, setYearA] = useState<number>(2015);
  const [yearB, setYearB] = useState<number>(2022);

  const eventA = ECONOMY_EVENTS.find((e) => e.id === eventAId) ?? ECONOMY_EVENTS[1];
  const eventB = ECONOMY_EVENTS.find((e) => e.id === eventBId) ?? ECONOMY_EVENTS[4];

  const rowA = YEARLY_INDICATORS.find((y) => y.year === yearA) ?? YEARLY_INDICATORS[5];
  const rowB = YEARLY_INDICATORS.find((y) => y.year === yearB) ?? YEARLY_INDICATORS[12];

  const indicatorKeys = Object.keys(INDICATOR_META) as IndicatorKey[];

  return (
    <section aria-labelledby="compare-heading" className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-stone-500 dark:text-slate-400">
            {lang === 'en' ? 'Side-by-Side Analysis' : 'आमने-सामने तुलनात्मक अध्ययन'}
          </p>
          <h2 id="compare-heading" className="text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-slate-50 mt-1">
            {lang === 'en' ? 'Compare Events or Years' : 'घटना वा वर्षहरू तुलना गर्नुहोस्'}
          </h2>
        </div>

        <div className="flex items-center p-1 bg-stone-100 dark:bg-slate-800 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setMode('events')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'events'
                ? 'bg-white dark:bg-slate-900 text-stone-900 dark:text-slate-50 shadow-sm'
                : 'text-stone-600 dark:text-slate-400'
            }`}
          >
            {lang === 'en' ? 'Compare Two Events' : 'दुई घटना तुलना'}
          </button>
          <button
            type="button"
            onClick={() => setMode('years')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'years'
                ? 'bg-white dark:bg-slate-900 text-stone-900 dark:text-slate-50 shadow-sm'
                : 'text-stone-600 dark:text-slate-400'
            }`}
          >
            {lang === 'en' ? 'Compare Two Years' : 'दुई वर्ष तुलना'}
          </button>
        </div>
      </div>

      {mode === 'events' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { selected: eventA, onChange: setEventAId, label: lang === 'en' ? 'Event A' : 'घटना क' },
            { selected: eventB, onChange: setEventBId, label: lang === 'en' ? 'Event B' : 'घटना ख' },
          ].map((slot, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
            >
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-stone-500 dark:text-slate-400">
                  {slot.label}
                </label>
                <select
                  value={slot.selected.id}
                  onChange={(e) => slot.onChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-medium rounded-lg bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 text-stone-900 dark:text-slate-100"
                >
                  {ECONOMY_EVENTS.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.yearRangeLabel} ({ev.bsYear}) — {ev.title[lang]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 border-t border-stone-100 dark:border-slate-800 space-y-3">
                <div className="text-xs text-stone-500 dark:text-slate-400">
                  {slot.selected.yearRangeLabel} ({slot.selected.bsYear}) ·{' '}
                  {CATEGORY_LABELS[slot.selected.category][lang]}
                </div>
                <h3 className="text-xl font-semibold text-stone-900 dark:text-slate-50">
                  {slot.selected.title[lang]}
                </h3>
                <div className="p-4 rounded-lg bg-stone-50 dark:bg-slate-800/60 border border-stone-200/70 dark:border-slate-700">
                  <div className="text-xs text-stone-500 dark:text-slate-400">
                    {slot.selected.statHighlight.label[lang]}
                  </div>
                  <div className="text-2xl font-semibold font-mono-tabular text-blue-700 dark:text-sky-400 mt-0.5">
                    {slot.selected.statHighlight.value}
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-stone-600 dark:text-slate-300">
                  {slot.selected.summary[lang]}
                </p>

                <ul className="space-y-2 pt-2">
                  {slot.selected.facts.map((fact, fIdx) => (
                    <li key={fIdx} className="text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                      • {fact.text[lang]} ({fact.sourceName})
                    </li>
                  ))}
                </ul>

                <a
                  href={slot.selected.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-sky-400 hover:underline pt-2"
                >
                  <span>
                    {lang === 'en' ? 'Primary reference:' : 'प्रमुख स्रोत:'} {slot.selected.sourceName}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="compare-year-a" className="block text-xs font-medium text-stone-500 dark:text-slate-400 mb-1">
                {lang === 'en' ? 'Select Year A' : 'वर्ष क छान्नुहोस्'}
              </label>
              <select
                id="compare-year-a"
                value={yearA}
                onChange={(e) => setYearA(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 text-stone-900 dark:text-slate-100"
              >
                {YEARLY_INDICATORS.map((pt) => (
                  <option key={pt.year} value={pt.year}>
                    {pt.year} (BS {pt.bsFiscalYear})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="compare-year-b" className="block text-xs font-medium text-stone-500 dark:text-slate-400 mb-1">
                {lang === 'en' ? 'Select Year B' : 'वर्ष ख छान्नुहोस्'}
              </label>
              <select
                id="compare-year-b"
                value={yearB}
                onChange={(e) => setYearB(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 text-stone-900 dark:text-slate-100"
              >
                {YEARLY_INDICATORS.map((pt) => (
                  <option key={pt.year} value={pt.year}>
                    {pt.year} (BS {pt.bsFiscalYear})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-stone-200 dark:border-slate-800 text-xs text-stone-500 dark:text-slate-400">
                  <th className="py-3 pr-4 font-medium">
                    {lang === 'en' ? 'Sample Indicator' : 'नमूना सूचक'}
                  </th>
                  <th className="py-3 px-4 font-medium font-mono-tabular">
                    {rowA.year} (BS {rowA.bsFiscalYear})
                  </th>
                  <th className="py-3 px-4 font-medium font-mono-tabular">
                    {rowB.year} (BS {rowB.bsFiscalYear})
                  </th>
                  <th className="py-3 pl-4 font-medium font-mono-tabular text-right">
                    {lang === 'en' ? 'Difference (B - A)' : 'अन्तर (ख - क)'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
                {indicatorKeys.map((key) => {
                  const meta = INDICATOR_META[key];
                  const valA = rowA[key];
                  const valB = rowB[key];
                  const diff = Number((valB - valA).toFixed(1));
                  return (
                    <tr key={key} className="hover:bg-stone-50/60 dark:hover:bg-slate-800/40">
                      <td className="py-3 pr-4 font-medium text-stone-800 dark:text-slate-200">
                        {meta.label[lang]}{' '}
                        <span className="text-xs text-stone-400">({meta.unit})</span>
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-stone-900 dark:text-slate-100">
                        {valA}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-stone-900 dark:text-slate-100">
                        {valB}
                      </td>
                      <td
                        className={`py-3 pl-4 font-mono-tabular text-right font-medium ${
                          diff > 0
                            ? 'text-blue-700 dark:text-sky-400'
                            : diff < 0
                            ? 'text-red-700 dark:text-red-400'
                            : 'text-stone-500'
                        }`}
                      >
                        {diff > 0 ? `+${diff}` : diff}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
