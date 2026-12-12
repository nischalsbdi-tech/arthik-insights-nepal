import React, { useRef, useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
} from 'recharts';
import { Download, FileSpreadsheet, Sliders } from 'lucide-react';
import {
  YEARLY_INDICATORS,
  INDICATOR_META,
  ECONOMY_EVENTS,
  GDP_BY_SECTOR,
  EXPORT_SHARE_COMPOSITION,
  REMITTANCE_SOURCE_COUNTRIES,
  IndicatorKey,
  Language,
} from '../data/economyData';
import { downloadChartAsPng, downloadCSV } from '../utils/exportUtils';
import { RemittanceSankey } from './RemittanceSankey';
import { GlossaryTerm } from './GlossaryTerm';

interface ChartsHubProps {
  lang: Language;
  isDark: boolean;
  selectedIndicator: IndicatorKey;
  onChangeIndicator: (ind: IndicatorKey) => void;
  onSelectEventFromChart?: (eventId: string) => void;
}

type CompositionTab = 'gdp' | 'exports' | 'remittances';

export const ChartsHub: React.FC<ChartsHubProps> = ({
  lang,
  isDark,
  selectedIndicator,
  onChangeIndicator,
  onSelectEventFromChart,
}) => {
  const [chartType, setChartType] = useState<'area' | 'line'>('area');
  const [showEventMarkers, setShowEventMarkers] = useState(true);
  const [compositionTab, setCompositionTab] = useState<CompositionTab>('gdp');
  const [remittanceShockPct, setRemittanceShockPct] = useState<number>(0);

  const mainChartRef = useRef<HTMLDivElement>(null);
  const tradeChartRef = useRef<HTMLDivElement>(null);
  const compositionChartRef = useRef<HTMLDivElement>(null);
  const whatIfChartRef = useRef<HTMLDivElement>(null);

  const meta = INDICATOR_META[selectedIndicator];
  const gridStroke = isDark ? '#1E293B' : '#E7E5E4';
  const axisTickColor = isDark ? '#94A3B8' : '#78716C';
  const tooltipBg = isDark ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = isDark ? '#334155' : '#E7E5E4';

  const chartEvents = useMemo(
    () => ECONOMY_EVENTS.filter((ev) => ev.year >= 2010 && ev.year <= 2024),
    []
  );

  const compositionData = useMemo(() => {
    if (compositionTab === 'gdp') return GDP_BY_SECTOR;
    if (compositionTab === 'exports') return EXPORT_SHARE_COMPOSITION;
    return REMITTANCE_SOURCE_COUNTRIES;
  }, [compositionTab]);

  // What-If Illustrative Model: impact of changing remittances on key macro buffers
  const whatIfData = useMemo(() => {
    const baseRemittanceBn = 1350; // Sample baseline NPR Billion
    const adjustedRemittance = Math.round(baseRemittanceBn * (1 + remittanceShockPct / 100));
    const baseImports = 1593;
    const adjustedImports = Math.round(baseImports * (1 + (remittanceShockPct * 0.55) / 100));
    const baseForexMonths = 10.5;
    const adjustedForexMonths = Number(
      Math.max(2.5, baseForexMonths + (remittanceShockPct / 10) * 1.1).toFixed(1)
    );

    return [
      {
        metric: lang === 'en' ? 'Remittance Inflow (NPR Bn)' : 'विप्रेषण आप्रवाह (अर्ब रु.)',
        Baseline: baseRemittanceBn,
        Simulated: adjustedRemittance,
      },
      {
        metric: lang === 'en' ? 'Import Demand (NPR Bn)' : 'आयात माग (अर्ब रु.)',
        Baseline: baseImports,
        Simulated: adjustedImports,
      },
      {
        metric: lang === 'en' ? 'Forex Reserve Buffer (×100 Index)' : 'सञ्चिति सूचकांक (×१००)',
        Baseline: Math.round(baseForexMonths * 100),
        Simulated: Math.round(adjustedForexMonths * 100),
      },
    ];
  }, [remittanceShockPct, lang]);

  const handleDownloadMainCsv = () => {
    downloadCSV(
      `nepal-${selectedIndicator}-sample.csv`,
      ['Gregorian Year', 'BS Fiscal Year', `${meta.label.en} (${meta.unit})`],
      YEARLY_INDICATORS.map((row) => [row.year, row.bsFiscalYear, row[selectedIndicator]])
    );
  };

  const handleDownloadTradeCsv = () => {
    downloadCSV(
      'nepal-trade-balance-sample.csv',
      ['Gregorian Year', 'BS Fiscal Year', 'Exports (NPR Bn)', 'Imports (NPR Bn)', 'Trade Deficit (NPR Bn)'],
      YEARLY_INDICATORS.map((r) => [r.year, r.bsFiscalYear, r.exports, r.imports, r.tradeDeficit])
    );
  };

  const handleDownloadCompositionCsv = () => {
    downloadCSV(
      `nepal-${compositionTab}-composition-sample.csv`,
      ['Category', 'Share (%)', 'Reference'],
      compositionData.map((d) => [d.name.en, d.value, d.sourceName])
    );
  };

  return (
    <section aria-labelledby="charts-heading" className="space-y-10">
      {/* Header */}
      <div className="border-b border-stone-200 dark:border-slate-800 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-stone-500 dark:text-slate-400">
            {lang === 'en'
              ? 'Multi-Chart Macroeconomic Explorer · Sample Data'
              : 'बहु-चार्ट समष्टिगत आर्थिक अन्वेषक · नमूना तथ्याङ्क'}
          </p>
          <h2 id="charts-heading" className="text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-slate-50 mt-1">
            {lang === 'en'
              ? 'Indicators, Event Markers, Trade & Remittance Flows'
              : 'सूचकहरू, घटना चिन्ह, व्यापार र विप्रेषण प्रवाह'}
          </h2>
        </div>

        <div className="text-xs text-stone-500 dark:text-slate-400">
          {lang === 'en' ? 'Key terms: ' : 'मुख्य शब्दावली: '}
          <GlossaryTerm termKey="trade deficit" lang={lang} />
          <span className="mx-1.5">·</span>
          <GlossaryTerm termKey="remittance" lang={lang} />
          <span className="mx-1.5">·</span>
          <GlossaryTerm termKey="inflation" lang={lang} />
        </div>
      </div>

      {/* 1. Indicator Switcher + Event-Marked Line/Area Chart */}
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg sm:text-xl font-semibold text-stone-900 dark:text-slate-50">
              {meta.label[lang]} ({meta.unit})
            </h3>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-slate-400">
              {meta.description[lang]} · {lang === 'en' ? 'Source:' : 'स्रोत:'} {meta.sourceName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="indicator-select" className="sr-only">
              {lang === 'en' ? 'Select indicator' : 'सूचक छान्नुहोस्'}
            </label>
            <select
              id="indicator-select"
              value={selectedIndicator}
              onChange={(e) => onChangeIndicator(e.target.value as IndicatorKey)}
              className="px-3 py-2 text-xs sm:text-sm font-medium rounded-lg bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              {(Object.keys(INDICATOR_META) as IndicatorKey[]).map((key) => (
                <option key={key} value={key}>
                  {INDICATOR_META[key].label[lang]}
                </option>
              ))}
            </select>

            <div className="flex items-center p-1 bg-stone-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setChartType('area')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  chartType === 'area'
                    ? 'bg-white dark:bg-slate-900 text-stone-900 dark:text-slate-50 shadow-sm'
                    : 'text-stone-600 dark:text-slate-400'
                }`}
              >
                {lang === 'en' ? 'Area' : 'क्षेत्र'}
              </button>
              <button
                type="button"
                onClick={() => setChartType('line')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  chartType === 'line'
                    ? 'bg-white dark:bg-slate-900 text-stone-900 dark:text-slate-50 shadow-sm'
                    : 'text-stone-600 dark:text-slate-400'
                }`}
              >
                {lang === 'en' ? 'Line' : 'रेखा'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowEventMarkers((prev) => !prev)}
              aria-pressed={showEventMarkers}
              className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                showEventMarkers
                  ? 'border-blue-700 text-blue-700 dark:border-sky-400 dark:text-sky-300 bg-blue-50/60 dark:bg-sky-950/40'
                  : 'border-stone-200 dark:border-slate-700 text-stone-600 dark:text-slate-300'
              }`}
            >
              {lang === 'en' ? 'Event Markers' : 'घटना चिन्ह'}
            </button>

            <button
              type="button"
              onClick={() =>
                downloadChartAsPng(mainChartRef.current, `nepal-${selectedIndicator}.png`, isDark)
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
              title="Download PNG"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PNG</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadMainCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
              title="Download CSV"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CSV</span>
            </button>
          </div>
        </div>

        <div ref={mainChartRef} className="w-full h-80 sm:h-96">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={YEARLY_INDICATORS} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="indicatorFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={meta.color} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={meta.color} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="year" tick={{ fill: axisTickColor, fontSize: 12 }} />
                <YAxis tick={{ fill: axisTickColor, fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown) => [`${value} ${meta.unit}`, meta.label[lang]]}
                  labelFormatter={(year) => {
                    const pt = YEARLY_INDICATORS.find((d) => d.year === Number(year));
                    return `${year} (BS ${pt?.bsFiscalYear ?? ''})`;
                  }}
                />
                {showEventMarkers &&
                  chartEvents.map((ev) => (
                    <ReferenceLine
                      key={ev.id}
                      x={ev.year}
                      stroke={isDark ? '#F87171' : '#B91C1C'}
                      strokeDasharray="4 4"
                      label={{
                        value: `${ev.year}`,
                        position: 'top',
                        fill: isDark ? '#FCA5A5' : '#B91C1C',
                        fontSize: 11,
                      }}
                    />
                  ))}
                <Area
                  type="monotone"
                  dataKey={selectedIndicator}
                  stroke={meta.color}
                  strokeWidth={2.5}
                  fill="url(#indicatorFill)"
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            ) : (
              <LineChart data={YEARLY_INDICATORS} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="year" tick={{ fill: axisTickColor, fontSize: 12 }} />
                <YAxis tick={{ fill: axisTickColor, fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown) => [`${value} ${meta.unit}`, meta.label[lang]]}
                />
                {showEventMarkers &&
                  chartEvents.map((ev) => (
                    <ReferenceLine
                      key={ev.id}
                      x={ev.year}
                      stroke={isDark ? '#F87171' : '#B91C1C'}
                      strokeDasharray="4 4"
                      label={{
                        value: `${ev.year}`,
                        position: 'top',
                        fill: isDark ? '#FCA5A5' : '#B91C1C',
                        fontSize: 11,
                      }}
                    />
                  ))}
                <Line
                  type="monotone"
                  dataKey={selectedIndicator}
                  stroke={meta.color}
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Event Legend Strip below chart */}
        {showEventMarkers && (
          <div className="pt-3 border-t border-stone-100 dark:border-slate-800 flex flex-wrap gap-2">
            {chartEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onSelectEventFromChart?.(ev.id)}
                className="text-xs px-2.5 py-1.5 rounded-md bg-stone-50 dark:bg-slate-800/80 border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-300 hover:border-blue-700 dark:hover:border-sky-400 transition-colors cursor-pointer"
              >
                <span className="font-mono-tabular font-semibold text-red-700 dark:text-red-400">
                  {ev.year}
                </span>{' '}
                · {ev.title[lang]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2. Bar/Column Chart (Trade Balance) + Pie/Donut Composition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Year-by-year Trade Bar Chart */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-stone-900 dark:text-slate-50">
                {lang === 'en'
                  ? 'Year-by-Year Merchandise Trade (Sample NPR Bn)'
                  : 'वार्षिक वस्तु व्यापार तुलना (नमूना अर्ब नेरु)'}
              </h3>
              <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
                {lang === 'en'
                  ? 'Comparing exports, imports, and widening trade deficit · NRB / Customs'
                  : 'निर्यात, आयात र व्यापार घाटाको तुलना · राष्ट्र बैंक / भन्सार'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadChartAsPng(tradeChartRef.current, 'nepal-trade-balance.png', isDark)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>PNG</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTradeCsv}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          <div ref={tradeChartRef} className="w-full h-72 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={YEARLY_INDICATORS} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="year" tick={{ fill: axisTickColor, fontSize: 11 }} />
                <YAxis tick={{ fill: axisTickColor, fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="exports"
                  name={lang === 'en' ? 'Exports' : 'निर्यात'}
                  fill="#003893"
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="imports"
                  name={lang === 'en' ? 'Imports' : 'आयात'}
                  fill="#F2B705"
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="tradeDeficit"
                  name={lang === 'en' ? 'Trade Deficit' : 'व्यापार घाटा'}
                  fill="#DC143C"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie/Donut Composition Chart */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold text-stone-900 dark:text-slate-50">
                {lang === 'en' ? 'Structural Composition (%)' : 'संरचनात्मक हिस्सा (%)'}
              </h3>
              <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
                {lang === 'en' ? 'Sample breakdown by share' : 'नमूना प्रतिशत विभाजन'}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  downloadChartAsPng(
                    compositionChartRef.current,
                    `nepal-${compositionTab}-composition.png`,
                    isDark
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>PNG</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCompositionCsv}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-800 rounded-lg">
            {(
              [
                ['gdp', { en: 'GDP Sector', ne: 'जीडीपी क्षेत्र' }],
                ['exports', { en: 'Export Share', ne: 'निर्यात हिस्सा' }],
                ['remittances', { en: 'Remittance Origin', ne: 'विप्रेषण स्रोत' }],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCompositionTab(key)}
                className={`flex-1 px-2 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                  compositionTab === key
                    ? 'bg-white dark:bg-slate-900 text-stone-900 dark:text-slate-50 shadow-sm'
                    : 'text-stone-600 dark:text-slate-400'
                }`}
              >
                {label[lang]}
              </button>
            ))}
          </div>

          <div ref={compositionChartRef} className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={compositionData.map((d) => ({ ...d, displayName: d.name[lang] }))}
                  dataKey="value"
                  nameKey="displayName"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {compositionData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown) => [`${value}%`, lang === 'en' ? 'Share' : 'हिस्सा']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="space-y-1.5 text-xs">
            {compositionData.map((item, idx) => (
              <li key={idx} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-stone-700 dark:text-slate-300 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.name[lang]}</span>
                </span>
                <span className="font-mono-tabular font-semibold text-stone-900 dark:text-slate-100 shrink-0">
                  {item.value}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 3. Sankey Flow Diagram of Remittances */}
      <RemittanceSankey lang={lang} isDark={isDark} />

      {/* 4. What-If Illustrative Simulator Slider */}
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-4">
          <div>
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
              {lang === 'en'
                ? 'Illustrative Estimate · Not a Forecast'
                : 'अनुमानित शैक्षिक मोडेल · आधिकारिक प्रक्षेपण होइन'}
            </p>
            <h3 className="text-lg sm:text-xl font-semibold text-stone-900 dark:text-slate-50 mt-0.5">
              {lang === 'en'
                ? 'What-If Simulator: Remittance Shock Explorer'
                : 'के-भए-के-हुन्छ मोडेल: विप्रेषण उतारचढाव प्रभाव'}
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setRemittanceShockPct(-20)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {lang === 'en' ? 'Test -20% Drop' : '-२०% गिरावट जाँच'}
            </button>
            <button
              type="button"
              onClick={() => setRemittanceShockPct(0)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {lang === 'en' ? 'Reset' : 'रिसेट'}
            </button>
            <button
              type="button"
              onClick={() =>
                downloadChartAsPng(whatIfChartRef.current, 'nepal-what-if-remittance.png', isDark)
              }
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PNG</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl bg-stone-50 dark:bg-slate-800/60 border border-stone-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between text-sm font-medium">
                <label htmlFor="what-if-slider" className="flex items-center gap-2 text-stone-800 dark:text-slate-100">
                  <Sliders className="w-4 h-4 text-blue-700 dark:text-sky-400" aria-hidden="true" />
                  <span>
                    {lang === 'en' ? 'Remittance Change:' : 'विप्रेषण परिवर्तन:'}
                  </span>
                </label>
                <span
                  className={`font-mono-tabular font-semibold ${
                    remittanceShockPct < 0
                      ? 'text-red-700 dark:text-red-400'
                      : remittanceShockPct > 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-stone-700 dark:text-slate-300'
                  }`}
                >
                  {remittanceShockPct > 0 ? `+${remittanceShockPct}%` : `${remittanceShockPct}%`}
                </span>
              </div>
              <input
                id="what-if-slider"
                type="range"
                min={-30}
                max={30}
                step={5}
                value={remittanceShockPct}
                onChange={(e) => setRemittanceShockPct(Number(e.target.value))}
                className="w-full accent-blue-700 dark:accent-sky-400 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono-tabular text-stone-400">
                <span>-30%</span>
                <span>0% (Baseline)</span>
                <span>+30%</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-stone-600 dark:text-slate-300">
              {lang === 'en'
                ? 'Because remittances fund roughly half of household import consumption and bolster foreign exchange reserves, a 20% drop sharply compresses reserve coverage and cools import demand.'
                : 'विप्रेषणले घरायसी आयात उपभोग र विदेशी मुद्रा सञ्चिति दुवैमा टेवा पुर्‍याउने हुँदा २०% गिरावटले सञ्चिति क्षमता र आयात माग दुवैमा प्रत्यक्ष असर पार्छ।'}
            </p>
          </div>

          <div ref={whatIfChartRef} className="lg:col-span-7 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={whatIfData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis type="number" tick={{ fill: axisTickColor, fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="metric"
                  width={150}
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="Baseline"
                  name={lang === 'en' ? 'Sample Baseline' : 'नमूना आधार'}
                  fill="#94A3B8"
                  radius={[0, 4, 4, 0]}
                />
                <Bar
                  dataKey="Simulated"
                  name={lang === 'en' ? 'Illustrative Estimate' : 'अनुमानित प्रभाव'}
                  fill={remittanceShockPct < 0 ? '#B91C1C' : '#1D4ED8'}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
};
