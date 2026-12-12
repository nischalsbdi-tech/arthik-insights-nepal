import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { MapPin, ArrowLeftRight } from 'lucide-react';
import {
  PROVINCE_ECONOMY_DATA,
  MAP_INDICATOR_META,
  MapIndicatorKey,
  Language,
} from '../data/economyData';
import { NEPAL_PROVINCE_GEOMETRY, BORDER_TRADE_POINTS } from '../data/nepalMapGeo';

interface MapViewProps {
  lang: Language;
  isDark: boolean;
}

function getChoroplethFill(value: number, min: number, max: number, isDark: boolean): string {
  const ratio = max === min ? 0.5 : (value - min) / (max - min);
  if (isDark) {
    if (ratio >= 0.8) return '#003893';
    if (ratio >= 0.6) return '#1B4FA3';
    if (ratio >= 0.4) return '#2F65B8';
    if (ratio >= 0.2) return '#1E3A5F';
    return '#1E293B';
  }
  if (ratio >= 0.8) return '#003893';
  if (ratio >= 0.6) return '#2558B0';
  if (ratio >= 0.4) return '#5C85CC';
  if (ratio >= 0.2) return '#9BB6E5';
  return '#DBEAFE';
}

export const MapView: React.FC<MapViewProps> = ({ lang, isDark }) => {
  const [mapIndicator, setMapIndicator] = useState<MapIndicatorKey>('gdpSharePct');
  const [selectedProvinceId, setSelectedProvinceId] = useState<string>('bagmati');
  const [showTradeRoutes, setShowTradeRoutes] = useState<boolean>(true);
  const [selectedBorderId, setSelectedBorderId] = useState<string>('birgunj');

  const meta = MAP_INDICATOR_META[mapIndicator];

  const { minVal, maxVal } = useMemo(() => {
    const vals = PROVINCE_ECONOMY_DATA.map((p) => p[mapIndicator]);
    return { minVal: Math.min(...vals), maxVal: Math.max(...vals) };
  }, [mapIndicator]);

  const activeProvince =
    PROVINCE_ECONOMY_DATA.find((p) => p.id === selectedProvinceId) ?? PROVINCE_ECONOMY_DATA[2];
  const activeBorder =
    BORDER_TRADE_POINTS.find((b) => b.id === selectedBorderId) ?? BORDER_TRADE_POINTS[0];

  const barChartData = useMemo(
    () =>
      PROVINCE_ECONOMY_DATA.map((p) => ({
        name: p.name[lang].replace(' Province', '').replace(' प्रदेश', ''),
        value: p[mapIndicator],
      })),
    [mapIndicator, lang]
  );

  return (
    <section aria-labelledby="map-heading" className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-stone-500 dark:text-slate-400">
            {lang === 'en'
              ? 'Provincial Choropleth & Cross-Border Trade Corridors (Sample Data)'
              : 'प्रादेशिक नक्सा र अन्तरदेशीय व्यापारिक नाकाहरू (नमूना तथ्याङ्क)'}
          </p>
          <h2 id="map-heading" className="text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-slate-50 mt-1">
            {lang === 'en'
              ? 'Nepal’s 7 Provinces & India–China Trade Gateways'
              : 'नेपालका ७ प्रदेश र भारत–चीन व्यापारिक नाका'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label={lang === 'en' ? 'Select provincial indicator' : 'प्रादेशिक सूचक छान्नुहोस्'}
            value={mapIndicator}
            onChange={(e) => setMapIndicator(e.target.value as MapIndicatorKey)}
            className="px-3 py-2 text-xs sm:text-sm font-medium rounded-lg bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-700"
          >
            {(Object.keys(MAP_INDICATOR_META) as MapIndicatorKey[]).map((key) => (
              <option key={key} value={key}>
                {MAP_INDICATOR_META[key].label[lang]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowTradeRoutes((prev) => !prev)}
            aria-pressed={showTradeRoutes}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              showTradeRoutes
                ? 'border-blue-700 bg-blue-700 text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
                : 'border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-200'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {lang === 'en' ? 'Trade Routes (India & China)' : 'व्यापारिक नाका (भारत र चीन)'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Map + Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Choropleth Map Canvas */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
            <span>{meta.description[lang]}</span>
            <span className="font-mono-tabular">
              {lang === 'en' ? 'Range:' : 'दायरा:'} {minVal} – {maxVal} {meta.unit}
            </span>
          </div>

          <div className="relative w-full overflow-hidden rounded-lg bg-stone-50 dark:bg-slate-950/60 border border-stone-200/70 dark:border-slate-800">
            <svg
              viewBox="0 0 900 475"
              className="w-full h-auto"
              role="img"
              aria-label={
                lang === 'en'
                  ? 'Interactive choropleth map of Nepal’s seven provinces and border trade crossings'
                  : 'नेपालका सात प्रदेश र सीमा नाका देखाउने अन्तरक्रियात्मक नक्सा'
              }
            >
              {/* Neighbor Labels */}
              <text
                x={450}
                y={24}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                letterSpacing="2"
                fill={isDark ? '#64748B' : '#A8A29E'}
              >
                {lang === 'en' ? 'CHINA (TIBET AUTONOMOUS REGION)' : 'चीन (तिब्बत स्वायत्त क्षेत्र)'}
              </text>
              <text
                x={450}
                y={464}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                letterSpacing="2"
                fill={isDark ? '#64748B' : '#A8A29E'}
              >
                {lang === 'en' ? 'INDIA (SOUTHERN TRANSIT CORRIDOR)' : 'भारत (दक्षिणी व्यापार मार्ग)'}
              </text>

              {/* 7 Provinces */}
              {NEPAL_PROVINCE_GEOMETRY.map((geo) => {
                const data = PROVINCE_ECONOMY_DATA.find((p) => p.id === geo.id)!;
                const val = data[mapIndicator];
                const fill = getChoroplethFill(val, minVal, maxVal, isDark);
                const isSelected = selectedProvinceId === geo.id;

                return (
                  <g
                    key={geo.id}
                    onClick={() => setSelectedProvinceId(geo.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${data.name[lang]}: ${val} ${meta.unit}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedProvinceId(geo.id);
                      }
                    }}
                  >
                    <path
                      d={geo.path}
                      fill={fill}
                      stroke={isSelected ? (isDark ? '#F8FAFC' : '#1C1917') : isDark ? '#0F172A' : '#FFFFFF'}
                      strokeWidth={isSelected ? 3 : 1.5}
                      className="transition-colors duration-200 hover:opacity-90"
                    />
                    <text
                      x={geo.labelX}
                      y={geo.labelY - 5}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill={isDark ? '#F8FAFC' : '#0F172A'}
                      className="pointer-events-none"
                    >
                      {data.name[lang].replace(' Province', '').replace(' प्रदेश', '')}
                    </text>
                    <text
                      x={geo.labelX}
                      y={geo.labelY + 11}
                      textAnchor="middle"
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="600"
                      fill={isDark ? '#E2E8F0' : '#1E293B'}
                      className="pointer-events-none"
                    >
                      {val} {meta.unit}
                    </text>
                  </g>
                );
              })}

              {/* Trade Routes & Border Points */}
              {showTradeRoutes &&
                BORDER_TRADE_POINTS.map((bp) => {
                  const isChina = bp.partner === 'China';
                  const strokeColor = isChina
                    ? isDark
                      ? '#F59E0B'
                      : '#B45309'
                    : isDark
                    ? '#F87171'
                    : '#B91C1C';
                  const isActiveBorder = selectedBorderId === bp.id;

                  return (
                    <g
                      key={bp.id}
                      onClick={() => {
                        setSelectedBorderId(bp.id);
                        setSelectedProvinceId(bp.provinceId);
                      }}
                      className="cursor-pointer"
                    >
                      <line
                        x1={bp.x}
                        y1={bp.y}
                        x2={bp.partnerX}
                        y2={bp.partnerY}
                        stroke={strokeColor}
                        strokeWidth={isActiveBorder ? 3 : 2}
                        strokeDasharray="5 4"
                      />
                      <circle
                        cx={bp.x}
                        cy={bp.y}
                        r={isActiveBorder ? 7 : 5}
                        fill={strokeColor}
                        stroke="#FFFFFF"
                        strokeWidth={1.5}
                      />
                      <text
                        x={bp.partnerX}
                        y={isChina ? bp.partnerY - 7 : bp.partnerY + 14}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={isActiveBorder ? '700' : '500'}
                        fill={strokeColor}
                      >
                        {lang === 'en' ? bp.nameEn.split(' – ')[0] : bp.nameNe.split(' – ')[0]}
                      </text>
                    </g>
                  );
                })}
            </svg>
          </div>

          {/* Map Legend */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-stone-600 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span>{lang === 'en' ? 'Low' : 'न्यून'}</span>
              <div className="flex items-center gap-1">
                {[0.1, 0.3, 0.5, 0.7, 0.9].map((r, i) => (
                  <span
                    key={i}
                    className="w-5 h-3 rounded-sm border border-black/10"
                    style={{ backgroundColor: getChoroplethFill(r * 100, 0, 100, isDark) }}
                  />
                ))}
              </div>
              <span>{lang === 'en' ? 'High' : 'उच्च'}</span>
            </div>

            {showTradeRoutes && (
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-700 dark:bg-red-400" />
                  {lang === 'en' ? 'India Border Gateways' : 'भारत सीमा नाका'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-700 dark:bg-amber-400" />
                  {lang === 'en' ? 'China Border Gateways' : 'चीन सीमा नाका'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Province & Border Detail Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-stone-100 dark:border-slate-800 pb-3">
              <div>
                <p className="text-xs text-stone-500 dark:text-slate-400">
                  {lang === 'en' ? 'Selected Province' : 'छानिएको प्रदेश'}
                </p>
                <h3 className="text-xl font-semibold text-stone-900 dark:text-slate-50">
                  {activeProvince.name[lang]}
                </h3>
              </div>
              <span className="text-xs font-mono-tabular text-stone-500 dark:text-slate-400">
                {lang === 'en' ? 'Capital:' : 'राजधानी:'} {activeProvince.capital[lang]}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-stone-50 dark:bg-slate-800/60">
                <dt className="text-stone-500 dark:text-slate-400">
                  {lang === 'en' ? 'GDP Share' : 'जीडीपी हिस्सा'}
                </dt>
                <dd className="text-base font-semibold font-mono-tabular text-stone-900 dark:text-slate-100 mt-0.5">
                  {activeProvince.gdpSharePct}%
                </dd>
              </div>
              <div className="p-3 rounded-lg bg-stone-50 dark:bg-slate-800/60">
                <dt className="text-stone-500 dark:text-slate-400">
                  {lang === 'en' ? 'Per-Capita Index' : 'प्रतिव्यक्ति सूचक'}
                </dt>
                <dd className="text-base font-semibold font-mono-tabular text-stone-900 dark:text-slate-100 mt-0.5">
                  {activeProvince.perCapitaIndex}
                </dd>
              </div>
              <div className="p-3 rounded-lg bg-stone-50 dark:bg-slate-800/60">
                <dt className="text-stone-500 dark:text-slate-400">
                  {lang === 'en' ? 'Hydro Index' : 'जलविद्युत सूचक'}
                </dt>
                <dd className="text-base font-semibold font-mono-tabular text-stone-900 dark:text-slate-100 mt-0.5">
                  {activeProvince.hydropowerPotentialIdx}/100
                </dd>
              </div>
              <div className="p-3 rounded-lg bg-stone-50 dark:bg-slate-800/60">
                <dt className="text-stone-500 dark:text-slate-400">
                  {lang === 'en' ? 'Tourism Index' : 'पर्यटन सूचक'}
                </dt>
                <dd className="text-base font-semibold font-mono-tabular text-stone-900 dark:text-slate-100 mt-0.5">
                  {activeProvince.tourismIntensityIdx}/100
                </dd>
              </div>
            </dl>

            <p className="text-xs leading-relaxed text-stone-600 dark:text-slate-300">
              <strong className="text-stone-900 dark:text-slate-100">
                {lang === 'en' ? 'Key Drivers: ' : 'मुख्य आधार: '}
              </strong>
              {activeProvince.keyDriver[lang]}
            </p>
            <p className="text-[11px] text-stone-400 dark:text-slate-500">
              {lang === 'en' ? 'Source:' : 'स्रोत:'} {activeProvince.sourceName}
            </p>
          </div>

          {showTradeRoutes && (
            <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-stone-900 dark:text-slate-100">
                <MapPin className="w-4 h-4 text-red-700 dark:text-red-400" aria-hidden="true" />
                <span>
                  {lang === 'en' ? activeBorder.nameEn : activeBorder.nameNe}
                </span>
              </div>
              <div className="text-xs text-stone-500 dark:text-slate-400">
                {lang === 'en' ? 'Partner:' : 'साझेदार:'} {activeBorder.partner} · {activeBorder.sampleShare}
              </div>
              <p className="text-xs leading-relaxed text-stone-600 dark:text-slate-300">
                {lang === 'en' ? activeBorder.roleEn : activeBorder.roleNe}
              </p>

              <div className="pt-2 flex flex-wrap gap-1.5">
                {BORDER_TRADE_POINTS.map((bp) => (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => {
                      setSelectedBorderId(bp.id);
                      setSelectedProvinceId(bp.provinceId);
                    }}
                    className={`px-2 py-1 text-[11px] rounded border cursor-pointer transition-colors ${
                      selectedBorderId === bp.id
                        ? 'bg-stone-900 text-white border-stone-900 dark:bg-slate-100 dark:text-slate-900'
                        : 'bg-stone-50 dark:bg-slate-800 border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-300'
                    }`}
                  >
                    {lang === 'en' ? bp.nameEn.split(' – ')[0] : bp.nameNe.split(' – ')[0]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Provincial Bar Comparison */}
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-3">
        <h3 className="text-base sm:text-lg font-semibold text-stone-900 dark:text-slate-50">
          {lang === 'en' ? 'Province Comparison:' : 'प्रदेशगत तुलना:'} {meta.label[lang]}
        </h3>
        <div className="w-full h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barChartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1E293B' : '#E7E5E4'} />
              <XAxis dataKey="name" tick={{ fill: isDark ? '#94A3B8' : '#78716C', fontSize: 11 }} />
              <YAxis tick={{ fill: isDark ? '#94A3B8' : '#78716C', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  borderColor: isDark ? '#334155' : '#E7E5E4',
                  borderRadius: '0.5rem',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="value" name={meta.label[lang]} fill="#1D4ED8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
};
