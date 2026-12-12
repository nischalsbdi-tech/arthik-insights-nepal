import React, { useEffect, useState } from 'react';
import { ExternalLink, BookOpen, AlertTriangle, Globe2 } from 'lucide-react';
import {
  ECONOMY_EVENTS,
  GLOSSARY_TERMS,
  CATEGORY_LABELS,
  Language,
} from '../data/economyData';
import { EDUCATION_GLOSSARY_TERMS } from '../data/extendedData';
import { fetchNepalCountryInfo } from '../services/countryInfo.js';

interface AboutViewProps {
  lang: Language;
  onOpenEvent: (eventId: string) => void;
}

const OFFICIAL_INSTITUTIONS = [
  {
    name: 'Nepal Rastra Bank (NRB)',
    roleEn: 'Monetary policy, inflation, remittances, balance of payments, and exchange rates.',
    roleNe: 'मौद्रिक नीति, मुद्रास्फीति, विप्रेषण, शोधनान्तर स्थिति र विनिमय दर।',
    url: 'https://www.nrb.org.np',
  },
  {
    name: 'Ministry of Finance (MoF)',
    roleEn: 'Annual Economic Survey, federal budgets (Jestha 15), and fiscal federalism transfers.',
    roleNe: 'आर्थिक सर्वेक्षण, संघीय बजेट (जेठ १५) र वित्तीय संघीयता हस्तान्तरण।',
    url: 'https://mof.gov.np',
  },
  {
    name: 'National Statistics Office (NSO)',
    roleEn: 'National accounts, GDP growth, provincial output, census, and household surveys.',
    roleNe: 'राष्ट्रिय लेखा, जीडीपी वृद्धिदर, प्रादेशिक उत्पादन, जनगणना र घरायसी सर्वेक्षण।',
    url: 'https://nsonepal.gov.np',
  },
  {
    name: 'World Bank & IMF DataMapper',
    roleEn: 'Open macroeconomic & education APIs, historical development series, and IMF WEO forecasts.',
    roleNe: 'खुला समष्टिगत र शिक्षा API, ऐतिहासिक विकास तथ्याङ्क र आईएमएफ प्रक्षेपण।',
    url: 'https://data.worldbank.org/country/nepal',
  },
];

export const AboutView: React.FC<AboutViewProps> = ({ lang, onOpenEvent }) => {
  const [countryInfo, setCountryInfo] = useState<Awaited<ReturnType<typeof fetchNepalCountryInfo>> | null>(null);

  useEffect(() => {
    fetchNepalCountryInfo().then(setCountryInfo);
  }, []);

  const allGlossary = [
    ...Object.values(GLOSSARY_TERMS),
    ...Object.values(EDUCATION_GLOSSARY_TERMS),
  ];

  return (
    <section aria-labelledby="about-heading" className="space-y-10">
      <div className="border-b border-neutral-200 dark:border-slate-800 pb-6 space-y-2">
        <p className="text-xs font-medium text-neutral-500 dark:text-slate-400">
          {lang === 'en' ? 'Methodology, Country Profile & Limitations' : 'पद्धति, देश परिचय र सीमाहरू'}
        </p>
        <h2 id="about-heading" className="text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white">
          {lang === 'en'
            ? 'About This Educational Resource'
            : 'यस शैक्षिक सामग्रीको परिचय'}
        </h2>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          {lang === 'en'
            ? 'Built for students, researchers, and general readers, this app combines live public APIs (World Bank, IMF DataMapper, ExchangeRate-API, REST Countries, and NewsData/GDELT) with curated bilingual timelines, provincial maps, and interactive economic models.'
            : 'विद्यार्थी, अनुसन्धानकर्ता र आम पाठकका लागि निर्मित यो एपले खुला सार्वजनिक API (विश्व बैंक, आईएमएफ, विनिमय दर, समाचार) र द्विभाषिक समयरेखा, नक्सा तथा शैक्षिक मोडेलहरूलाई एकै ठाउँमा जोड्दछ।'}
        </p>
      </div>

      {/* REST Countries Profile */}
      {countryInfo && (
        <div className="bg-white dark:bg-slate-900 border-2 border-[#003893]/30 dark:border-slate-800 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {countryInfo.flagSvg ? (
              <img
                src={countryInfo.flagSvg}
                alt={countryInfo.flagAlt}
                referrerPolicy="no-referrer"
                className="w-16 h-16 object-contain rounded border border-neutral-200 dark:border-slate-700 bg-neutral-50 dark:bg-slate-800 p-1"
              />
            ) : (
              <div className="w-16 h-16 rounded border border-neutral-200 dark:border-slate-700 flex items-center justify-center bg-[#DC143C] text-white">
                <Globe2 className="w-7 h-7" aria-hidden="true" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-slate-400">
                <span>{countryInfo.subregion}</span>
                {countryInfo.isSampleFallback && (
                  <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300">
                    {lang === 'en' ? 'Using sample data' : 'नमूना तथ्याङ्क'}
                  </span>
                )}
              </div>
              <h3 className="text-xl font-semibold text-neutral-900 dark:text-white">
                {countryInfo.officialName}
              </h3>
              <p className="text-xs text-neutral-500 dark:text-slate-400 mt-0.5">
                {lang === 'en' ? 'Capital:' : 'राजधानी:'} {countryInfo.capital} ·{' '}
                <a
                  href={countryInfo.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#003893] dark:text-[#F2B705] hover:underline"
                >
                  {countryInfo.sourceName}
                </a>
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs w-full md:w-auto">
            <div className="p-3 rounded-lg bg-neutral-50 dark:bg-slate-800">
              <dt className="text-neutral-500 dark:text-slate-400">{lang === 'en' ? 'Population' : 'जनसंख्या'}</dt>
              <dd className="text-sm font-semibold font-mono-tabular text-neutral-900 dark:text-white mt-0.5">
                {countryInfo.population.toLocaleString()}
              </dd>
            </div>
            <div className="p-3 rounded-lg bg-neutral-50 dark:bg-slate-800">
              <dt className="text-neutral-500 dark:text-slate-400">{lang === 'en' ? 'Area' : 'क्षेत्रफल'}</dt>
              <dd className="text-sm font-semibold font-mono-tabular text-neutral-900 dark:text-white mt-0.5">
                {countryInfo.area.toLocaleString()} km²
              </dd>
            </div>
            <div className="p-3 rounded-lg bg-neutral-50 dark:bg-slate-800">
              <dt className="text-neutral-500 dark:text-slate-400">{lang === 'en' ? 'Region' : 'क्षेत्र'}</dt>
              <dd className="text-sm font-semibold text-neutral-900 dark:text-white mt-0.5">
                {countryInfo.region}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {/* Data Sources and Limitations */}
      <div className="bg-amber-50/70 dark:bg-amber-950/25 border border-amber-300 dark:border-amber-800 rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-amber-950 dark:text-amber-200 font-semibold text-base">
          <AlertTriangle className="w-5 h-5 text-[#DC143C] dark:text-[#F2B705] shrink-0" aria-hidden="true" />
          <h3>
            {lang === 'en' ? 'Data Sources and Limitations' : 'तथ्याङ्क स्रोत र सीमाहरू'}
          </h3>
        </div>
        <ul className="space-y-2 text-xs sm:text-sm text-neutral-700 dark:text-slate-300 leading-relaxed list-disc pl-5">
          <li>
            {lang === 'en'
              ? 'Reporting lag: Annual macroeconomic, poverty, literacy, and enrollment indicators from the World Bank and National Statistics Office typically lag by one to several years. Each chart displays "Latest available year" rather than treating annual data as live.'
              : 'तथ्याङ्क ढिलाइ: विश्व बैंक र राष्ट्रिय तथ्याङ्क कार्यालयका वार्षिक आर्थिक, गरिबी, साक्षरता र भर्ना सूचकहरू १ वा सोभन्दा बढी वर्ष पछाडि हुन सक्छन्।'}
          </li>
          <li>
            {lang === 'en'
              ? 'Null handling: Missing survey years (such as national poverty headcount or adult literacy between census rounds) are skipped rather than plotted as zero.'
              : 'अपूर्ण वर्ष: सर्वेक्षण नभएका वर्षहरू शून्य मानी चार्टमा देखाइँदैनन्।'}
          </li>
          <li>
            {lang === 'en'
              ? 'Illustrative models vs. official figures: The remittance Sankey flow, Typical Household sliders, What-If remittance shock simulator, population pyramid, and provincial fallback indices are illustrative educational tools and are not official national accounts.'
              : 'उदाहरणात्मक मोडेल: विप्रेषण स्याङ्की प्रवाह, सामान्य परिवार स्लाइडर, के-भए-के-हुन्छ सिमुलेटर र प्रादेशिक नमूना सूचकहरू शैक्षिक अभ्यासका लागि मात्र हुन्, आधिकारिक राष्ट्रिय लेखा होइनन्।'}
          </li>
          <li>
            {lang === 'en'
              ? 'Offline fallback: If an external API is temporarily unreachable or rate-limited, the app falls back to cached localStorage data or clearly labeled bundled sample data.'
              : 'अफलाइन विकल्प: बाह्य API नचलेमा स्थानीय क्यास वा स्पष्ट रूपमा चिन्हित नमूना तथ्याङ्क प्रयोग गरिन्छ।'}
          </li>
        </ul>
      </div>

      {/* Official Sources */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-neutral-900 dark:text-white">
          {lang === 'en' ? 'Official Verification Sources' : 'आधिकारिक प्रमाणीकरण स्रोतहरू'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {OFFICIAL_INSTITUTIONS.map((inst) => (
            <a
              key={inst.name}
              href={inst.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 hover:border-[#003893] dark:hover:border-[#F2B705] transition-colors flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-base font-semibold text-neutral-900 dark:text-white">
                    {inst.name}
                  </h4>
                  <ExternalLink className="w-4 h-4 text-[#DC143C] dark:text-[#F2B705] shrink-0" aria-hidden="true" />
                </div>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {lang === 'en' ? inst.roleEn : inst.roleNe}
                </p>
              </div>
              <span className="text-xs font-mono-tabular text-[#003893] dark:text-[#F2B705]">
                {inst.url}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Event Summary Cards */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-neutral-900 dark:text-white">
          {lang === 'en' ? 'Event Brief Directory' : 'सबै घटनाहरूको संक्षिप्त सूची'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {ECONOMY_EVENTS.map((ev) => (
            <div
              key={ev.id}
              className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="text-[11px] font-mono-tabular text-neutral-500 dark:text-slate-400">
                  {ev.yearRangeLabel} ({ev.bsYear}) · {CATEGORY_LABELS[ev.category][lang]}
                </div>
                <h4 className="text-sm font-semibold text-neutral-900 dark:text-white mt-1">
                  {ev.title[lang]}
                </h4>
                <p className="text-xs text-neutral-600 dark:text-slate-300 mt-1.5 line-clamp-3 leading-relaxed">
                  {ev.summary[lang]}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-slate-800 text-xs">
                <span className="text-neutral-400 truncate max-w-[140px]">{ev.sourceName}</span>
                <button
                  type="button"
                  onClick={() => onOpenEvent(ev.id)}
                  className="font-medium text-[#003893] dark:text-[#F2B705] hover:underline cursor-pointer shrink-0"
                >
                  {lang === 'en' ? 'Open brief' : 'विवरण'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Complete Economic & Education Glossary */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#DC143C] dark:text-[#F2B705]" aria-hidden="true" />
          <h3 className="text-xl font-semibold text-neutral-900 dark:text-white">
            {lang === 'en' ? 'Economic & Education Glossary' : 'आर्थिक तथा शैक्षिक शब्दावली'}
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allGlossary.map((entry) => (
            <div
              key={entry.key}
              className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-neutral-900 dark:text-white">
                  {entry.term[lang]}
                </h4>
                <span className="text-[11px] text-neutral-400">{entry.sourceName}</span>
              </div>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-slate-300 leading-relaxed">
                {entry.definition[lang]}
              </p>
              <p className="text-xs text-neutral-500 dark:text-slate-400">
                {entry.example[lang]}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
