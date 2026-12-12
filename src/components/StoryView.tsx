import React, { useState } from 'react';
import { ArrowUpRight, Mountain } from 'lucide-react';
import { STORY_CHAPTERS, Language } from '../data/economyData';
import { GlossaryTerm } from './GlossaryTerm';

interface StoryViewProps {
  lang: Language;
  onOpenEventInTimeline: (eventId: string) => void;
}

export const StoryView: React.FC<StoryViewProps> = ({ lang, onOpenEventInTimeline }) => {
  const [activeChapterId, setActiveChapterId] = useState(STORY_CHAPTERS[0].id);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section aria-labelledby="story-heading" className="space-y-8">
      <div className="border-b border-stone-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-medium text-stone-500 dark:text-slate-400">
          {lang === 'en'
            ? 'Scroll-Driven Narrative · 1990s to 2026+'
            : 'दशकौँको आर्थिक कथा · १९९० देखि २०२६+ सम्म'}
        </p>
        <h2 id="story-heading" className="text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-slate-50 mt-1">
          {lang === 'en'
            ? 'How Nepal’s Economy Transformed Across Three Decades'
            : 'तीन दशकमा नेपाली अर्थतन्त्र कसरी रूपान्तरण भयो'}
        </h2>
        <p className="text-sm text-stone-600 dark:text-slate-300 mt-2 max-w-2xl">
          {lang === 'en' ? (
            <>
              Follow the progression from early currency anchoring and{' '}
              <GlossaryTerm termKey="remittance" lang={lang} /> migration to{' '}
              <GlossaryTerm termKey="fiscal federalism" lang={lang} /> and{' '}
              <GlossaryTerm termKey="ldc graduation" lang={lang} />.
            </>
          ) : (
            <>
              मुद्रा स्थिरीकरण र <GlossaryTerm termKey="remittance" lang={lang} /> आप्रवासनदेखि{' '}
              <GlossaryTerm termKey="fiscal federalism" lang={lang} /> र{' '}
              <GlossaryTerm termKey="ldc graduation" lang={lang} /> सम्मको यात्रा पढ्नुहोस्।
            </>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sticky Chapter Rail */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="text-xs font-semibold text-stone-500 dark:text-slate-400">
            {lang === 'en' ? 'Chapters' : 'अध्यायहरू'}
          </div>
          <nav className="space-y-1.5" aria-label="Story chapters">
            {STORY_CHAPTERS.map((ch, idx) => {
              const isActive = ch.id === activeChapterId;
              return (
                <a
                  key={ch.id}
                  href={`#${ch.id}`}
                  onClick={() => setActiveChapterId(ch.id)}
                  className={`block p-3 rounded-lg border text-left transition-colors ${
                    isActive
                      ? 'bg-blue-50/70 dark:bg-sky-950/40 border-blue-700 dark:border-sky-400'
                      : 'bg-transparent border-transparent hover:bg-stone-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="text-[11px] font-mono-tabular text-stone-500 dark:text-slate-400">
                    0{idx + 1} · {ch.era} ({ch.bsEra})
                  </div>
                  <div className="text-sm font-semibold text-stone-900 dark:text-slate-100 mt-0.5 line-clamp-2">
                    {ch.title[lang]}
                  </div>
                </a>
              );
            })}
          </nav>
        </aside>

        {/* Long-form Narrative Chapters */}
        <div className="lg:col-span-8 space-y-10">
          {STORY_CHAPTERS.map((ch, idx) => (
            <article
              key={ch.id}
              id={ch.id}
              onMouseEnter={() => setActiveChapterId(ch.id)}
              className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-5 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
                <span className="font-mono-tabular font-semibold text-blue-700 dark:text-sky-400">
                  {lang === 'en' ? `Chapter 0${idx + 1}` : `अध्याय ०${idx + 1}`} · {ch.era} ({ch.bsEra})
                </span>
                <span>
                  {lang === 'en' ? 'Reference:' : 'सन्दर्भ:'} {ch.sourceName}
                </span>
              </div>

              <h3 className="text-2xl font-semibold text-stone-900 dark:text-slate-50 text-balance">
                {ch.title[lang]}
              </h3>

              {ch.imageUrl && !failedImages[ch.id] ? (
                <figure className="space-y-2">
                  <div className="overflow-hidden rounded-lg border border-stone-200 dark:border-slate-800 aspect-[16/9] bg-stone-100 dark:bg-slate-800">
                    <img
                      src={ch.imageUrl}
                      alt={ch.imageCaption?.[lang] ?? ch.title[lang]}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [ch.id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {ch.imageCaption && (
                    <figcaption className="text-xs italic text-stone-500 dark:text-slate-400">
                      {ch.imageCaption[lang]}
                    </figcaption>
                  )}
                </figure>
              ) : ch.imageUrl ? (
                <div className="rounded-lg border border-stone-200 dark:border-slate-800 aspect-[16/9] bg-stone-100 dark:bg-slate-800 flex flex-col items-center justify-center gap-2 text-stone-500 dark:text-slate-400 p-6 text-center">
                  <Mountain className="w-7 h-7" aria-hidden="true" />
                  <span className="text-xs">{ch.imageCaption?.[lang] ?? ch.title[lang]}</span>
                </div>
              ) : null}

              <p className="text-base leading-relaxed text-stone-700 dark:text-slate-200 max-w-prose">
                {ch.narrative[lang]}
              </p>

              <div className="pt-4 border-t border-stone-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-stone-500 dark:text-slate-400">
                    {ch.keyMetricLabel[lang]}
                  </div>
                  <div className="text-xl font-semibold font-mono-tabular text-stone-900 dark:text-slate-50">
                    {ch.keyMetricValue}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenEventInTimeline(ch.highlightEventId)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-800 dark:text-slate-100 hover:border-blue-700 dark:hover:border-sky-400 transition-colors cursor-pointer"
                >
                  <span>
                    {lang === 'en' ? 'Inspect Event in Timeline' : 'समयरेखामा घटना हेर्नुहोस्'}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-sky-400" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
