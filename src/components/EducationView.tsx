import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Download, FileSpreadsheet, ExternalLink, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  fetchEducationBundle,
  fetchRegionalEducationComparison,
} from '../services/worldBank.js';
import { Language } from '../data/economyData';
import {
  EDUCATION_FACT_CARDS,
  PROVINCE_PEOPLE_EDU_DATA,
} from '../data/extendedData';
import { NEPAL_PROVINCE_GEOMETRY } from '../data/nepalMapGeo';
import { SkeletonCard, SkeletonStatsRow } from './SkeletonCard';
import { GlossaryTerm } from './GlossaryTerm';
import { downloadChartAsPng, downloadCSV } from '../utils/exportUtils';

interface EducationViewProps {
  lang: Language;
  isDark: boolean;
}

type EduMapIndicator = 'adultLiteracyPct' | 'secondaryEnrollmentPct' | 'schoolInfraIdx';

export const EducationView: React.FC<EducationViewProps> = ({ lang, isDark }) => {
  const [eduData, setEduData] = useState<Awaited<ReturnType<typeof fetchEducationBundle>> | null>(null);
  const [regionalData, setRegionalData] = useState<Awaited<ReturnType<typeof fetchRegionalEducationComparison>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [eduMapInd, setEduMapInd] = useState<EduMapIndicator>('adultLiteracyPct');
  const [selectedProvId, setSelectedProvId] = useState('bagmati');
  const [factIndex, setFactIndex] = useState(0);
  const [scatterMetric, setScatterMetric] = useState<'secondary' | 'literacy'>('secondary');

  const litChartRef = useRef<HTMLDivElement>(null);
  const regionalChartRef = useRef<HTMLDivElement>(null);
  const scatterChartRef = useRef<HTMLDivElement>(null);

  const loadEducation = async () => {
    setLoading(true);
    const [edu, reg] = await Promise.all([
      fetchEducationBundle(),
      fetchRegionalEducationComparison(),
    ]);
    setEduData(edu);
    setRegionalData(reg);
    setLoading(false);
  };

  useEffect(() => {
    loadEducation();
  }, []);

  const gridStroke = isDark ? '#1E293B' : '#E5E7EB';
  const tickFill = isDark ? '#94A3B8' : '#525252';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#003893',
    borderRadius: '0.5rem',
    fontSize: '12px',
  };

  const latestLiteracy = eduData?.lit.latestValue ? Number(eduData.lit.latestValue.toFixed(1)) : 76.2;
  const ringRadius = 54;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - Math.min(100, Math.max(0, latestLiteracy)) / 100);

  const funnelSteps = useMemo(() => {
    if (!eduData) return [];
    const p = eduData.prm.latestValue ? Number(eduData.prm.latestValue.toFixed(1)) : 121.8;
    const s = eduData.sec.latestValue ? Number(eduData.sec.latestValue.toFixed(1)) : 83.7;
    const t = eduData.ter.latestValue ? Number(eduData.ter.latestValue.toFixed(1)) : 16.9;
    return [
      {
        level: lang === 'en' ? 'Primary Gross Enrollment' : 'प्राथमिक कुल भर्ना',
        val: p,
        year: eduData.prm.latestYear,
        widthPct: 100,
        color: '#003893',
      },
      {
        level: lang === 'en' ? 'Secondary Gross Enrollment' : 'माध्यमिक कुल भर्ना',
        val: s,
        year: eduData.sec.latestYear,
        widthPct: Math.min(92, Math.max(40, (s / Math.max(p, 100)) * 100)),
        color: '#F2B705',
      },
      {
        level: lang === 'en' ? 'Tertiary Gross Enrollment' : 'उच्च शिक्षा भर्ना',
        val: t,
        year: eduData.ter.latestYear,
        widthPct: Math.min(60, Math.max(22, (t / Math.max(p, 100)) * 100)),
        color: '#DC143C',
      },
    ];
  }, [eduData, lang]);

  // Scatter points pairing education metric vs GDP growth by matching year (skipping nulls)
  const scatterPoints = useMemo(() => {
    if (!eduData) return [];
    const targetSeries = scatterMetric === 'secondary' ? eduData.sec.series : eduData.lit.series;
    return targetSeries
      .map((pt: { year: number; value: number }) => {
        const g = eduData.gdp.series.find((x: { year: number }) => x.year === pt.year)?.value ?? null;
        if (g === null) return null;
        return {
          year: pt.year,
          x: Number(pt.value.toFixed(1)),
          y: Number(g.toFixed(1)),
        };
      })
      .filter(Boolean) as Array<{ year: number; x: number; y: number }>;
  }, [eduData, scatterMetric]);

  const regionalChartItems = useMemo(() => {
    if (!regionalData) return [];
    return regionalData.items.map((item: {
      iso3: string;
      country: { en: string; ne: string };
      eduSpendingPctGdp: number | null;
      literacyPct: number | null;
      secondaryEnrPct: number | null;
      latestYear: number;
    }) => ({
      iso3: item.iso3,
      name: item.country[lang],
      spending: item.eduSpendingPctGdp,
      secondary: item.secondaryEnrPct,
      literacy: item.literacyPct,
      latestYear: item.latestYear,
    }));
  }, [regionalData, lang]);

  const provVals = PROVINCE_PEOPLE_EDU_DATA.map((p) => p[eduMapInd]);
  const minProv = Math.min(...provVals);
  const maxProv = Math.max(...provVals);

  const getEduMapFill = (val: number) => {
    const ratio = maxProv === minProv ? 0.5 : (val - minProv) / (maxProv - minProv);
    if (ratio >= 0.75) return '#003893';
    if (ratio >= 0.5) return '#2558B0';
    if (ratio >= 0.25) return '#648ED0';
    return isDark ? '#1E293B' : '#DBEAFE';
  };

  const activeFact = EDUCATION_FACT_CARDS[factIndex];

  return (
    <section aria-labelledby="education-heading" className="space-y-10">
      {/* Header */}
      <div className="border-b border-neutral-200 dark:border-slate-800 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-slate-400">
            <span>
              {lang === 'en'
                ? 'Human Capital, Literacy & SAARC Comparison · World Bank'
                : 'मानव पूँजी, साक्षरता र दक्षिण एसियाली तुलना · विश्व बैंक'}
            </span>
            {(eduData?.lit.isSampleFallback || regionalData?.isSampleFallback) && (
              <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 font-medium">
                {lang === 'en' ? 'Using sample data' : 'नमूना तथ्याङ्क'}
              </span>
            )}
          </div>
          <h2 id="education-heading" className="text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white mt-1">
            {lang === 'en' ? 'Education & Human Capital in Nepal' : 'नेपालमा शिक्षा र मानव पूँजी'}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-slate-300 mt-1.5">
            {lang === 'en' ? 'Key terms: ' : 'मुख्य शब्दावली: '}
            <GlossaryTerm termKey="literacy rate" lang={lang} />
            <span className="mx-1.5">·</span>
            <GlossaryTerm termKey="gross enrollment ratio" lang={lang} />
            <span className="mx-1.5">·</span>
            <GlossaryTerm termKey="education spending" lang={lang} />
          </p>
        </div>

        <button
          type="button"
          onClick={loadEducation}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#003893] text-[#003893] dark:text-[#F2B705] dark:border-[#F2B705]/60 hover:bg-neutral-100 dark:hover:bg-slate-800 cursor-pointer self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{lang === 'en' ? 'Refresh Series' : 'तथ्याङ्क अद्यावधिक'}</span>
        </button>
      </div>

      {loading || !eduData || !regionalData ? (
        <div className="space-y-6">
          <SkeletonStatsRow />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SkeletonCard heightClass="h-80" />
            <SkeletonCard heightClass="h-80" />
          </div>
        </div>
      ) : (
        <>
          {/* Row 1: Literacy Progress Ring + Literacy Trend Line */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-6 flex flex-col items-center justify-between text-center space-y-4">
              <div>
                <p className="text-xs text-neutral-500 dark:text-slate-400">
                  {lang === 'en' ? 'Latest available year:' : 'उपलब्ध पछिल्लो वर्ष:'} {eduData.lit.latestYear}
                </p>
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-0.5">
                  {lang === 'en' ? 'Adult Literacy Progress' : 'वयस्क साक्षरता प्रगति'}
                </h3>
              </div>

              <svg viewBox="0 0 140 140" className="w-40 h-40" role="img" aria-label={`Literacy ${latestLiteracy}%`}>
                <circle
                  cx="70"
                  cy="70"
                  r={ringRadius}
                  fill="none"
                  stroke={isDark ? '#1E293B' : '#E5E7EB'}
                  strokeWidth="12"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={ringRadius}
                  fill="none"
                  stroke="#DC143C"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 70 70)"
                />
                <text
                  x="70"
                  y="73"
                  textAnchor="middle"
                  fontSize="22"
                  fontWeight="700"
                  fontFamily="monospace"
                  fill={isDark ? '#FFFFFF' : '#111827'}
                >
                  {latestLiteracy}%
                </text>
                <text
                  x="70"
                  y="90"
                  textAnchor="middle"
                  fontSize="10"
                  fill={isDark ? '#94A3B8' : '#6B7280'}
                >
                  {lang === 'en' ? 'Age 15+' : '१५ वर्ष माथि'}
                </text>
              </svg>

              <a
                href={eduData.lit.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#003893] dark:text-[#F2B705] hover:underline"
              >
                <span>Source: {eduData.lit.sourceName}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>

            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-neutral-500 dark:text-slate-400">
                    {lang === 'en' ? 'Latest available year:' : 'उपलब्ध पछिल्लो वर्ष:'} {eduData.lit.latestYear}
                  </p>
                  <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-0.5">
                    {lang === 'en' ? 'Adult Literacy Rate Over Time (%)' : 'समयअनुसार वयस्क साक्षरता दर (%)'}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => downloadChartAsPng(litChartRef.current, 'nepal-literacy-trend.png', isDark)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCSV(
                        'nepal-adult-literacy.csv',
                        ['Year', 'Adult Literacy (%)'],
                        eduData.lit.series.map((r: { year: number; value: number }) => [r.year, Number(r.value.toFixed(1))])
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              <div ref={litChartRef} className="w-full h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={eduData.lit.series} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="year" tick={{ fill: tickFill, fontSize: 11 }} />
                    <YAxis domain={[30, 100]} tick={{ fill: tickFill, fontSize: 11 }} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${Number(v).toFixed(1)}%`, 'Literacy']} />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#003893"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#DC143C' }}
                      connectNulls={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Row 2: Enrollment Funnel + Regional South Asia Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Enrollment Funnel */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
              <div>
                <p className="text-xs text-neutral-500 dark:text-slate-400">
                  {lang === 'en' ? 'Primary → Secondary → Tertiary' : 'प्राथमिक → माध्यमिक → उच्च शिक्षा'}
                </p>
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-0.5">
                  {lang === 'en' ? 'Education Enrollment Funnel (GER %)' : 'शैक्षिक भर्ना सोली (GER %)'}
                </h3>
              </div>

              <div className="space-y-4 py-2">
                {funnelSteps.map((step) => (
                  <div key={step.level} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-neutral-800 dark:text-slate-200">{step.level}</span>
                      <span className="font-mono-tabular text-neutral-500 dark:text-slate-400">
                        {step.val}% ({step.year})
                      </span>
                    </div>
                    <div className="w-full flex justify-center">
                      <div
                        className="h-10 rounded-lg flex items-center justify-center text-xs font-mono-tabular font-semibold transition-all duration-300"
                        style={{
                          width: `${step.widthPct}%`,
                          backgroundColor: step.color,
                          color: step.color === '#F2B705' ? '#111827' : '#FFFFFF',
                        }}
                      >
                        {step.val}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-neutral-500 dark:text-slate-400">
                {lang === 'en'
                  ? 'Source: World Bank / UNESCO UIS · Gross enrollment can exceed 100% when over/under-age learners enroll.'
                  : 'स्रोत: विश्व बैंक · उमेर बाहिरका विद्यार्थी भर्ना हुँदा प्राथमिक GER १००% नाघ्न सक्छ।'}
              </p>
            </div>

            {/* Regional Comparison Bar Chart (NPL, IND, BGD, BTN, LKA, PAK) */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-neutral-500 dark:text-slate-400">
                    {lang === 'en'
                      ? 'South Asia Peer Comparison (NPL, IND, BGD, BTN, LKA, PAK)'
                      : 'दक्षिण एसियाली तुलना (नेपाल, भारत, बङ्गलादेश, भुटान, श्रीलङ्का, पाकिस्तान)'}
                  </p>
                  <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-0.5">
                    {lang === 'en'
                      ? 'Public Education Spending (% of GDP)'
                      : 'सार्वजनिक शिक्षा खर्च (जीडीपीको %)'}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => downloadChartAsPng(regionalChartRef.current, 'south-asia-edu-spending.png', isDark)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCSV(
                        'south-asia-education-comparison.csv',
                        ['ISO3', 'Country', 'Latest Year', 'Edu Spending (% GDP)', 'Secondary Enrollment (%)', 'Adult Literacy (%)'],
                        regionalChartItems.map((r: { iso3: string; name: string; latestYear: number; spending: number | null; secondary: number | null; literacy: number | null }) => [
                          r.iso3,
                          r.name,
                          r.latestYear,
                          r.spending ?? '',
                          r.secondary ?? '',
                          r.literacy ?? '',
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

              <div ref={regionalChartRef} className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={regionalChartItems} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="name" tick={{ fill: tickFill, fontSize: 11 }} />
                    <YAxis tick={{ fill: tickFill, fontSize: 11 }} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${v}% of GDP`, 'Spending']} />
                    <Bar dataKey="spending" name={lang === 'en' ? 'Education Spending (% GDP)' : 'शिक्षा खर्च (% जीडीपी)'} radius={[4, 4, 0, 0]}>
                      {regionalChartItems.map((entry: { iso3: string }, idx: number) => (
                        <Cell key={idx} fill={entry.iso3 === 'NPL' ? '#DC143C' : '#003893'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="text-[11px] text-neutral-500 dark:text-slate-400 flex flex-wrap justify-between gap-2">
                <a href={regionalData.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#003893] dark:text-[#F2B705] hover:underline">
                  <span>Source: {regionalData.sourceName}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <span>{lang === 'en' ? 'Last updated:' : 'अद्यावधिक:'} {new Date(regionalData.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Row 3: Scatter Plot (Education vs GDP Growth) + Province Education Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                    {lang === 'en' ? 'Education vs. GDP Growth' : 'शिक्षा र जीडीपी वृद्धि सहसम्बन्ध'}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-slate-400">
                    {lang === 'en' ? 'Each point represents a historical year' : 'प्रत्येक बिन्दु एक ऐतिहासिक वर्ष हो'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Scatter X metric"
                    value={scatterMetric}
                    onChange={(e) => setScatterMetric(e.target.value as 'secondary' | 'literacy')}
                    className="px-2 py-1 text-xs rounded border border-neutral-200 dark:border-slate-700 bg-neutral-50 dark:bg-slate-800"
                  >
                    <option value="secondary">{lang === 'en' ? 'Secondary Enr.' : 'माध्यमिक भर्ना'}</option>
                    <option value="literacy">{lang === 'en' ? 'Literacy %' : 'साक्षरता %'}</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => downloadChartAsPng(scatterChartRef.current, 'nepal-edu-vs-gdp-scatter.png', isDark)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded border border-neutral-200 dark:border-slate-700 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>PNG</span>
                  </button>
                </div>
              </div>

              <div ref={scatterChartRef} className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 14, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis
                      type="number"
                      dataKey="x"
                      name={scatterMetric === 'secondary' ? 'Secondary Enr. %' : 'Literacy %'}
                      tick={{ fill: tickFill, fontSize: 11 }}
                    />
                    <YAxis
                      type="number"
                      dataKey="y"
                      name="GDP Growth %"
                      tick={{ fill: tickFill, fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ strokeDasharray: '3 3' }}
                      formatter={(val: unknown, name: unknown) => [`${val}%`, String(name)]}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Scatter
                      name={lang === 'en' ? 'Yearly Observations' : 'वार्षिक अवलोकन'}
                      data={scatterPoints}
                      fill="#DC143C"
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Province-Level Education Map */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-slate-400">
                    <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 font-medium">
                      {lang === 'en' ? 'Using sample data' : 'नमूना तथ्याङ्क'}
                    </span>
                    <span>{lang === 'en' ? 'Provincial Education Indicators' : 'प्रादेशिक शैक्षिक सूचक'}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mt-0.5">
                    {lang === 'en' ? 'Province-Level Education Map' : 'प्रदेशगत शिक्षा नक्सा'}
                  </h3>
                </div>

                <select
                  aria-label="Provincial education indicator"
                  value={eduMapInd}
                  onChange={(e) => setEduMapInd(e.target.value as EduMapIndicator)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-neutral-50 dark:bg-slate-800 border border-neutral-200 dark:border-slate-700"
                >
                  <option value="adultLiteracyPct">{lang === 'en' ? 'Adult Literacy (%)' : 'वयस्क साक्षरता (%)'}</option>
                  <option value="secondaryEnrollmentPct">{lang === 'en' ? 'Secondary Enrollment (%)' : 'माध्यमिक भर्ना (%)'}</option>
                  <option value="schoolInfraIdx">{lang === 'en' ? 'School Infra Index (/100)' : 'विद्यालय पूर्वाधार सूचक (/१००)'}</option>
                </select>
              </div>

              <svg viewBox="0 0 900 430" className="w-full h-auto rounded-lg bg-neutral-50 dark:bg-slate-950/60 border border-neutral-200 dark:border-slate-800">
                {NEPAL_PROVINCE_GEOMETRY.map((geo) => {
                  const prov = PROVINCE_PEOPLE_EDU_DATA.find((p) => p.id === geo.id)!;
                  const val = prov[eduMapInd];
                  const isSel = selectedProvId === geo.id;
                  return (
                    <g key={geo.id} onClick={() => setSelectedProvId(geo.id)} className="cursor-pointer">
                      <path
                        d={geo.path}
                        fill={getEduMapFill(val)}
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
                        {eduMapInd === 'schoolInfraIdx' ? '/100' : '%'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Education Fact Carousel */}
          <div className="bg-white dark:bg-slate-900 border border-[#003893]/40 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-medium text-[#DC143C] dark:text-[#F2B705]">
                {activeFact.kicker[lang]} · <span className="font-mono-tabular">{activeFact.statValue}</span>
              </div>
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                {activeFact.headline[lang]}
              </h3>
              <p className="text-sm text-neutral-600 dark:text-slate-300 leading-relaxed">
                {activeFact.detail[lang]}
              </p>
              <a
                href={activeFact.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#003893] dark:text-[#F2B705] hover:underline"
              >
                <span>Source: {activeFact.sourceName}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setFactIndex((p) => (p - 1 + EDUCATION_FACT_CARDS.length) % EDUCATION_FACT_CARDS.length)}
                aria-label="Previous education fact"
                className="min-w-10 min-h-10 flex items-center justify-center rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono-tabular text-neutral-500">
                {factIndex + 1}/{EDUCATION_FACT_CARDS.length}
              </span>
              <button
                type="button"
                onClick={() => setFactIndex((p) => (p + 1) % EDUCATION_FACT_CARDS.length)}
                aria-label="Next education fact"
                className="min-w-10 min-h-10 flex items-center justify-center rounded-lg border border-neutral-200 dark:border-slate-700 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
};
