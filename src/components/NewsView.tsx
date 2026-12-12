import React, { useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  Search,
  ExternalLink,
  Calendar,
  ArrowUpRight,
  AlertCircle,
} from 'lucide-react';
import { fetchNepalEconomyNews } from '../services/news.js';
import { ECONOMY_EVENTS, Language } from '../data/economyData';
import { NormalizedArticle } from '../data/extendedData';
import { SkeletonCard } from './SkeletonCard';

interface NewsViewProps {
  lang: Language;
  onOpenEventInTimeline: (eventId: string) => void;
}

type TopicFilter = 'all' | 'economy' | 'trade' | 'remittance' | 'education' | 'energy' | 'tourism';
type DateRangeFilter = 'all' | '7d' | '30d';

const TOPIC_KEYWORDS: Record<Exclude<TopicFilter, 'all'>, string[]> = {
  economy: ['economy', 'gdp', 'inflation', 'bank', 'nrb', 'budget', 'debt', 'fiscal', 'growth'],
  trade: ['trade', 'import', 'export', 'customs', 'deficit', 'border', 'tariff', 'ldc'],
  remittance: ['remittance', 'migration', 'foreign employment', 'worker', 'diaspora', 'forex'],
  education: ['education', 'school', 'literacy', 'university', 'student', 'enrollment'],
  energy: ['hydro', 'hydropower', 'electricity', 'power', 'energy', 'megawatt', 'mw', 'grid'],
  tourism: ['tourism', 'tourist', 'trekking', 'airport', 'hotel', 'airline', 'pokhara', 'everest'],
};

const EVENT_KEYWORD_MATCHERS: Array<{ eventId: string; keywords: string[] }> = [
  { eventId: 'hydropower-export', keywords: ['hydro', 'electricity', 'power', 'energy', 'megawatt'] },
  { eventId: 'remittance-migration-rise', keywords: ['remittance', 'migration', 'worker', 'abroad'] },
  { eventId: 'import-restrictions-2022', keywords: ['import', 'forex', 'reserve', 'customs', 'deficit'] },
  { eventId: 'tourism-cycles', keywords: ['tourism', 'tourist', 'pokhara', 'trekking', 'airport'] },
  { eventId: 'covid-tourism-remittance', keywords: ['covid', 'pandemic', 'lockdown'] },
  { eventId: 'federalism-budget-shift', keywords: ['budget', 'federal', 'provincial', 'fiscal'] },
  { eventId: 'ldc-graduation', keywords: ['ldc', 'graduation', 'tariff', 'competitiveness'] },
  { eventId: 'earthquake-blockade', keywords: ['earthquake', 'reconstruction', 'blockade'] },
];

export function matchArticleToEvent(article: NormalizedArticle) {
  const haystack = `${article.title} ${article.summary}`.toLowerCase();
  for (const matcher of EVENT_KEYWORD_MATCHERS) {
    if (matcher.keywords.some((kw) => haystack.includes(kw))) {
      return ECONOMY_EVENTS.find((e) => e.id === matcher.eventId) || null;
    }
  }
  return null;
}

export const NewsView: React.FC<NewsViewProps> = ({ lang, onOpenEventInTimeline }) => {
  const [articles, setArticles] = useState<NormalizedArticle[]>([]);
  const [sourceUsed, setSourceUsed] = useState<'newsdata' | 'gdelt' | 'sample'>('sample');
  const [sourceLabel, setSourceLabel] = useState('');
  const [sourceUrl, setSourceUrl] = useState('https://www.gdeltproject.org');
  const [updatedAt, setUpdatedAt] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [topic, setTopic] = useState<TopicFilter>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<DateRangeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadNews = async (forceRefresh = false) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetchNepalEconomyNews(forceRefresh);
      setArticles(res.articles || []);
      setSourceUsed(res.sourceUsed);
      setSourceLabel(res.sourceLabel);
      setSourceUrl(res.sourceUrl);
      setUpdatedAt(res.updatedAt);
    } catch {
      setErrorMsg(lang === 'en' ? 'Could not load news feed.' : 'समाचार लोड गर्न सकिएन।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews(false);
    // Auto-refresh every 15 minutes
    const timer = setInterval(() => {
      loadNews(true);
    }, 15 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  const uniqueSources = useMemo(() => {
    const set = new Set(articles.map((a) => a.source).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const now = Date.now();
    return articles.filter((art) => {
      const text = `${art.title} ${art.summary}`.toLowerCase();
      if (topic !== 'all') {
        const kws = TOPIC_KEYWORDS[topic];
        if (!kws.some((k) => text.includes(k))) return false;
      }
      if (sourceFilter !== 'all' && art.source !== sourceFilter) {
        return false;
      }
      if (dateRange !== 'all') {
        const pubMs = new Date(art.publishedAt).getTime();
        const maxAge = dateRange === '7d' ? 7 * 86400000 : 30 * 86400000;
        if (!Number.isNaN(pubMs) && now - pubMs > maxAge) return false;
      }
      if (q && !text.includes(q) && !art.source.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [articles, topic, sourceFilter, dateRange, searchQuery]);

  return (
    <section aria-labelledby="news-heading" className="space-y-8">
      <div className="border-b border-neutral-200 dark:border-slate-800 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-slate-400">
            <span>
              {lang === 'en'
                ? 'Nepal Economy Headlines · Auto-refreshes every 15m'
                : 'नेपाल अर्थतन्त्र समाचार · हरेक १५ मिनेटमा अद्यावधिक'}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-medium ${
                sourceUsed === 'sample'
                  ? 'px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300'
                  : 'text-[#003893] dark:text-[#F2B705]'
              }`}
            >
              {sourceUsed === 'sample'
                ? lang === 'en'
                  ? 'Using sample data'
                  : 'नमूना समाचार'
                : sourceLabel}
            </span>
          </div>
          <h2 id="news-heading" className="text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white mt-1">
            {lang === 'en' ? 'Nepal Economy News Wire' : 'नेपाल आर्थिक समाचार प्रवाह'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-neutral-500 dark:text-slate-400">
            {lang === 'en' ? 'Last updated:' : 'अद्यावधिक:'}{' '}
            {updatedAt ? new Date(updatedAt).toLocaleString() : '—'}
          </span>
          <button
            type="button"
            onClick={() => loadNews(true)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#003893] text-white hover:bg-[#00286B] transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{lang === 'en' ? 'Refresh News' : 'ताजा पार्नुहोस्'}</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="News topics">
          {(
            [
              ['all', { en: 'All Topics', ne: 'सबै विषय' }],
              ['economy', { en: 'Economy', ne: 'अर्थतन्त्र' }],
              ['trade', { en: 'Trade', ne: 'व्यापार' }],
              ['remittance', { en: 'Remittance', ne: 'विप्रेषण' }],
              ['education', { en: 'Education', ne: 'शिक्षा' }],
              ['energy', { en: 'Energy', ne: 'ऊर्जा' }],
              ['tourism', { en: 'Tourism', ne: 'पर्यटन' }],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={topic === key}
              onClick={() => setTopic(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors whitespace-nowrap ${
                topic === key
                  ? 'bg-[#DC143C] text-white'
                  : 'bg-neutral-100 dark:bg-slate-800 text-neutral-700 dark:text-slate-300 hover:bg-neutral-200 dark:hover:bg-slate-700'
              }`}
            >
              {label[lang]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === 'en' ? 'Filter by keyword...' : 'शब्द खोज्नुहोस्...'}
              aria-label={lang === 'en' ? 'Search news articles' : 'समाचार खोज्नुहोस्'}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-neutral-50 dark:bg-slate-800 border border-neutral-200 dark:border-slate-700 text-neutral-900 dark:text-slate-100"
            />
          </div>

          <select
            aria-label={lang === 'en' ? 'Filter by news source' : 'समाचार स्रोत छान्नुहोस्'}
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg bg-neutral-50 dark:bg-slate-800 border border-neutral-200 dark:border-slate-700 text-neutral-900 dark:text-slate-100"
          >
            {uniqueSources.map((src) => (
              <option key={src} value={src}>
                {src === 'all' ? (lang === 'en' ? 'All Sources' : 'सबै स्रोत') : src}
              </option>
            ))}
          </select>

          <select
            aria-label={lang === 'en' ? 'Filter by date range' : 'मिति दायरा छान्नुहोस्'}
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
            className="px-3 py-2 text-sm rounded-lg bg-neutral-50 dark:bg-slate-800 border border-neutral-200 dark:border-slate-700 text-neutral-900 dark:text-slate-100"
          >
            <option value="all">{lang === 'en' ? 'All Dates' : 'सबै मिति'}</option>
            <option value="7d">{lang === 'en' ? 'Last 7 days' : 'पछिल्लो ७ दिन'}</option>
            <option value="30d">{lang === 'en' ? 'Last 30 days' : 'पछिल्लो ३० दिन'}</option>
          </select>
        </div>
      </div>

      {/* Loading / Error / Results */}
      {errorMsg && (
        <div className="p-4 rounded-xl border border-[#DC143C] bg-red-50 dark:bg-red-950/30 flex items-center justify-between gap-4 text-sm">
          <span className="flex items-center gap-2 text-[#DC143C] dark:text-red-300">
            <AlertCircle className="w-4 h-4" aria-hidden="true" />
            {errorMsg}
          </span>
          <button
            type="button"
            onClick={() => loadNews(true)}
            className="px-3 py-1.5 text-xs font-medium rounded bg-[#DC143C] text-white cursor-pointer"
          >
            {lang === 'en' ? 'Retry' : 'पुनः प्रयास'}
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonCard heightClass="h-40" />
          <SkeletonCard heightClass="h-40" />
          <SkeletonCard heightClass="h-40" />
          <SkeletonCard heightClass="h-40" />
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-neutral-600 dark:text-slate-300">
            {lang === 'en'
              ? 'No articles match the selected topic or search criteria.'
              : 'छानिएको विषय वा खोजसँग मिल्ने समाचार फेला परेन।'}
          </p>
          <button
            type="button"
            onClick={() => {
              setTopic('all');
              setSourceFilter('all');
              setDateRange('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-[#003893] text-white cursor-pointer"
          >
            {lang === 'en' ? 'Reset Filters' : 'फिल्टर रिसेट गर्नुहोस्'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredArticles.map((art, idx) => {
            const matchedEvent = matchArticleToEvent(art);
            const dateStr = new Date(art.publishedAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <article
                key={`${art.url}-${idx}`}
                className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#003893] dark:hover:border-[#F2B705] transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-slate-400">
                    <span className="font-medium text-[#003893] dark:text-[#F2B705]">
                      {art.source}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular">
                      <Calendar className="w-3 h-3" aria-hidden="true" />
                      {dateStr}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-neutral-900 dark:text-white leading-snug">
                    <a
                      href={art.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#DC143C] dark:hover:text-[#F2B705] transition-colors"
                    >
                      {art.title}
                    </a>
                  </h3>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-100 dark:border-slate-800 text-xs">
                  <a
                    href={art.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#DC143C] dark:text-[#F2B705] hover:underline"
                  >
                    <span>{lang === 'en' ? 'Read original article' : 'मूल लेख पढ्नुहोस्'}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>

                  {matchedEvent && (
                    <button
                      type="button"
                      onClick={() => onOpenEventInTimeline(matchedEvent.id)}
                      className="inline-flex items-center gap-1 text-[#003893] dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      <span>
                        {lang === 'en' ? 'Event:' : 'घटना:'} {matchedEvent.title[lang]}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Source Footer */}
      <div className="text-xs text-neutral-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2 pt-2">
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#003893] dark:text-[#F2B705] hover:underline"
        >
          <span>Source: {sourceLabel || 'GDELT / NewsData'}</span>
          <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </a>
        <span>
          {lang === 'en'
            ? 'Headlines link directly to original publishers; full article text is never reproduced.'
            : 'समाचार शीर्षक सिधै मूल प्रकाशकको वेबसाइटमा खुल्छन्।'}
        </span>
      </div>
    </section>
  );
};
