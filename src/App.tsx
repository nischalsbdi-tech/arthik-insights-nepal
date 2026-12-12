/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
  Languages,
  Menu,
  X,
  ArrowRight,
  Clock,
  BarChart3,
  Map as MapIcon,
  GitCompare,
  HelpCircle,
  BookOpenText,
  Info,
  Users,
  GraduationCap,
  Newspaper,
  ExternalLink,
  ArrowUpRight,
} from 'lucide-react';
import {
  Language,
  IndicatorKey,
  UI_STRINGS,
  ECONOMY_EVENTS,
  YEARLY_INDICATORS,
} from './data/economyData';
import { NormalizedArticle } from './data/extendedData';
import { fetchNepalCountryInfo } from './services/countryInfo.js';
import { fetchNepalEconomyNews } from './services/news.js';
import { getAllSourceFreshness } from './services/cacheUtils.js';
import { StatCard } from './components/StatCard';
import { DidYouKnowCarousel } from './components/DidYouKnowCarousel';
import { TimelineView } from './components/TimelineView';
import { ChartsHub } from './components/ChartsHub';
import { PeopleEconomyView } from './components/PeopleEconomyView';
import { EducationView } from './components/EducationView';
import { NewsView, matchArticleToEvent } from './components/NewsView';
import { MapView } from './components/MapView';
import { CompareView } from './components/CompareView';
import { QuizView } from './components/QuizView';
import { StoryView } from './components/StoryView';
import { AboutView } from './components/AboutView';
import { GlossaryTerm } from './components/GlossaryTerm';
import { LiveCurrencyWidget } from './components/LiveCurrencyWidget';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SkeletonCard } from './components/SkeletonCard';

type SectionId =
  | 'home'
  | 'timeline'
  | 'charts'
  | 'peopleEconomy'
  | 'education'
  | 'news'
  | 'map'
  | 'compare'
  | 'quiz'
  | 'story'
  | 'about';

const SECTION_IDS: SectionId[] = [
  'home',
  'timeline',
  'charts',
  'peopleEconomy',
  'education',
  'news',
  'map',
  'compare',
  'quiz',
  'story',
  'about',
];

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('nepal-econ-theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [activeSection, setActiveSection] = useState<SectionId>(() => {
    const hash = window.location.hash.replace('#', '') as SectionId;
    return SECTION_IDS.includes(hash) ? hash : 'home';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string>(ECONOMY_EVENTS[1].id);
  const [selectedIndicator, setSelectedIndicator] = useState<IndicatorKey>('gdpGrowth');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Home page live snapshots
  const [countryInfo, setCountryInfo] = useState<Awaited<ReturnType<typeof fetchNepalCountryInfo>> | null>(null);
  const [homeNews, setHomeNews] = useState<{
    articles: NormalizedArticle[];
    sourceUsed: string;
    sourceLabel: string;
    loading: boolean;
  }>({ articles: [], sourceUsed: 'sample', sourceLabel: '', loading: true });
  const [freshnessMap, setFreshnessMap] = useState<
    Record<string, { label: string; updatedAt: string; status: string; url: string }>
  >({});

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('nepal-econ-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    fetchNepalCountryInfo().then((info) => {
      setCountryInfo(info);
      setFreshnessMap(getAllSourceFreshness());
    });
    fetchNepalEconomyNews(false).then((res) => {
      setHomeNews({
        articles: (res.articles || []).slice(0, 5),
        sourceUsed: res.sourceUsed,
        sourceLabel: res.sourceLabel,
        loading: false,
      });
      setFreshnessMap(getAllSourceFreshness());
    });
  }, []);

  useEffect(() => {
    setFreshnessMap(getAllSourceFreshness());
  }, [activeSection]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as SectionId;
      if (SECTION_IDS.includes(hash)) {
        setActiveSection(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (section: SectionId) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.history.replaceState(null, '', `#${section}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToIndicator = (ind: IndicatorKey) => {
    setSelectedIndicator(ind);
    navigateTo('charts');
  };

  const handleOpenEventInTimeline = (eventId: string) => {
    setSelectedEventId(eventId);
    navigateTo('timeline');
  };

  const latestPoint = YEARLY_INDICATORS[YEARLY_INDICATORS.length - 1];

  const quickSections: Array<{
    id: SectionId;
    title: { en: string; ne: string };
    desc: { en: string; ne: string };
    icon: React.ReactNode;
  }> = [
    {
      id: 'timeline',
      title: UI_STRINGS.nav.timeline,
      desc: { en: '8 milestone events with Bikram Sambat dates.', ne: '८ प्रमुख घटनाहरू विक्रम संवत् सहित।' },
      icon: <Clock className="w-5 h-5 text-[#DC143C] dark:text-[#F2B705]" aria-hidden="true" />,
    },
    {
      id: 'charts',
      title: UI_STRINGS.nav.charts,
      desc: { en: 'Event-marked curves, trade bars, Sankey & what-if.', ne: 'घटना चिन्हित चार्ट, व्यापार र सिमुलेटर।' },
      icon: <BarChart3 className="w-5 h-5 text-[#DC143C] dark:text-[#F2B705]" aria-hidden="true" />,
    },
    {
      id: 'peopleEconomy',
      title: UI_STRINGS.nav.peopleEconomy,
      desc: { en: 'Population pyramid, labor, IMF forecast & poverty.', ne: 'जनसंख्या पिरामिड, श्रम, आईएमएफ र गरिबी।' },
      icon: <Users className="w-5 h-5 text-[#DC143C] dark:text-[#F2B705]" aria-hidden="true" />,
    },
    {
      id: 'education',
      title: UI_STRINGS.nav.education,
      desc: { en: 'Literacy ring, enrollment funnel & SAARC peers.', ne: 'साक्षरता, भर्ना सोली र दक्षिण एसिया तुलना।' },
      icon: <GraduationCap className="w-5 h-5 text-[#DC143C] dark:text-[#F2B705]" aria-hidden="true" />,
    },
    {
      id: 'news',
      title: UI_STRINGS.nav.news,
      desc: { en: 'Nepal economy headlines via NewsData & GDELT.', ne: 'नेपाल अर्थतन्त्रको ताजा समाचार प्रवाह।' },
      icon: <Newspaper className="w-5 h-5 text-[#DC143C] dark:text-[#F2B705]" aria-hidden="true" />,
    },
    {
      id: 'map',
      title: UI_STRINGS.nav.map,
      desc: { en: '7-province choropleth & India–China gateways.', ne: '७ प्रदेश नक्सा र भारत–चीन नाका।' },
      icon: <MapIcon className="w-5 h-5 text-[#DC143C] dark:text-[#F2B705]" aria-hidden="true" />,
    },
    {
      id: 'compare',
      title: UI_STRINGS.nav.compare,
      desc: { en: 'Compare any two economic shocks or years.', ne: 'कुनै दुई घटना वा वर्षको तुलना।' },
      icon: <GitCompare className="w-5 h-5 text-[#DC143C] dark:text-[#F2B705]" aria-hidden="true" />,
    },
    {
      id: 'quiz',
      title: UI_STRINGS.nav.quiz,
      desc: { en: '10-question test with sources & explanations.', ne: 'स्रोत र व्याख्यासहितको १० प्रश्नोत्तरी।' },
      icon: <HelpCircle className="w-5 h-5 text-[#DC143C] dark:text-[#F2B705]" aria-hidden="true" />,
    },
    {
      id: 'story',
      title: UI_STRINGS.nav.story,
      desc: { en: 'Narrative from 1990s peg to 2026 LDC graduation.', ne: '१९९० देखि २०२६ सम्मको आर्थिक कथा।' },
      icon: <BookOpenText className="w-5 h-5 text-[#DC143C] dark:text-[#F2B705]" aria-hidden="true" />,
    },
    {
      id: 'about',
      title: UI_STRINGS.nav.about,
      desc: { en: 'Country profile, limitations & full glossary.', ne: 'देश परिचय, सीमा र शब्दावली।' },
      icon: <Info className="w-5 h-5 text-[#DC143C] dark:text-[#F2B705]" aria-hidden="true" />,
    },
  ];

  const freshnessEntries = Object.values(freshnessMap);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F8] dark:bg-[#0A0F1C] text-neutral-900 dark:text-slate-100 transition-colors duration-200">
      {/* Nepal Flag Theme Sticky Header: Crimson background with Deep Blue border & Double-Pennon accent */}
      <header className="sticky top-0 z-40 bg-[#DC143C] dark:bg-[#9E0B28] text-white border-b-4 border-[#003893] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Zone 1: Brand wordmark + CSS Double-Pennon decorative emblem */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 text-base sm:text-lg font-display font-semibold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="relative w-4 h-5 shrink-0 flex flex-col" aria-hidden="true">
              <span className="w-4 h-2.5 bg-white nepal-pennon-top block" />
              <span className="w-4 h-2.5 bg-[#F2B705] nepal-pennon-bottom -mt-0.5 block" />
            </span>
            <span>{UI_STRINGS.brandTitle[lang]}</span>
          </button>

          {/* Zone 2: Desktop single-line nav links (11 destinations) */}
          <nav
            className="hidden xl:flex items-center gap-3.5 text-xs font-medium text-white/90"
            aria-label="Primary navigation"
          >
            {SECTION_IDS.map((sec) => {
              const isActive = activeSection === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => navigateTo(sec)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-[#F2B705] border-[#F2B705] font-semibold'
                      : 'border-transparent hover:text-white hover:border-white/60'
                  }`}
                >
                  {UI_STRINGS.nav[sec][lang]}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language, Theme & Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'ne' : 'en'))}
              aria-label={lang === 'en' ? 'Switch to Nepali' : 'अंग्रेजीमा बदल्नुहोस्'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-white/30 bg-[#003893] text-white hover:bg-[#00286B] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Languages className="w-3.5 h-3.5 text-[#F2B705]" aria-hidden="true" />
              <span>{lang === 'en' ? 'नेपाली' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-w-9 min-h-9 flex items-center justify-center rounded-lg border border-white/30 bg-[#003893] text-white hover:bg-[#00286B] cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#F2B705]" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={lang === 'en' ? 'Toggle navigation menu' : 'मेनु खोल्नुहोस्'}
              className="xl:hidden min-w-9 min-h-9 flex items-center justify-center rounded-lg border border-white/30 bg-[#003893] text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Drawer */}
        {mobileMenuOpen && (
          <nav
            className="xl:hidden border-t border-[#003893] bg-white dark:bg-slate-900 text-neutral-900 dark:text-slate-100 px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-2"
            aria-label="Mobile navigation"
          >
            {SECTION_IDS.map((sec) => {
              const isActive = activeSection === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => navigateTo(sec)}
                  className={`px-3 py-2 text-left text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#DC143C] text-white'
                      : 'bg-neutral-100 dark:bg-slate-800 text-neutral-800 dark:text-slate-200'
                  }`}
                >
                  {UI_STRINGS.nav[sec][lang]}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-10">
        {activeSection === 'home' && (
          <div className="space-y-10">
            {/* Nepal Flag Theme Hero: Crimson bg, Deep Blue border, Double-Pennon shape & Inline SVG Himalaya silhouette */}
            <section className="relative overflow-hidden rounded-2xl bg-[#DC143C] dark:bg-[#9E0B28] text-white border-4 border-[#003893] p-6 sm:p-10 shadow-sm">
              {/* Decorative Double-Pennon Geometry (right corner) */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute top-0 right-0 w-32 h-36 opacity-20 pointer-events-none"
              >
                <div className="w-full h-1/2 bg-white nepal-pennon-top" />
                <div className="w-full h-1/2 bg-[#F2B705] nepal-pennon-bottom -mt-2" />
              </div>

              {/* Faint Himalaya Silhouette in Inline SVG */}
              <svg
                aria-hidden="true"
                viewBox="0 0 1200 220"
                preserveAspectRatio="none"
                className="absolute bottom-0 left-0 right-0 w-full h-32 sm:h-40 opacity-15 pointer-events-none"
              >
                <path
                  d="M0 220 L0 155 L95 95 L165 135 L265 55 L345 120 L460 32 L560 118 L675 45 L770 112 L890 25 L995 108 L1110 62 L1200 130 L1200 220 Z"
                  fill="#FFFFFF"
                />
              </svg>

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-[#F2B705]">
                      {lang === 'en'
                        ? 'Educational Economic Brief · Nepal (Gregorian & Bikram Sambat)'
                        : 'शैक्षिक आर्थिक संक्षेप · नेपाल (ग्रेगोरियन र विक्रम संवत्)'}
                    </p>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white text-balance leading-[1.15]">
                      {UI_STRINGS.appFullTitle[lang]}
                    </h1>
                    <p className="text-sm sm:text-base leading-relaxed text-white/90 max-w-2xl">
                      {lang === 'en' ? (
                        <>
                          Explore how <GlossaryTerm termKey="remittance" lang={lang}><span className="text-[#F2B705] underline decoration-dotted">remittances</span></GlossaryTerm>,
                          supply shocks, hydropower milestones, education trends, and{' '}
                          <GlossaryTerm termKey="trade deficit" lang={lang}><span className="text-[#F2B705] underline decoration-dotted">trade deficits</span></GlossaryTerm>{' '}
                          shape Nepal’s economy using live public APIs and curated timelines.
                        </>
                      ) : (
                        <>
                          <GlossaryTerm termKey="remittance" lang={lang}><span className="text-[#F2B705] underline decoration-dotted">विप्रेषण</span></GlossaryTerm>,
                          आपूर्ति झट्का, जलविद्युत, शिक्षा र{' '}
                          <GlossaryTerm termKey="trade deficit" lang={lang}><span className="text-[#F2B705] underline decoration-dotted">व्यापार घाटा</span></GlossaryTerm>{' '}
                          तथा प्रत्यक्ष तथ्याङ्कमार्फत नेपालको अर्थतन्त्र बुझ्नुहोस्।
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigateTo('timeline')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-white text-[#003893] hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{lang === 'en' ? 'Explore Event Timeline' : 'समयरेखा हेर्नुहोस्'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('peopleEconomy')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#003893] text-white border border-white/25 hover:bg-[#00286B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{lang === 'en' ? 'People & Economy' : 'जनता र अर्थतन्त्र'}</span>
                    </button>
                  </div>
                </div>

                {/* Right Column: Hero Photo + Country Info Snapshot */}
                <div className="lg:col-span-5 flex flex-col gap-3">
                  <div className="flex-1 min-h-[190px] rounded-xl overflow-hidden border-2 border-[#003893] bg-[#003893]/40">
                    {!heroImgFailed ? (
                      <img
                        src="/src/assets/images/hero_nepal_economy_1797089413621.jpg"
                        alt={
                          lang === 'en'
                            ? 'Kathmandu Valley urban landscape with Himalayan mountains'
                            : 'हिमालको पृष्ठभूमिमा काठमाडौं उपत्यका'
                        }
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-6 text-center text-sm text-white">
                        {UI_STRINGS.appFullTitle[lang]}
                      </div>
                    )}
                  </div>

                  {countryInfo && (
                    <div className="rounded-xl bg-[#003893]/90 border border-white/20 px-4 py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5">
                        {countryInfo.flagSvg && (
                          <img
                            src={countryInfo.flagSvg}
                            alt={countryInfo.flagAlt}
                            referrerPolicy="no-referrer"
                            className="w-6 h-7 object-contain shrink-0"
                          />
                        )}
                        <div>
                          <div className="font-semibold text-white">
                            {countryInfo.name} · {countryInfo.subregion}
                          </div>
                          <div className="text-white/80 font-mono-tabular">
                            {countryInfo.area.toLocaleString()} km² · {countryInfo.population.toLocaleString()} pop
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateTo('about')}
                        className="text-[#F2B705] hover:underline font-medium shrink-0 cursor-pointer"
                      >
                        {lang === 'en' ? 'Profile' : 'विवरण'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Key Stat Cards */}
            <section aria-label={lang === 'en' ? 'Macroeconomic highlights' : 'आर्थिक झलक'}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  label={lang === 'en' ? `GDP Growth (${latestPoint.year})` : `जीडीपी वृद्धि (${latestPoint.year})`}
                  valueText={`${latestPoint.gdpGrowth}%`}
                  numericTarget={latestPoint.gdpGrowth}
                  suffix="%"
                  subtext={`Latest year: ${latestPoint.year} (BS ${latestPoint.bsFiscalYear})`}
                  sourceName="Sample / NSO"
                  delay={0}
                />
                <StatCard
                  label={lang === 'en' ? 'Remittances (% of GDP)' : 'विप्रेषण (जीडीपीको %)'}
                  valueText={`${latestPoint.remittancesPctGdp}%`}
                  numericTarget={latestPoint.remittancesPctGdp}
                  suffix="%"
                  subtext={`Latest year: ${latestPoint.year}`}
                  sourceName="Sample / NRB"
                  delay={0.05}
                />
                <StatCard
                  label={lang === 'en' ? 'Trade Deficit (Sample)' : 'व्यापार घाटा (नमूना)'}
                  valueText={`NPR ${latestPoint.tradeDeficit.toLocaleString()} Bn`}
                  numericTarget={latestPoint.tradeDeficit}
                  prefix="NPR "
                  suffix=" Bn"
                  decimals={0}
                  subtext={`BS ${latestPoint.bsFiscalYear}`}
                  sourceName="Sample / MoF"
                  delay={0.1}
                />
                <StatCard
                  label={lang === 'en' ? 'Tourist Arrivals (Sample)' : 'पर्यटक आगमन (नमूना)'}
                  valueText={`${latestPoint.touristArrivals.toLocaleString()}k`}
                  numericTarget={latestPoint.touristArrivals}
                  suffix="k"
                  decimals={0}
                  subtext={`BS ${latestPoint.bsFiscalYear}`}
                  sourceName="Sample / Tourism"
                  delay={0.15}
                />
              </div>
            </section>

            {/* Live Currency Exchange Rate Card + Home Latest Economy News Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5">
                <LiveCurrencyWidget lang={lang} />
              </div>

              <section
                aria-labelledby="home-news-heading"
                className="lg:col-span-7 bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 dark:border-slate-800 pb-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-slate-400">
                      <span>{lang === 'en' ? 'Latest Economy News' : 'ताजा आर्थिक समाचार'}</span>
                      {homeNews.sourceUsed === 'sample' && (
                        <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 font-medium">
                          {lang === 'en' ? 'Using sample data' : 'नमूना समाचार'}
                        </span>
                      )}
                    </div>
                    <h2 id="home-news-heading" className="text-lg font-semibold text-neutral-900 dark:text-white mt-0.5">
                      {lang === 'en' ? '5 Newest Headlines' : '५ ताजा समाचार शीर्षक'}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateTo('news')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC143C] dark:text-[#F2B705] hover:underline cursor-pointer"
                  >
                    <span>{lang === 'en' ? 'All news & filters' : 'सबै समाचार हेर्नुहोस्'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {homeNews.loading ? (
                  <SkeletonCard heightClass="h-56" />
                ) : (
                  <ul className="divide-y divide-neutral-100 dark:divide-slate-800">
                    {homeNews.articles.map((art, i) => {
                      const matched = matchArticleToEvent(art);
                      return (
                        <li key={i} className="py-3 first:pt-0 last:pb-0 space-y-1">
                          <a
                            href={art.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-neutral-900 dark:text-white hover:text-[#DC143C] dark:hover:text-[#F2B705] inline-flex items-start gap-1.5"
                          >
                            <span>{art.title}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-60" aria-hidden="true" />
                          </a>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-500 dark:text-slate-400">
                            <span>{art.source}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">
                              {new Date(art.publishedAt).toLocaleDateString()}
                            </span>
                            {matched && (
                              <>
                                <span aria-hidden="true">·</span>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEventInTimeline(matched.id)}
                                  className="inline-flex items-center gap-0.5 text-[#003893] dark:text-[#F2B705] hover:underline cursor-pointer"
                                >
                                  <span>{matched.title[lang]}</span>
                                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                                </button>
                              </>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </div>

            {/* Did You Know Carousel */}
            <DidYouKnowCarousel lang={lang} />

            {/* Quick Links to All App Sections */}
            <section aria-labelledby="quick-links-heading" className="space-y-4">
              <div>
                <h2 id="quick-links-heading" className="text-xl sm:text-2xl font-semibold text-neutral-900 dark:text-white">
                  {lang === 'en' ? 'Explore Every Section' : 'हरेक खण्ड अन्वेषण गर्नुहोस्'}
                </h2>
                <p className="text-xs sm:text-sm text-neutral-500 dark:text-slate-400 mt-0.5">
                  {lang === 'en'
                    ? 'Jump directly to timelines, macroeconomic charts, demographics, education, news, maps, or the quiz.'
                    : 'समयरेखा, चार्ट, जनसंख्या, शिक्षा, समाचार, नक्सा वा प्रश्नोत्तरीमा सिधै जानुहोस्।'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {quickSections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => navigateTo(sec.id)}
                    className="text-left p-4 rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 hover:border-[#003893] dark:hover:border-[#F2B705] transition-colors flex flex-col justify-between gap-3 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      {sec.icon}
                      <ArrowRight
                        className="w-4 h-4 text-neutral-400 group-hover:text-[#003893] dark:group-hover:text-[#F2B705] group-hover:translate-x-0.5 transition-transform"
                        aria-hidden="true"
                      />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                        {sec.title[lang]}
                      </h3>
                      <p className="text-xs text-neutral-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {sec.desc[lang]}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        <ErrorBoundary lang={lang} onRetry={() => navigateTo(activeSection)}>
          {activeSection === 'timeline' && (
            <TimelineView
              lang={lang}
              selectedEventId={selectedEventId}
              onSelectEvent={setSelectedEventId}
              onJumpToIndicator={handleJumpToIndicator}
            />
          )}

          {activeSection === 'charts' && (
            <ChartsHub
              lang={lang}
              isDark={isDark}
              selectedIndicator={selectedIndicator}
              onChangeIndicator={setSelectedIndicator}
              onSelectEventFromChart={handleOpenEventInTimeline}
            />
          )}

          {activeSection === 'peopleEconomy' && (
            <PeopleEconomyView lang={lang} isDark={isDark} />
          )}

          {activeSection === 'education' && (
            <EducationView lang={lang} isDark={isDark} />
          )}

          {activeSection === 'news' && (
            <NewsView lang={lang} onOpenEventInTimeline={handleOpenEventInTimeline} />
          )}

          {activeSection === 'map' && <MapView lang={lang} isDark={isDark} />}

          {activeSection === 'compare' && <CompareView lang={lang} />}

          {activeSection === 'quiz' && <QuizView lang={lang} />}

          {activeSection === 'story' && (
            <StoryView lang={lang} onOpenEventInTimeline={handleOpenEventInTimeline} />
          )}

          {activeSection === 'about' && (
            <AboutView lang={lang} onOpenEvent={handleOpenEventInTimeline} />
          )}
        </ErrorBoundary>
      </main>

      {/* Footer with Data Freshness Panel */}
      <footer className="border-t-4 border-[#003893] bg-white dark:bg-slate-950 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-5">
          {/* Data Freshness Panel */}
          <div className="border-b border-neutral-200 dark:border-slate-800 pb-4 space-y-2.5">
            <h3 className="text-xs font-semibold text-neutral-700 dark:text-slate-200">
              {lang === 'en' ? 'Data Source Freshness & Cache Status' : 'तथ्याङ्क स्रोत अद्यावधिक स्थिति'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-[11px]">
              {(freshnessEntries.length > 0
                ? freshnessEntries
                : [
                    { label: 'World Bank API', updatedAt: '', status: 'cached', url: 'https://data.worldbank.org/country/nepal' },
                    { label: 'IMF DataMapper', updatedAt: '', status: 'cached', url: 'https://www.imf.org/external/datamapper/profile/NPL' },
                    { label: 'ExchangeRate-API', updatedAt: '', status: 'cached', url: 'https://www.exchangerate-api.com' },
                    { label: 'REST Countries', updatedAt: '', status: 'cached', url: 'https://restcountries.com' },
                    { label: 'NewsData / GDELT', updatedAt: '', status: 'cached', url: 'https://www.gdeltproject.org' },
                  ]
              ).map((entry) => (
                <div
                  key={entry.label}
                  className="p-2.5 rounded-lg bg-neutral-50 dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 flex flex-col justify-between gap-1"
                >
                  <a
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#003893] dark:text-[#F2B705] hover:underline truncate"
                  >
                    {entry.label}
                  </a>
                  <span className="font-mono-tabular text-neutral-500 dark:text-slate-400">
                    {entry.updatedAt
                      ? new Date(entry.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : lang === 'en'
                      ? 'Ready on demand'
                      : 'आवश्यकताअनुसार'}
                    {entry.status === 'sample' ? ' (Sample)' : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500 dark:text-slate-400">
            <div className="space-y-1">
              <p className="font-semibold text-neutral-800 dark:text-slate-200">
                {UI_STRINGS.appFullTitle[lang]}
              </p>
              <p>{UI_STRINGS.sampleNotice[lang]}</p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigateTo('about')}
                className="hover:text-[#DC143C] dark:hover:text-[#F2B705] underline-offset-4 hover:underline cursor-pointer"
              >
                {lang === 'en' ? 'Data Sources & Limitations' : 'तथ्याङ्क स्रोत र सीमा'}
              </button>
              <button
                type="button"
                onClick={() => navigateTo('quiz')}
                className="hover:text-[#DC143C] dark:hover:text-[#F2B705] underline-offset-4 hover:underline cursor-pointer"
              >
                {lang === 'en' ? 'Take 10-Question Quiz' : 'प्रश्नोत्तरी खेल्नुहोस्'}
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
