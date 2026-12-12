import React, { useState, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Zap,
  Globe,
  Mountain,
  TrendingUp,
  Landmark,
  Compass,
  ExternalLink,
} from 'lucide-react';
import { DID_YOU_KNOW_CARDS, DidYouKnowCard, Language } from '../data/economyData';

interface DidYouKnowCarouselProps {
  lang: Language;
}

const ICON_MAP: Record<DidYouKnowCard['iconName'], React.ReactNode> = {
  zap: <Zap className="w-5 h-5" aria-hidden="true" />,
  globe: <Globe className="w-5 h-5" aria-hidden="true" />,
  mountain: <Mountain className="w-5 h-5" aria-hidden="true" />,
  trending: <TrendingUp className="w-5 h-5" aria-hidden="true" />,
  landmark: <Landmark className="w-5 h-5" aria-hidden="true" />,
  compass: <Compass className="w-5 h-5" aria-hidden="true" />,
};

export const DidYouKnowCarousel: React.FC<DidYouKnowCarouselProps> = ({ lang }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const total = DID_YOU_KNOW_CARDS.length;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  const card = DID_YOU_KNOW_CARDS[activeIndex];

  return (
    <section
      aria-label={lang === 'en' ? 'Did you know economic facts' : 'तपाईँलाई थाहा छ आर्थिक तथ्य'}
      className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-stone-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-stone-500 dark:text-slate-400">
            {lang === 'en' ? 'Did You Know? · Infographic Fact Cards' : 'तपाईँलाई थाहा छ? · संक्षिप्त तथ्य कार्ड'}
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold text-stone-900 dark:text-slate-50 mt-1">
            {lang === 'en' ? 'Quick Facts on Nepal’s Economic Structure' : 'नेपाली अर्थतन्त्रको संरचनाका मुख्य तथ्य'}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono-tabular text-stone-500 dark:text-slate-400 mr-1">
            {activeIndex + 1} / {total}
          </span>
          <button
            type="button"
            onClick={goPrev}
            aria-label={lang === 'en' ? 'Previous fact card' : 'अघिल्लो तथ्य'}
            className="min-w-10 min-h-10 flex items-center justify-center rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={lang === 'en' ? 'Next fact card' : 'अर्को तथ्य'}
            className="min-w-10 min-h-10 flex items-center justify-center rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-center">
        <div className="lg:col-span-4 bg-stone-50 dark:bg-slate-800/60 border border-stone-200/80 dark:border-slate-700/80 rounded-xl p-6 flex flex-col justify-between min-h-[168px]">
          <div className="flex items-center justify-between text-blue-700 dark:text-sky-400">
            {ICON_MAP[card.iconName]}
            <span className="text-xs text-stone-500 dark:text-slate-400">
              {card.kicker[lang]}
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-semibold font-mono-tabular text-stone-900 dark:text-slate-50">
              {card.statValue}
            </div>
            <div className="text-xs text-stone-500 dark:text-slate-400 mt-1">
              {lang === 'en' ? 'Illustrative sample figure' : 'नमूना सूचक तथ्याङ्क'}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-xl sm:text-2xl font-semibold text-stone-900 dark:text-slate-50 text-balance">
              {card.headline[lang]}
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-stone-600 dark:text-slate-300 mt-2.5 max-w-2xl">
              {card.detail[lang]}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <a
              href={card.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-sky-400 hover:underline"
            >
              <span>
                {lang === 'en' ? 'Source:' : 'स्रोत:'} {card.sourceName}
              </span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <div className="flex items-center gap-1.5" role="tablist" aria-label="Select fact card">
              {DID_YOU_KNOW_CARDS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Fact ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex
                      ? 'w-6 bg-blue-700 dark:bg-sky-400'
                      : 'w-2 bg-stone-300 dark:bg-slate-700 hover:bg-stone-400 dark:hover:bg-slate-600'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
