import React, { useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  ChevronRight,
  SlidersHorizontal,
  ArrowUpRight,
} from 'lucide-react';
import {
  ECONOMY_EVENTS,
  CATEGORY_LABELS,
  INDICATOR_META,
  EventCategory,
  EconomyEvent,
  IndicatorKey,
  Language,
} from '../data/economyData';
import { StatCard } from './StatCard';
import { BeforeAfterSlider } from './BeforeAfterSlider';

interface TimelineViewProps {
  lang: Language;
  selectedEventId: string;
  onSelectEvent: (eventId: string) => void;
  onJumpToIndicator: (indicator: IndicatorKey) => void;
}

const ALL_CATEGORIES: Array<EventCategory | 'all'> = [
  'all',
  'energy',
  'disaster',
  'health',
  'policy',
  'trade',
  'politics',
  'tourism',
];

export const TimelineView: React.FC<TimelineViewProps> = ({
  lang,
  selectedEventId,
  onSelectEvent,
  onJumpToIndicator,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<EventCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [minYear, setMinYear] = useState(2000);
  const [maxYear, setMaxYear] = useState(2026);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ECONOMY_EVENTS.filter((ev) => {
      const matchesCat = categoryFilter === 'all' || ev.category === categoryFilter;
      const matchesYear = ev.year >= minYear && ev.year <= maxYear;
      const matchesSearch =
        !q ||
        ev.title.en.toLowerCase().includes(q) ||
        ev.title.ne.toLowerCase().includes(q) ||
        ev.summary.en.toLowerCase().includes(q) ||
        ev.summary.ne.toLowerCase().includes(q) ||
        ev.bsYear.toLowerCase().includes(q) ||
        String(ev.year).includes(q);
      return matchesCat && matchesYear && matchesSearch;
    }).sort((a, b) => a.year - b.year);
  }, [categoryFilter, searchQuery, minYear, maxYear]);

  const activeEvent: EconomyEvent | undefined =
    filteredEvents.find((e) => e.id === selectedEventId) || filteredEvents[0];

  return (
    <section aria-labelledby="timeline-heading" className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-stone-500 dark:text-slate-400">
            {lang === 'en'
              ? 'Chronological Archive · Gregorian & Bikram Sambat'
              : 'कालक्रम अभिलेख · ग्रेगोरियन र विक्रम संवत्'}
          </p>
          <h2 id="timeline-heading" className="text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-slate-50 mt-1">
            {lang === 'en'
              ? 'Interactive Timeline of Nepal’s Economic Shifts'
              : 'नेपाली अर्थतन्त्रका प्रमुख मोडहरूको अन्तरक्रियात्मक समयरेखा'}
          </h2>
        </div>

        {/* Search and Year Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial min-w-[220px]">
            <Search
              className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === 'en' ? 'Search events, BS year...' : 'घटना वा वि.सं. खोज्नुहोस्...'}
              aria-label={lang === 'en' ? 'Search economic events' : 'आर्थिक घटना खोज्नुहोस्'}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-400"
            />
          </div>

          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" aria-hidden="true" />
            <label htmlFor="min-year" className="text-stone-500 dark:text-slate-400">
              {lang === 'en' ? 'Years:' : 'वर्ष:'}
            </label>
            <select
              id="min-year"
              value={minYear}
              onChange={(e) => {
                const v = Number(e.target.value);
                setMinYear(v);
                if (v > maxYear) setMaxYear(v);
              }}
              className="bg-transparent font-mono-tabular text-stone-900 dark:text-slate-100 focus:outline-none"
            >
              {[2000, 2012, 2015, 2017, 2019, 2020, 2022].map((yr) => (
                <option key={yr} value={yr} className="dark:bg-slate-900">
                  {yr}
                </option>
              ))}
            </select>
            <span className="text-stone-400">–</span>
            <select
              aria-label={lang === 'en' ? 'End year' : 'अन्तिम वर्ष'}
              value={maxYear}
              onChange={(e) => {
                const v = Number(e.target.value);
                setMaxYear(v);
                if (v < minYear) setMinYear(v);
              }}
              className="bg-transparent font-mono-tabular text-stone-900 dark:text-slate-100 focus:outline-none"
            >
              {[2015, 2018, 2020, 2022, 2024, 2026].map((yr) => (
                <option key={yr} value={yr} className="dark:bg-slate-900">
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto pb-2"
        role="tablist"
        aria-label={lang === 'en' ? 'Filter events by sector or type' : 'क्षेत्रअनुसार घटना छान्नुहोस्'}
      >
        {ALL_CATEGORIES.map((cat) => {
          const isActive = categoryFilter === cat;
          const label =
            cat === 'all'
              ? lang === 'en'
                ? 'All Events'
                : 'सबै घटना'
              : CATEGORY_LABELS[cat][lang];
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 text-stone-700 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredEvents.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-medium text-stone-800 dark:text-slate-200">
            {lang === 'en'
              ? 'No events match your current search or year filter.'
              : 'तपाईँको खोज वा वर्ष फिल्टरसँग मिल्ने घटना फेला परेन।'}
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setSearchQuery('');
              setMinYear(2000);
              setMaxYear(2026);
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950 cursor-pointer"
          >
            {lang === 'en' ? 'Reset Filters' : 'फिल्टर रिसेट गर्नुहोस्'}
          </button>
        </div>
      ) : (
        <>
          {/* Horizontal Scrollable Timeline Rail */}
          <div className="relative">
            <div className="overflow-x-auto pb-4">
              <div className="inline-flex items-stretch gap-4 min-w-full relative pt-4">
                <div
                  aria-hidden="true"
                  className="absolute top-7 left-0 right-0 h-px bg-stone-300 dark:bg-slate-700"
                />
                {filteredEvents.map((ev) => {
                  const isSelected = activeEvent?.id === ev.id;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => onSelectEvent(ev.id)}
                      aria-pressed={isSelected}
                      className={`relative text-left w-64 sm:w-72 shrink-0 pt-6 pb-4 px-4 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-white dark:bg-slate-900 border-blue-700 dark:border-sky-400 shadow-sm'
                          : 'bg-stone-50/90 dark:bg-slate-900/60 border-stone-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-900'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute top-1.5 left-4 w-3 h-3 rounded-full border-2 ${
                          isSelected
                            ? 'bg-blue-700 border-blue-700 dark:bg-sky-400 dark:border-sky-400'
                            : 'bg-white dark:bg-slate-950 border-stone-400 dark:border-slate-600'
                        }`}
                      />
                      <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-slate-400 font-mono-tabular">
                        <span>{ev.yearRangeLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ev.bsYear}</span>
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-stone-900 dark:text-slate-50 mt-1.5 line-clamp-2">
                        {ev.title[lang]}
                      </h3>
                      <div className="mt-2 flex items-center justify-between text-xs text-stone-500 dark:text-slate-400">
                        <span>{CATEGORY_LABELS[ev.category][lang]}</span>
                        <ChevronRight
                          className={`w-4 h-4 transition-transform ${
                            isSelected ? 'text-blue-700 dark:text-sky-400 translate-x-0.5' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Expanded Event Brief */}
          {activeEvent && (
            <article
              aria-live="polite"
              className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 border-b border-stone-200 dark:border-slate-800 pb-6">
                <div className="space-y-2.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                    <span className="font-mono-tabular font-medium text-blue-700 dark:text-sky-400">
                      {activeEvent.yearRangeLabel} ({activeEvent.bsYear})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{CATEGORY_LABELS[activeEvent.category][lang]}</span>
                    <span aria-hidden="true">·</span>
                    <a
                      href={activeEvent.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:underline text-stone-600 dark:text-slate-300"
                    >
                      <span>{activeEvent.sourceName}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-slate-50 text-balance">
                    {activeEvent.title[lang]}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-stone-600 dark:text-slate-300">
                    {activeEvent.summary[lang]}
                  </p>
                </div>

                {/* Top Event Animated Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 lg:w-64 shrink-0">
                  <StatCard
                    label={activeEvent.statHighlight.label[lang]}
                    valueText={activeEvent.statHighlight.value}
                    numericTarget={activeEvent.statHighlight.numericTarget}
                    prefix={activeEvent.statHighlight.prefix}
                    suffix={activeEvent.statHighlight.suffix}
                    subtext={lang === 'en' ? 'Sample highlight' : 'नमूना मुख्य सूचक'}
                    sourceName={activeEvent.sourceName}
                  />
                </div>
              </div>

              {/* Key Facts with individual Source Links */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-3">
                  <h4 className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                    {lang === 'en' ? 'Key Economic Facts & Mechanism' : 'मुख्य आर्थिक तथ्य र प्रभाव संयन्त्र'}
                  </h4>
                  <ul className="space-y-3">
                    {activeEvent.facts.map((fact, idx) => (
                      <li
                        key={idx}
                        className="p-4 rounded-lg bg-stone-50 dark:bg-slate-800/50 border border-stone-200/70 dark:border-slate-800 space-y-1.5"
                      >
                        <p className="text-sm leading-relaxed text-stone-700 dark:text-slate-200">
                          {fact.text[lang]}
                        </p>
                        <a
                          href={fact.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-sky-400 hover:underline"
                        >
                          <span>
                            {lang === 'en' ? 'Source:' : 'स्रोत:'} {fact.sourceName}
                          </span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-5 space-y-5">
                  {/* Linked Indicators Jump Buttons */}
                  <div className="p-5 rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-800/40 space-y-3">
                    <h4 className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                      {lang === 'en' ? 'Inspect Linked Indicators' : 'सम्बन्धित सूचक चार्ट हेर्नुहोस्'}
                    </h4>
                    <p className="text-xs text-stone-500 dark:text-slate-400">
                      {lang === 'en'
                        ? 'Open the event-marked chart directly on the affected macroeconomic series.'
                        : 'प्रभावित आर्थिक सूचकको घटना-अंकित चार्ट सिधै खोल्नुहोस्।'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeEvent.linkedIndicators.map((indKey) => (
                        <button
                          key={indKey}
                          type="button"
                          onClick={() => onJumpToIndicator(indKey)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 text-stone-800 dark:text-slate-100 hover:border-blue-700 dark:hover:border-sky-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span>{INDICATOR_META[indKey].label[lang]}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-sky-400" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Before / After Slider if this event has shock data */}
                  {activeEvent.beforeAfter && (
                    <BeforeAfterSlider comparison={activeEvent.beforeAfter} lang={lang} />
                  )}
                </div>
              </div>
            </article>
          )}
        </>
      )}
    </section>
  );
};
