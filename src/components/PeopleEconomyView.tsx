import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { Download, FileSpreadsheet, ExternalLink, RefreshCw, Sliders } from 'lucide-react';
import { fetchPeopleAndEconomyBundle } from '../services/worldBank.js';
import { fetchImfNepalOutlook } from '../services/imf.js';
import {
  Language,
  PROVINCE_ECONOMY_DATA,
} from '../data/economyData';
import {
  SAMPLE_POPULATION_PYRAMID,
  PROVINCE_PEOPLE_EDU_DATA,
} from '../data/extendedData';
import { NEPAL_PROVINCE_GEOMETRY } from '../data/nepalMapGeo';
import { StatCard } from './StatCard';
import { SkeletonCard, SkeletonStatsRow } from './SkeletonCard';
import { RemittanceSankey } from './RemittanceSankey';
import { downloadChartAsPng, downloadCSV } from '../utils/exportUtils';

interface PeopleEconomyViewProps {
  lang: Language;
  isDark: boolean;
}

type PovMapIndicator = 'povertyRatePct' | 'laborParticipationPct' | 'remittanceDependencyIdx';

export const PeopleEconomyView: React.FC<PeopleEconomyViewProps> = ({ lang, isDark }) => {
  const [wbData, setWbData] = useState<Awaited<ReturnType<typeof fetchPeopleAndEconomyBundle>> | null>(null);
  const [imfData, setImfData] = useState<Awaited<ReturnType<typeof fetchImfNepalOutlook>> | null>(null);
  const [loading, setLoading] = useState(true);

  // Typical Household Interactive sliders (Illustrative)
  const [agriIncome, setAgriIncome] = useState(25);
  const [wageIncome, setWageIncome] = useState(40);
  const [remitIncome, setRemitIncome] = useState(35);

  // Province map state
  const [provIndicator, setProvIndicator] = useState<PovMapIndicator>('povertyRatePct');
  const [selectedProvId, setSelectedProvId] = useState('bagmati');

  const pyramidRef = useRef<HTMLDivElement>(null);
  const sectorRef = useRef<HTMLDivElement>(null);
  const laborRef = useRef<HTMLDivElement>(null);
  const imfRef = useRef<HTMLDivElement>(null);
  const remTrendRef = useRef<HTMLDivElement>(null);
  const povertyRef = useRef<HTMLDivElement>(null);
  const householdRef = useRef<HTMLDivElement>(null);

  const loadAll = async () => {
    setLoading(true);
    const [wb, imf] = await Promise.all([
      fetchPeopleAndEconomyBundle(),
      fetchImfNepalOutlook(),
    ]);
    setWbData(wb);
    setImfData(imf);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const gridStroke = isDark ? '#1E293B' : '#E5E7EB';
  const tickFill = isDark ? '#94A3B8' : '#525252';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#003893',
    borderRadius: '0.5rem',
    fontSize: '12px',
  };

  // Diverging Population Pyramid data (Male negative, Female positive)
  const pyramidChartData = useMemo(
    () =>
      [...SAMPLE_POPULATION_PYRAMID].reverse().map((row) => ({
        ageGroup: row.ageGroup,
        male: -row.malePct,
        female: row.femalePct,
        maleAbs: row.malePct,
      })),
    []
  );

  // Employment by sector combined series (skipping years where any is null)
  const sectorSeries = useMemo(() => {
    if (!wbData) return [];
    const years = Array.from(
      new Set([
        ...wbData.agr.series.map((d: { year: number }) => d.year),
        ...wbData.ind.series.map((d: { year: number }) => d.year),
        ...wbData.srv.series.map((d: { year: number }) => d.year),
      ])
    )
      .filter((y) => y >= 2005)
      .sort((a, b) => a - b);

    return years
      .map((year) => {
        const a = wbData.agr.series.find((d: { year: number }) => d.year === year)?.value ?? null;
        const i = wbData.ind.series.find((d: { year: number }) => d.year === year)?.value ?? null;
        const s = wbData.srv.series.find((d: { year: number }) => d.year === year)?.value ?? null;
        if (a === null || i === null || s === null) return null;
        return {
          year,
          agriculture: Number(a.toFixed(1)),
          industry: Number(i.toFixed(1)),
          services: Number(s.toFixed(1)),
        };
      })
      .filter(Boolean) as Array<{ year: number; agriculture: number; industry: number; services: number }>;
  }, [wbData]);

  // Labor force & unemployment combined series
  const laborSeries = useMemo(() => {
    if (!wbData) return [];
    const years = Array.from(
      new Set([
        ...wbData.labor.series.map((d: { year: number }) => d.year),
        ...wbData.unemp.series.map((d: { year: number }) => d.year),
      ])
    )
      .filter((y) => y >= 2008)
      .sort((a, b) => a - b);

    return years.map((year) => {
      const l = wbData.labor.series.find((d: { year: number }) => d.year === year)?.value ?? null;
      const u = wbData.unemp.series.find((d: { year: number }) => d.year === year)?.value ?? null;
      return {
        year,
        laborForceM: l !== null ? Number((l / 1_000_000).toFixed(2)) : null,
        unemploymentPct: u !== null ? Number(u.toFixed(1)) : null,
      };
    });
  }, [wbData]);

  // IMF historical vs forecast split lines (with overlap on last historical year for continuity)
  const imfChartSeries = useMemo(() => {
    if (!imfData) return [];
    const rows = imfData.series;
    const lastHistIdx = rows.reduce((acc: number, r: { isForecast: boolean }, i: number) => (!r.isForecast ? i : acc), -1);

    return rows.map((r: { year: number; gdpGrowth: number | null; govDebtPctGdp: number | null; isForecast: boolean }, i: number) => ({
      year: r.year,
      gdpHist: !r.isForecast ? r.gdpGrowth : null,
      gdpForecast: r.isForecast || i === lastHistIdx ? r.gdpGrowth : null,
      debtHist: !r.isForecast ? r.govDebtPctGdp : null,
      debtForecast: r.isForecast || i === lastHistIdx ? r.govDebtPctGdp : null,
      isForecast: r.isForecast,
    }));
  }, [imfData]);

  // Typical Household interactive breakdown (Illustrative)
  const householdData = useMemo(() => {
    const total = Math.max(agriIncome + wageIncome + remitIncome, 1);
    const aShare = Math.round((agriIncome / total) * 100);
    const wShare = Math.round((wageIncome / total) * 100);
    const rShare = Math.max(0, 100 - aShare - wShare);

    // Illustrative allocation modeled by income mix
    const foodHousing = Math.round(38 + (aShare * 0.22) + (wShare * 0.1));
    const educationHealth = Math.round(14 + (wShare * 0.16) + (rShare * 0.14));
    const importedGoods = Math.round(12 + (rShare * 0.34));
    const savingsInvest = Math.max(5, 100 - foodHousing - educationHealth - importedGoods);

    return {
      shares: { aShare, wShare, rShare },
      bars: [
        { category: lang === 'en' ? 'Food & Shelter' : 'खाद्यान्न र आवास', pct: foodHousing, fill: '#003893' },
        { category: lang === 'en' ? 'Education & Health' : 'शिक्षा र स्वास्थ्य', pct: educationHealth, fill: '#F2B705' },
        { category: lang === 'en' ? 'Imported Goods' : 'आयातित वस्तु', pct: importedGoods, fill: '#DC143C' },
        { category: lang === 'en' ? 'Savings & Micro-Asset' : 'बचत र लगानी', pct: savingsInvest, fill: '#475569' },
      ],
    };
  }, [agriIncome, wageIncome, remitIncome, lang]);

  // Provincial choropleth values
  const getProvVal = (provId: string) => {
    const pe = PROVINCE_PEOPLE_EDU_DATA.find((p) => p.id === provId)!;
    const ec = PROVINCE_ECONOMY_DATA.find((p) => p.id === provId)!;
    if (provIndicator === 'povertyRatePct') return pe.povertyRatePct;
    if (provIndicator === 'laborParticipationPct') return pe.laborParticipationPct;
    return ec.remittanceDependencyIdx;
  };

  const getMapFill = (val: number, min: number, max: number) => {
    const ratio = max === min ? 0.5 : (val - min) / (max - min);
    if (provIndicator === 'povertyRatePct') {
      if (ratio >= 0.75) return '#DC143C';
      if (ratio >= 0.5) return '#E14764';
      if (ratio >= 0.25) return '#F08CA0';
      return isDark ? '#334155' : '#FDE2E7';
    }
    if (ratio >= 0.75) return '#003893';
    if (ratio >= 0.5) return '#2558B0';
    if (ratio >= 0.25) return '#648ED0';
    return isDark ? '#1E293B' : '#DBEAFE';
  };

  const provVals = PROVINCE_ECONOMY_DATA.map((p) => getProvVal(p.id));
  const minProv = Math.min(...provVals);
  const maxProv = Math.max(...provVals);

  const remLatest = wbData?.rem.latestValue ? Number(wbData.rem.latestValue.toFixed(1)) : 25.5;
  const gaugeAngle = Math.min(180, Math.max(0, (remLatest / 40) * 180));

  return (
    <section aria-labelledby="people-heading" className="space-y-10">
      {/* Header */}
      <div className="border-b border-neutral-200 dark:border-slate-800 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-slate-400">
            <span>
              {lang === 'en'
                ? 'Demographics, Labor, Remittances & Poverty · World Bank & IMF'
                : 'जनसंख्या, श्रम, विप्रेषण र गरिबी · विश्व बैंक र आईएमएफ'}
            </span>
            {(wbData?.pop.isSampleFallback || imfData?.isSampleFallback) && (
              <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 font-medium">
                {lang === 'en' ? 'Using sample data' : 'नमूना तथ्याङ्क'}
              </span>
            )}
          </div>
          <h2 id="people-heading" className="text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white mt-1">
            {lang === 'en' ? 'People & Economy of Nepal' : 'नेपालका जनता र अर्थतन्त्र'}
          </h2>
        </div>

        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#003893] text-[#003893] dark:text-[#F2B705] dark:border-[#F2B705]/60 hover:bg-neutral-100 dark:hover:bg-slate-800 cursor-pointer self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{lang === 'en' ? 'Refresh Series' : 'तथ्याङ्क अद्यावधिक'}</span>
        </button>
      </div>

      {/* Animated KPI Cards */}
      {loading || !wbData ? (
        <SkeletonStatsRow />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label={lang === 'en' ? 'Total Population' : 'कुल जनसंख्या'}
            valueText={`${(wbData.pop.latestValue / 1_000_000).toFixed(2)}M`}
            numericTarget={Number((wbData.pop.latestValue / 1_000_000).toFixed(2))}
            suffix="M"
            subtext={`${lang === 'en' ? 'Latest available year:' : 'उपलब्ध पछिल्लो वर्ष:'} ${wbData.pop.latestYear}`}
            sourceName="World Bank"
          />
          <StatCard
            label={lang === 'en' ? 'Total Labor Force' : 'कुल श्रमशक्ति'}
            valueText={`${(wbData.labor.latestValue / 1_000_000).toFixed(2)}M`}
            numericTarget={Number((wbData.labor.latestValue / 1_000_000).toFixed(2))}
            suffix="M"
            subtext={`${lang === 'en' ? 'Latest available year:' : 'उपलब्ध पछिल्लो वर्ष:'} ${wbData.labor.latestYear}`}
            sourceName="World Bank"
            delay={0.05}
          />
          <StatCard
            label={lang === 'en' ? 'Unemployment Rate' : 'बेरोजगारी दर'}
            valueText={`${wbData.unemp.latestValue.toFixed(1)}%`}
            numericTarget={Number(wbData.unemp.latestValue.toFixed(1))}
            suffix="%"
            subtext={`${lang === 'en' ? 'Latest available year:' : 'उपलब्ध पछिल्लो वर्ष:'} ${wbData.unemp.latestYear}`}
            sourceName="World Bank (ILO est.)"
            delay={0.1}
          />
          <StatCard
            label={lang === 'en' ? 'Remittances (% of GDP)' : 'विप्रेषण (जीडीपीको %)'}
            valueText={`${remLatest}%`}
            numericTarget={remLatest}
            suffix="%"
            subtext={`${lang === 'en' ? 'Latest available year:' : 'उपलब्ध पछिल्लो वर्ष:'} ${wbData.rem.latestYear}`}
            sourceName="World Bank"
            delay={0.15}
          />
        </div>
      )}

      {/* Row 1: Population Pyramid + Employment by Sector Stacked Area */}
      {loading || !wbData ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard heightClass="h-80" />
          <SkeletonCard heightClass="h-80" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Population Pyramid */}
          <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-slate-400">
                  <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 font-medium">
                    {lang === 'en' ? 'Using sample data' : 'नमूना तथ्याङ्क'}
                  </span>
                  <span>{lang === 'en' ? 'Age & Sex Structure' : 'उमेर र लिङ्ग संरचना'}</span>
                </div>
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-1">
                  {lang === 'en' ? 'Population Pyramid (% of Total)' : 'जनसंख्या पिरामिड (कुल %)'}
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => downloadChartAsPng(pyramidRef.current, 'nepal-population-pyramid.png', isDark)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadCSV(
                      'nepal-population-pyramid-sample.csv',
                      ['Age Group', 'Male (%)', 'Female (%)'],
                      SAMPLE_POPULATION_PYRAMID.map((r) => [r.ageGroup, r.malePct, r.femalePct])
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CSV</span>
                </button>
              </div>
            </div>

            <div ref={pyramidRef} className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={pyramidChartData}
                  layout="vertical"
                  stackOffset="sign"
                  margin={{ top: 5, right: 16, left: 4, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis
                    type="number"
                    domain={[-12, 12]}
                    tickFormatter={(v) => `${Math.abs(v)}%`}
                    tick={{ fill: tickFill, fontSize: 11 }}
                  />
                  <YAxis type="category" dataKey="ageGroup" width={48} tick={{ fill: tickFill, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v: unknown, name: unknown) => [`${Math.abs(Number(v))}%`, String(name)]}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <ReferenceLine x={0} stroke={tickFill} />
                  <Bar
                    dataKey="male"
                    name={lang === 'en' ? 'Male (%)' : 'पुरुष (%)'}
                    stackId="pop"
                    fill="#003893"
                    radius={[3, 0, 0, 3]}
                  />
                  <Bar
                    dataKey="female"
                    name={lang === 'en' ? 'Female (%)' : 'महिला (%)'}
                    stackId="pop"
                    fill="#DC143C"
                    radius={[0, 3, 3, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-slate-400 flex justify-between">
              <span>Source: NSO Census Sample Structure</span>
              <span>{lang === 'en' ? 'Latest available year: 2021' : 'पछिल्लो वर्ष: २०२१'}</span>
            </div>
          </div>

          {/* Employment by Sector Stacked Area */}
          <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs text-neutral-500 dark:text-slate-400">
                  {lang === 'en' ? 'Latest available year:' : 'उपलब्ध पछिल्लो वर्ष:'} {wbData.agr.latestYear}
                </p>
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-0.5">
                  {lang === 'en' ? 'Employment by Sector (% Stacked)' : 'क्षेत्रअनुसार रोजगारी (%)'}
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => downloadChartAsPng(sectorRef.current, 'nepal-employment-sectors.png', isDark)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadCSV(
                      'nepal-employment-by-sector.csv',
                      ['Year', 'Agriculture (%)', 'Industry (%)', 'Services (%)'],
                      sectorSeries.map((r) => [r.year, r.agriculture, r.industry, r.services])
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CSV</span>
                </button>
              </div>
            </div>

            <div ref={sectorRef} className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sectorSeries} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="year" tick={{ fill: tickFill, fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: tickFill, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="agriculture"
                    stackId="1"
                    name={lang === 'en' ? 'Agriculture' : 'कृषि'}
                    stroke="#B45309"
                    fill="#F2B705"
                    fillOpacity={0.75}
                  />
                  <Area
                    type="monotone"
                    dataKey="industry"
                    stackId="1"
                    name={lang === 'en' ? 'Industry' : 'उद्योग'}
                    stroke="#003893"
                    fill="#003893"
                    fillOpacity={0.75}
                  />
                  <Area
                    type="monotone"
                    dataKey="services"
                    stackId="1"
                    name={lang === 'en' ? 'Services' : 'सेवा'}
                    stroke="#DC143C"
                    fill="#DC143C"
                    fillOpacity={0.78}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-slate-400 flex flex-wrap justify-between gap-2">
              <a href={wbData.agr.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#003893] dark:text-[#F2B705] hover:underline">
                <span>Source: {wbData.agr.sourceName}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <span>{lang === 'en' ? 'Last updated:' : 'अद्यावधिक:'} {new Date(wbData.agr.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* Row 2: Labor & Unemployment with Event Markers + IMF Forecast Dashed Line */}
      {!loading && wbData && imfData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs text-neutral-500 dark:text-slate-400">
                  {lang === 'en' ? 'Latest available year:' : 'उपलब्ध पछिल्लो वर्ष:'} {wbData.labor.latestYear} · {lang === 'en' ? 'Event markers: 2015, 2020, 2022' : 'घटना चिन्ह: २०१५, २०२०, २०२२'}
                </p>
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-0.5">
                  {lang === 'en' ? 'Labor Force (M) & Unemployment (%)' : 'श्रमशक्ति (लाख/दशलक्ष) र बेरोजगारी (%)'}
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => downloadChartAsPng(laborRef.current, 'nepal-labor-unemployment.png', isDark)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadCSV(
                      'nepal-labor-unemployment.csv',
                      ['Year', 'Labor Force (Millions)', 'Unemployment (%)'],
                      laborSeries.map((r) => [r.year, r.laborForceM ?? '', r.unemploymentPct ?? ''])
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CSV</span>
                </button>
              </div>
            </div>

            <div ref={laborRef} className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={laborSeries} margin={{ top: 18, right: 12, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="year" tick={{ fill: tickFill, fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={{ fill: tickFill, fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fill: tickFill, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <ReferenceLine yAxisId="left" x={2015} stroke="#DC143C" strokeDasharray="4 4" label={{ value: '2015 Quake', position: 'top', fontSize: 10, fill: '#DC143C' }} />
                  <ReferenceLine yAxisId="left" x={2020} stroke="#DC143C" strokeDasharray="4 4" label={{ value: '2020 COVID', position: 'top', fontSize: 10, fill: '#DC143C' }} />
                  <ReferenceLine yAxisId="left" x={2022} stroke="#003893" strokeDasharray="4 4" label={{ value: '2022 Forex', position: 'top', fontSize: 10, fill: isDark ? '#F2B705' : '#003893' }} />
                  <Bar
                    yAxisId="left"
                    dataKey="laborForceM"
                    name={lang === 'en' ? 'Labor Force (M)' : 'श्रमशक्ति (M)'}
                    fill="#003893"
                    radius={[3, 3, 0, 0]}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="unemploymentPct"
                    name={lang === 'en' ? 'Unemployment (%)' : 'बेरोजगारी (%)'}
                    stroke="#DC143C"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    connectNulls={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-slate-400 flex flex-wrap justify-between gap-2">
              <a href={wbData.labor.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#003893] dark:text-[#F2B705] hover:underline">
                <span>Source: {wbData.labor.sourceName}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <span>{lang === 'en' ? 'Last updated:' : 'अद्यावधिक:'} {new Date(wbData.labor.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>

          {/* IMF GDP Growth & Gov Debt Forecast */}
          <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-slate-400">
                  <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-[#003893] dark:text-[#F2B705] font-medium">
                    {lang === 'en' ? 'Dashed = IMF Forecast' : 'ड्यास रेखा = आईएमएफ प्रक्षेपण'}
                  </span>
                  {imfData.isSampleFallback && (
                    <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 font-medium">
                      {lang === 'en' ? 'Using sample data' : 'नमूना तथ्याङ्क'}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-1">
                  {lang === 'en' ? 'IMF Outlook: GDP Growth & Public Debt (%)' : 'आईएमएफ प्रक्षेपण: जीडीपी वृद्धि र सरकारी ऋण (%)'}
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => downloadChartAsPng(imfRef.current, 'nepal-imf-forecast.png', isDark)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadCSV(
                      'nepal-imf-outlook.csv',
                      ['Year', 'Type', 'GDP Growth (%)', 'Gov Debt (% of GDP)'],
                      imfData.series.map((r: { year: number; isForecast: boolean; gdpGrowth: number | null; govDebtPctGdp: number | null }) => [
                        r.year,
                        r.isForecast ? 'Forecast' : 'Historical',
                        r.gdpGrowth ?? '',
                        r.govDebtPctGdp ?? '',
                      ])
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CSV</span>
                </button>
              </div>
            </div>

            <div ref={imfRef} className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={imfChartSeries} margin={{ top: 18, right: 12, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="year" tick={{ fill: tickFill, fontSize: 11 }} />
                  <YAxis tick={{ fill: tickFill, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line
                    type="monotone"
                    dataKey="gdpHist"
                    name={lang === 'en' ? 'GDP Growth %' : 'जीडीपी वृद्धि %'}
                    stroke="#DC143C"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="gdpForecast"
                    name={lang === 'en' ? 'GDP Growth (Forecast)' : 'जीडीपी वृद्धि (प्रक्षेपण)'}
                    stroke="#DC143C"
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="debtHist"
                    name={lang === 'en' ? 'Gov Debt % GDP' : 'सरकारी ऋण %'}
                    stroke="#003893"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="debtForecast"
                    name={lang === 'en' ? 'Gov Debt (Forecast)' : 'सरकारी ऋण (प्रक्षेपण)'}
                    stroke="#003893"
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-slate-400 flex flex-wrap justify-between gap-2">
              <a href={imfData.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#003893] dark:text-[#F2B705] hover:underline">
                <span>Source: {imfData.sourceName}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <span>{lang === 'en' ? 'Last updated:' : 'अद्यावधिक:'} {new Date(imfData.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* Row 3: Remittance Dependence Gauge + Trend Line */}
      {!loading && wbData && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs text-neutral-500 dark:text-slate-400">
                {lang === 'en' ? 'Latest available year:' : 'उपलब्ध पछिल्लो वर्ष:'} {wbData.rem.latestYear}
              </p>
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-0.5">
                {lang === 'en' ? 'Remittance Dependence Gauge' : 'विप्रेषण निर्भरता मापन'}
              </h3>
            </div>

            <div className="flex flex-col items-center justify-center py-2">
              <svg viewBox="0 0 220 130" className="w-56 h-32" role="img" aria-label={`Remittances ${remLatest}% of GDP`}>
                <path
                  d="M 20 110 A 90 90 0 0 1 200 110"
                  fill="none"
                  stroke={isDark ? '#1E293B' : '#E5E7EB'}
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <path
                  d="M 20 110 A 90 90 0 0 1 200 110"
                  fill="none"
                  stroke="#DC143C"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeDasharray={`${(gaugeAngle / 180) * 283} 283`}
                />
                <text
                  x="110"
                  y="95"
                  textAnchor="middle"
                  fontSize="26"
                  fontWeight="700"
                  fontFamily="monospace"
                  fill={isDark ? '#FFFFFF' : '#111827'}
                >
                  {remLatest}%
                </text>
                <text
                  x="110"
                  y="115"
                  textAnchor="middle"
                  fontSize="11"
                  fill={isDark ? '#94A3B8' : '#6B7280'}
                >
                  {lang === 'en' ? 'of GDP (0–40% scale)' : 'जीडीपीको % (०–४०%)'}
                </text>
              </svg>
            </div>

            <p className="text-xs text-neutral-600 dark:text-slate-300 leading-relaxed">
              {lang === 'en'
                ? 'Nepal ranks among the top countries globally in remittances relative to GDP, cushioning foreign reserves while amplifying import demand.'
                : 'जीडीपीको अनुपातमा विप्रेषण भित्र्याउने विश्वका शीर्ष मुलुकमा नेपाल पर्दछ।'}
            </p>
          </div>

          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs text-neutral-500 dark:text-slate-400">
                  {lang === 'en' ? 'Latest available year:' : 'उपलब्ध पछिल्लो वर्ष:'} {wbData.rem.latestYear}
                </p>
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-0.5">
                  {lang === 'en' ? 'Remittances (% of GDP) Long-Term Trend' : 'विप्रेषण (जीडीपीको %) दीर्घकालीन प्रवृत्ति'}
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => downloadChartAsPng(remTrendRef.current, 'nepal-remittance-trend.png', isDark)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadCSV(
                      'nepal-remittance-pct-gdp.csv',
                      ['Year', 'Remittances (% of GDP)'],
                      wbData.rem.series.map((r: { year: number; value: number }) => [r.year, Number(r.value.toFixed(2))])
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CSV</span>
                </button>
              </div>
            </div>

            <div ref={remTrendRef} className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={wbData.rem.series} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="year" tick={{ fill: tickFill, fontSize: 11 }} />
                  <YAxis tick={{ fill: tickFill, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${Number(v).toFixed(1)}%`, 'Remittances']} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#003893"
                    fill="#003893"
                    fillOpacity={0.18}
                    strokeWidth={2.5}
                    connectNulls={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Remittance Sankey Flow (Labeled Illustrative) */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-amber-800 dark:text-amber-300">
          {lang === 'en'
            ? 'Illustrative flow model — represents typical household distribution, not an official account.'
            : 'उदाहरणात्मक प्रवाह मोडेल — आधिकारिक राष्ट्रिय लेखा होइन।'}
        </div>
        <RemittanceSankey lang={lang} isDark={isDark} />
      </div>

      {/* Row 4: Poverty Trend Line + Province-level Choropleth */}
      {!loading && wbData && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs text-neutral-500 dark:text-slate-400">
                  {lang === 'en' ? 'Latest available year:' : 'उपलब्ध पछिल्लो वर्ष:'} {wbData.pov.latestYear}
                </p>
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-0.5">
                  {lang === 'en' ? 'National Poverty Headcount (%)' : 'राष्ट्रिय गरिबी रेखामुनि जनसंख्या (%)'}
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => downloadChartAsPng(povertyRef.current, 'nepal-poverty-trend.png', isDark)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadCSV(
                      'nepal-poverty-headcount.csv',
                      ['Survey Year', 'Poverty Headcount (%)'],
                      wbData.pov.series.map((r: { year: number; value: number }) => [r.year, Number(r.value.toFixed(1))])
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CSV</span>
                </button>
              </div>
            </div>

            <div ref={povertyRef} className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={wbData.pov.series} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="year" tick={{ fill: tickFill, fontSize: 11 }} />
                  <YAxis domain={[0, 40]} tick={{ fill: tickFill, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${Number(v).toFixed(1)}%`, 'Poverty']} />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#DC143C"
                    strokeWidth={2.5}
                    dot={{ r: 5, fill: '#DC143C' }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-neutral-500 dark:text-slate-400">
              {lang === 'en'
                ? 'Only official living-standards survey years are plotted; missing intermediate years are skipped.'
                : 'आधिकारिक जीवनस्तर सर्वेक्षण वर्षहरू मात्र देखाइएको छ।'}
            </p>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-slate-400">
                  <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 font-medium">
                    {lang === 'en' ? 'Using sample data' : 'नमूना तथ्याङ्क'}
                  </span>
                  <span>{lang === 'en' ? 'Provincial Comparison' : 'प्रादेशिक तुलना'}</span>
                </div>
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-0.5">
                  {lang === 'en' ? 'Provincial Poverty & Labor Map' : 'प्रादेशिक गरिबी र श्रम नक्सा'}
                </h3>
              </div>

              <select
                aria-label={lang === 'en' ? 'Select province indicator' : 'प्रदेश सूचक छान्नुहोस्'}
                value={provIndicator}
                onChange={(e) => setProvIndicator(e.target.value as PovMapIndicator)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-neutral-50 dark:bg-slate-800 border border-neutral-200 dark:border-slate-700"
              >
                <option value="povertyRatePct">{lang === 'en' ? 'Poverty Rate (%)' : 'गरिबी दर (%)'}</option>
                <option value="laborParticipationPct">{lang === 'en' ? 'Labor Participation (%)' : 'श्रम सहभागिता (%)'}</option>
                <option value="remittanceDependencyIdx">{lang === 'en' ? 'Remittance Intensity (/100)' : 'विप्रेषण सघनता (/१००)'}</option>
              </select>
            </div>

            <svg viewBox="0 0 900 430" className="w-full h-auto rounded-lg bg-neutral-50 dark:bg-slate-950/60 border border-neutral-200 dark:border-slate-800">
              {NEPAL_PROVINCE_GEOMETRY.map((geo) => {
                const val = getProvVal(geo.id);
                const prov = PROVINCE_PEOPLE_EDU_DATA.find((p) => p.id === geo.id)!;
                const isSel = selectedProvId === geo.id;
                return (
                  <g
                    key={geo.id}
                    onClick={() => setSelectedProvId(geo.id)}
                    className="cursor-pointer"
                  >
                    <path
                      d={geo.path}
                      fill={getMapFill(val, minProv, maxProv)}
                      stroke={isSel ? '#F2B705' : '#FFFFFF'}
                      strokeWidth={isSel ? 3 : 1.5}
                    />
                    <text
                      x={geo.labelX}
                      y={geo.labelY - 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill={isDark ? '#F8FAFC' : '#111827'}
                    >
                      {prov.name[lang].replace(' Province', '').replace(' प्रदेश', '')}
                    </text>
                    <text
                      x={geo.labelX}
                      y={geo.labelY + 12}
                      textAnchor="middle"
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="700"
                      fill={isDark ? '#F8FAFC' : '#111827'}
                    >
                      {val}
                      {provIndicator === 'remittanceDependencyIdx' ? '/100' : '%'}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {/* Row 5: "Typical Household" Interactive Simulator (Illustrative) */}
      <div className="bg-white dark:bg-slate-900 border border-[#003893]/40 dark:border-slate-800 rounded-xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 dark:border-slate-800 pb-4">
          <div>
            <span className="inline-block px-2 py-0.5 text-[11px] font-medium rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300">
              {lang === 'en' ? 'Illustrative Household Model' : 'उदाहरणात्मक घरायसी मोडेल'}
            </span>
            <h3 className="text-lg sm:text-xl font-semibold text-neutral-900 dark:text-white mt-1">
              {lang === 'en'
                ? 'Typical Nepali Household: Income Mix vs. Spending Breakdown'
                : 'सामान्य नेपाली परिवार: आम्दानी स्रोत र खर्च विभाजन'}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => downloadChartAsPng(householdRef.current, 'nepal-household-illustrative.png', isDark)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PNG</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadCSV(
                  'nepal-household-illustrative.csv',
                  ['Spending Category', 'Illustrative Share (%)'],
                  householdData.bars.map((b) => [b.category, b.pct])
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CSV</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-4">
            {[
              {
                id: 'hh-agri',
                label: lang === 'en' ? 'Agriculture & Livestock' : 'कृषि तथा पशुपालन',
                val: agriIncome,
                share: householdData.shares.aShare,
                setter: setAgriIncome,
              },
              {
                id: 'hh-wage',
                label: lang === 'en' ? 'Domestic Wages & Business' : 'स्वदेशी ज्याला र व्यवसाय',
                val: wageIncome,
                share: householdData.shares.wShare,
                setter: setWageIncome,
              },
              {
                id: 'hh-remit',
                label: lang === 'en' ? 'Remittances' : 'विप्रेषण',
                val: remitIncome,
                share: householdData.shares.rShare,
                setter: setRemitIncome,
              },
            ].map((s) => (
              <div key={s.id} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <label htmlFor={s.id} className="flex items-center gap-1.5 text-neutral-800 dark:text-slate-200">
                    <Sliders className="w-3.5 h-3.5 text-[#003893] dark:text-[#F2B705]" aria-hidden="true" />
                    <span>{s.label}</span>
                  </label>
                  <span className="font-mono-tabular font-semibold text-[#DC143C] dark:text-[#F2B705]">
                    {s.share}%
                  </span>
                </div>
                <input
                  id={s.id}
                  type="range"
                  min={0}
                  max={100}
                  value={s.val}
                  onChange={(e) => s.setter(Number(e.target.value))}
                  className="w-full accent-[#DC143C] cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div ref={householdRef} className="lg:col-span-7 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={householdData.bars} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis type="number" domain={[0, 80]} tickFormatter={(v) => `${v}%`} tick={{ fill: tickFill, fontSize: 11 }} />
                <YAxis type="category" dataKey="category" width={140} tick={{ fill: tickFill, fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${v}%`, 'Illustrative Share']} />
                <Bar dataKey="pct" name={lang === 'en' ? 'Illustrative Share (%)' : 'अनुमानित हिस्सा (%)'} fill="#003893" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
};
