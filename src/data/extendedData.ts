/**
 * EXTENDED SAMPLE FALLBACKS & EDUCATIONAL DATA FOR:
 * - People & Economy (Population Pyramid, Labor, Sector Employment, Poverty, Household Simulator)
 * - Education (Literacy, Enrollment Funnel, Regional SAARC Comparison, Education Map, Glossary)
 * - IMF Forecasts & Sample News Headlines (used only when live APIs fail/offline)
 */

import { BilingualText, GlossaryEntry } from './economyData';

export interface PopulationPyramidGroup {
  ageGroup: string;
  malePct: number; // Negative for left bar plotting or positive magnitude
  femalePct: number;
}

export const SAMPLE_POPULATION_PYRAMID: PopulationPyramidGroup[] = [
  { ageGroup: '0–9', malePct: 9.2, femalePct: 8.7 },
  { ageGroup: '10–19', malePct: 10.4, femalePct: 10.1 },
  { ageGroup: '20–29', malePct: 9.1, femalePct: 9.8 },
  { ageGroup: '30–39', malePct: 6.9, femalePct: 7.7 },
  { ageGroup: '40–49', malePct: 5.1, femalePct: 5.6 },
  { ageGroup: '50–59', malePct: 3.9, femalePct: 4.1 },
  { ageGroup: '60–69', malePct: 2.6, femalePct: 2.8 },
  { ageGroup: '70+', malePct: 1.9, femalePct: 2.1 },
];

export interface SampleSectorEmploymentPoint {
  year: number;
  agriculture: number;
  industry: number;
  services: number;
}

export const SAMPLE_EMPLOYMENT_BY_SECTOR: SampleSectorEmploymentPoint[] = [
  { year: 2010, agriculture: 71.2, industry: 10.4, services: 18.4 },
  { year: 2012, agriculture: 69.5, industry: 11.2, services: 19.3 },
  { year: 2014, agriculture: 67.8, industry: 12.1, services: 20.1 },
  { year: 2015, agriculture: 66.9, industry: 12.5, services: 20.6 },
  { year: 2016, agriculture: 66.1, industry: 13.0, services: 20.9 },
  { year: 2018, agriculture: 64.4, industry: 14.2, services: 21.4 },
  { year: 2020, agriculture: 63.2, industry: 14.5, services: 22.3 },
  { year: 2021, agriculture: 62.5, industry: 14.9, services: 22.6 },
  { year: 2022, agriculture: 61.8, industry: 15.2, services: 23.0 },
  { year: 2023, agriculture: 61.0, industry: 15.5, services: 23.5 },
];

export interface SampleLaborPoint {
  year: number;
  populationM: number;
  laborForceM: number;
  unemploymentPct: number;
}

export const SAMPLE_LABOR_SERIES: SampleLaborPoint[] = [
  { year: 2010, populationM: 27.1, laborForceM: 13.4, unemploymentPct: 10.6 },
  { year: 2012, populationM: 27.3, laborForceM: 13.8, unemploymentPct: 10.7 },
  { year: 2014, populationM: 27.5, laborForceM: 14.2, unemploymentPct: 10.5 },
  { year: 2015, populationM: 27.6, laborForceM: 14.3, unemploymentPct: 10.8 },
  { year: 2016, populationM: 27.9, laborForceM: 14.6, unemploymentPct: 10.6 },
  { year: 2018, populationM: 28.5, laborForceM: 15.1, unemploymentPct: 10.6 },
  { year: 2020, populationM: 29.3, laborForceM: 14.9, unemploymentPct: 13.1 },
  { year: 2021, populationM: 29.7, laborForceM: 15.3, unemploymentPct: 12.2 },
  { year: 2022, populationM: 30.1, laborForceM: 15.8, unemploymentPct: 11.1 },
  { year: 2023, populationM: 30.5, laborForceM: 16.2, unemploymentPct: 10.7 },
];

export interface SamplePovertyPoint {
  year: number;
  povertyPct: number;
}

// Sparse survey years (never fill missing intermediate years as 0)
export const SAMPLE_POVERTY_SERIES: SamplePovertyPoint[] = [
  { year: 2003, povertyPct: 30.9 },
  { year: 2010, povertyPct: 25.2 },
  { year: 2022, povertyPct: 20.3 },
];

export interface ProvincePeopleEducationData {
  id: string;
  name: BilingualText;
  povertyRatePct: number;
  laborParticipationPct: number;
  adultLiteracyPct: number;
  secondaryEnrollmentPct: number;
  schoolInfraIdx: number;
}

export const PROVINCE_PEOPLE_EDU_DATA: ProvincePeopleEducationData[] = [
  {
    id: 'koshi',
    name: { en: 'Koshi Province', ne: 'कोशी प्रदेश' },
    povertyRatePct: 17.2,
    laborParticipationPct: 41.5,
    adultLiteracyPct: 79.4,
    secondaryEnrollmentPct: 84.2,
    schoolInfraIdx: 76,
  },
  {
    id: 'madhesh',
    name: { en: 'Madhesh Province', ne: 'मधेश प्रदेश' },
    povertyRatePct: 22.5,
    laborParticipationPct: 35.8,
    adultLiteracyPct: 63.5,
    secondaryEnrollmentPct: 68.4,
    schoolInfraIdx: 61,
  },
  {
    id: 'bagmati',
    name: { en: 'Bagmati Province', ne: 'बागमती प्रदेश' },
    povertyRatePct: 12.6,
    laborParticipationPct: 45.2,
    adultLiteracyPct: 82.1,
    secondaryEnrollmentPct: 89.5,
    schoolInfraIdx: 88,
  },
  {
    id: 'gandaki',
    name: { en: 'Gandaki Province', ne: 'गण्डकी प्रदेश' },
    povertyRatePct: 11.9,
    laborParticipationPct: 40.8,
    adultLiteracyPct: 81.7,
    secondaryEnrollmentPct: 88.1,
    schoolInfraIdx: 84,
  },
  {
    id: 'lumbini',
    name: { en: 'Lumbini Province', ne: 'लुम्बिनी प्रदेश' },
    povertyRatePct: 24.3,
    laborParticipationPct: 38.4,
    adultLiteracyPct: 78.1,
    secondaryEnrollmentPct: 79.6,
    schoolInfraIdx: 74,
  },
  {
    id: 'karnali',
    name: { en: 'Karnali Province', ne: 'कर्णाली प्रदेश' },
    povertyRatePct: 26.7,
    laborParticipationPct: 36.1,
    adultLiteracyPct: 76.1,
    secondaryEnrollmentPct: 74.0,
    schoolInfraIdx: 58,
  },
  {
    id: 'sudurpashchim',
    name: { en: 'Sudurpashchim Province', ne: 'सुदूरपश्चिम प्रदेश' },
    povertyRatePct: 34.2,
    laborParticipationPct: 34.9,
    adultLiteracyPct: 76.2,
    secondaryEnrollmentPct: 77.3,
    schoolInfraIdx: 64,
  },
];

export interface SampleEducationSeriesPoint {
  year: number;
  literacyPct: number | null;
  primaryEnr: number | null;
  secondaryEnr: number | null;
  tertiaryEnr: number | null;
  eduSpendingGdp: number | null;
  gdpGrowth: number;
}

export const SAMPLE_EDUCATION_SERIES: SampleEducationSeriesPoint[] = [
  { year: 2011, literacyPct: 59.6, primaryEnr: 132.4, secondaryEnr: 62.1, tertiaryEnr: 14.2, eduSpendingGdp: 4.1, gdpGrowth: 3.4 },
  { year: 2013, literacyPct: null, primaryEnr: 131.8, secondaryEnr: 66.5, tertiaryEnr: 15.8, eduSpendingGdp: 3.8, gdpGrowth: 3.5 },
  { year: 2015, literacyPct: null, primaryEnr: 130.1, secondaryEnr: 70.2, tertiaryEnr: 14.9, eduSpendingGdp: 3.7, gdpGrowth: 3.9 },
  { year: 2017, literacyPct: null, primaryEnr: 128.4, secondaryEnr: 73.8, tertiaryEnr: 12.1, eduSpendingGdp: 4.4, gdpGrowth: 8.9 },
  { year: 2018, literacyPct: 67.9, primaryEnr: 126.7, secondaryEnr: 76.4, tertiaryEnr: 12.8, eduSpendingGdp: 4.3, gdpGrowth: 7.6 },
  { year: 2020, literacyPct: null, primaryEnr: 124.2, secondaryEnr: 80.1, tertiaryEnr: 13.5, eduSpendingGdp: 4.2, gdpGrowth: -2.4 },
  { year: 2021, literacyPct: 71.2, primaryEnr: 123.5, secondaryEnr: 82.4, tertiaryEnr: 15.4, eduSpendingGdp: 4.1, gdpGrowth: 4.8 },
  { year: 2022, literacyPct: 76.2, primaryEnr: 121.8, secondaryEnr: 83.7, tertiaryEnr: 16.9, eduSpendingGdp: 3.9, gdpGrowth: 5.6 },
];

export interface RegionalEduCompareItem {
  iso3: string;
  country: BilingualText;
  eduSpendingPctGdp: number | null;
  literacyPct: number | null;
  secondaryEnrPct: number | null;
  gdpGrowthPct: number | null;
  latestYear: number;
}

export const SAMPLE_REGIONAL_COMPARISON: RegionalEduCompareItem[] = [
  { iso3: 'NPL', country: { en: 'Nepal', ne: 'नेपाल' }, eduSpendingPctGdp: 3.9, literacyPct: 76.2, secondaryEnrPct: 83.7, gdpGrowthPct: 3.9, latestYear: 2022 },
  { iso3: 'IND', country: { en: 'India', ne: 'भारत' }, eduSpendingPctGdp: 4.1, literacyPct: 76.3, secondaryEnrPct: 79.2, gdpGrowthPct: 7.6, latestYear: 2022 },
  { iso3: 'BGD', country: { en: 'Bangladesh', ne: 'बङ्गलादेश' }, eduSpendingPctGdp: 1.8, literacyPct: 74.9, secondaryEnrPct: 72.6, gdpGrowthPct: 5.8, latestYear: 2022 },
  { iso3: 'BTN', country: { en: 'Bhutan', ne: 'भुटान' }, eduSpendingPctGdp: 7.5, literacyPct: 72.1, secondaryEnrPct: 91.4, gdpGrowthPct: 4.9, latestYear: 2022 },
  { iso3: 'LKA', country: { en: 'Sri Lanka', ne: 'श्रीलङ्का' }, eduSpendingPctGdp: 1.5, literacyPct: 92.4, secondaryEnrPct: 97.1, gdpGrowthPct: -2.3, latestYear: 2022 },
  { iso3: 'PAK', country: { en: 'Pakistan', ne: 'पाकिस्तान' }, eduSpendingPctGdp: 1.9, literacyPct: 58.0, secondaryEnrPct: 44.8, gdpGrowthPct: -0.2, latestYear: 2022 },
];

export interface ImfForecastPoint {
  year: number;
  gdpGrowth: number | null;
  govDebtPctGdp: number | null;
  isForecast: boolean;
}

export const SAMPLE_IMF_SERIES: ImfForecastPoint[] = [
  { year: 2019, gdpGrowth: 6.7, govDebtPctGdp: 33.1, isForecast: false },
  { year: 2020, gdpGrowth: -2.4, govDebtPctGdp: 42.3, isForecast: false },
  { year: 2021, gdpGrowth: 4.8, govDebtPctGdp: 43.2, isForecast: false },
  { year: 2022, gdpGrowth: 5.6, govDebtPctGdp: 42.7, isForecast: false },
  { year: 2023, gdpGrowth: 2.0, govDebtPctGdp: 44.1, isForecast: false },
  { year: 2024, gdpGrowth: 3.9, govDebtPctGdp: 44.8, isForecast: false },
  { year: 2025, gdpGrowth: 4.9, govDebtPctGdp: 45.4, isForecast: true },
  { year: 2026, gdpGrowth: 5.2, govDebtPctGdp: 45.1, isForecast: true },
  { year: 2027, gdpGrowth: 5.4, govDebtPctGdp: 44.6, isForecast: true },
];

export const EDUCATION_GLOSSARY_TERMS: Record<string, GlossaryEntry> = {
  'gross enrollment ratio': {
    key: 'gross enrollment ratio',
    term: { en: 'Gross Enrollment Ratio (GER)', ne: 'कुल भर्ना अनुपात (GER)' },
    definition: {
      en: 'Total enrollment in a specific education level (regardless of age) expressed as a percentage of the official school-age population.',
      ne: 'उमेर नहेरी कुनै तहमा भर्ना भएका कुल विद्यार्थी र सो तहको आधिकारिक उमेर समूहको जनसंख्याबीचको अनुपात।',
    },
    example: {
      en: 'GER can exceed 100% in primary school when over-age or under-age students enroll.',
      ne: 'तोकिएको उमेरभन्दा कम वा बढी उमेरका विद्यार्थी भर्ना हुँदा प्राथमिक तहको GER १००% भन्दा बढी देखिन सक्छ।',
    },
    sourceName: 'World Bank / UNESCO UIS',
  },
  'literacy rate': {
    key: 'literacy rate',
    term: { en: 'Adult Literacy Rate', ne: 'वयस्क साक्षरता दर' },
    definition: {
      en: 'Percentage of people aged 15 and above who can both read and write a short, simple statement about everyday life.',
      ne: '१५ वर्ष र सोभन्दा माथिका दैनिक जीवनका सरल वाक्य पढ्न र लेख्न सक्ने जनसंख्याको प्रतिशत।',
    },
    example: {
      en: 'Nepal’s census and World Bank tracking show steady multi-decade gains across provinces.',
      ne: 'नेपालको जनगणना र विश्व बैंकको तथ्याङ्कले दशकौँमा साक्षरतामा निरन्तर सुधार देखाउँछ।',
    },
    sourceName: 'NSO / World Bank',
  },
  'education spending': {
    key: 'education spending',
    term: { en: 'Education Spending (% of GDP)', ne: 'शिक्षा खर्च (जीडीपीको %)' },
    definition: {
      en: 'Total government expenditure on public schools, universities, and training as a share of national GDP.',
      ne: 'विद्यालय, विश्वविद्यालय र प्राविधिक तालिममा गरिने सरकारी खर्चको कुल गार्हस्थ्य उत्पादनसँगको प्रतिशत।',
    },
    example: {
      en: 'Global benchmarks often target 4–6% of GDP for sustainable education investment.',
      ne: 'दीगो शैक्षिक लगानीका लागि विश्वव्यापी मानकमा जीडीपीको ४–६% लक्ष्य राख्ने गरिन्छ।',
    },
    sourceName: 'World Bank / MoF',
  },
};

export interface EduFactCard {
  id: string;
  kicker: BilingualText;
  headline: BilingualText;
  detail: BilingualText;
  statValue: string;
  sourceName: string;
  sourceUrl: string;
}

export const EDUCATION_FACT_CARDS: EduFactCard[] = [
  {
    id: 'edu-f1',
    kicker: { en: 'Primary Access', ne: 'प्राथमिक पहुँच' },
    headline: {
      en: 'Near-universal primary enrollment, with retention challenge at tertiary level',
      ne: 'प्राथमिक तहमा झन्डै शतप्रतिशत पहुँच, तर उच्च शिक्षामा टिकाउ चुनौती',
    },
    detail: {
      en: 'While primary gross enrollment exceeds 100%, many students leave formal schooling before university due to household income needs or migration.',
      ne: 'प्राथमिक भर्ना उच्च रहे पनि घरायसी आय आवश्यकता र वैदेशिक रोजगारीका कारण उच्च शिक्षामा सहभागिता घट्ने देखिन्छ।',
    },
    statValue: '>100% Primary GER',
    sourceName: 'World Bank',
    sourceUrl: 'https://data.worldbank.org/country/nepal',
  },
  {
    id: 'edu-f2',
    kicker: { en: 'Regional Contrast', ne: 'क्षेत्रीय तुलना' },
    headline: {
      en: 'Nepal invests ~4% of GDP in public education, outspending several South Asian peers',
      ne: 'नेपालले जीडीपीको करिब ४% शिक्षामा खर्च गर्छ, जुन धेरै दक्षिण एसियाली छिमेकीभन्दा बढी हो',
    },
    detail: {
      en: 'Improving teacher training, STEM infrastructure, and federal-local school coordination remain central policy goals.',
      ne: 'शिक्षक तालिम, विज्ञान प्रयोगशाला र संघ-स्थानीय तह समन्वय सुदृढ गर्नु मुख्य प्राथमिकता रहेको छ।',
    },
    statValue: '~3.9–4.4% GDP',
    sourceName: 'World Bank / MoF',
    sourceUrl: 'https://mof.gov.np',
  },
  {
    id: 'edu-f3',
    kicker: { en: 'Census Milestone', ne: 'जनगणना उपलब्धि' },
    headline: {
      en: 'Nepal’s national literacy climbed above 76% in the latest census milestone',
      ne: 'पछिल्लो जनगणनाअनुसार नेपालको कुल साक्षरता ७६% नाघेको छ',
    },
    detail: {
      en: 'Closing provincial gaps—especially between Bagmati/Gandaki and Madhesh/Karnali—is vital for inclusive productivity.',
      ne: 'बागमती र गण्डकीको तुलनामा मधेश र कर्णालीबीचको साक्षरता अन्तर घटाउनु समावेशी विकासका लागि आवश्यक छ।',
    },
    statValue: '76.2% (Sample)',
    sourceName: 'National Statistics Office',
    sourceUrl: 'https://nsonepal.gov.np',
  },
];

export interface NormalizedArticle {
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  summary: string;
  image: string | null;
}

export const SAMPLE_NEWS_ARTICLES: NormalizedArticle[] = [
  {
    title: 'Nepal Rastra Bank reviews foreign exchange reserve adequacy and remittance inflows',
    source: 'Sample Economic Brief',
    url: 'https://www.nrb.org.np',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    summary: 'Sample fallback headline illustrating central bank monitoring of remittance liquidity and import coverage.',
    image: null,
  },
  {
    title: 'Hydropower developers expand wet-season cross-border electricity export capacity',
    source: 'Sample Energy Desk',
    url: 'https://mof.gov.np',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    summary: 'Sample fallback headline covering regional power trade agreements and monsoon grid generation.',
    image: null,
  },
  {
    title: 'Tourism arrivals recover toward pre-pandemic levels across Pokhara and Kathmandu corridors',
    source: 'Sample Tourism Monitor',
    url: 'https://nsonepal.gov.np',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 34).toISOString(),
    summary: 'Sample fallback headline highlighting seasonal trekking and hospitality revenue trends.',
    image: null,
  },
  {
    title: 'Trade balance focus: Customs data tracks fuel, machinery, and agricultural imports',
    source: 'Sample Trade Watch',
    url: 'https://www.nrb.org.np',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 52).toISOString(),
    summary: 'Sample fallback headline summarizing trade deficit pressures through Birgunj and Bhairahawa gateways.',
    image: null,
  },
  {
    title: 'Preparations advance for Nepal’s 2026 LDC graduation and export competitiveness',
    source: 'Sample Policy Digest',
    url: 'https://data.worldbank.org/country/nepal',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 75).toISOString(),
    summary: 'Sample fallback headline on tariff transition strategies for carpets, textiles, and digital services.',
    image: null,
  },
  {
    title: 'Federal budget priorities emphasize capital expenditure and provincial education grants',
    source: 'Sample Fiscal Report',
    url: 'https://mof.gov.np',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    summary: 'Sample fallback headline examining intergovernmental transfers to 7 provinces and 753 local bodies.',
    image: null,
  },
];
