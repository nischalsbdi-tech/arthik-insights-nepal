/**
 * CENTRALIZED SAMPLE ECONOMIC DATA FOR NEPAL
 * ---------------------------------------------------------------------------
 * IMPORTANT NOTICE:
 * All numerical series, provincial figures, and simulated ratios below are
 * SAMPLE / ILLUSTRATIVE educational estimates designed to demonstrate trends
 * and cause-and-effect relationships. Always verify statistics against primary
 * official publications from:
 *   - Nepal Rastra Bank (NRB): https://www.nrb.org.np
 *   - Ministry of Finance (MoF): https://mof.gov.np
 *   - National Statistics Office (NSO): https://nsonepal.gov.np
 *   - World Bank Nepal Data: https://data.worldbank.org/country/nepal
 * ---------------------------------------------------------------------------
 */

export type Language = 'en' | 'ne';

export type EventCategory =
  | 'politics'
  | 'disaster'
  | 'trade'
  | 'policy'
  | 'health'
  | 'energy'
  | 'tourism';

export type IndicatorKey =
  | 'gdpGrowth'
  | 'inflation'
  | 'remittancesPctGdp'
  | 'exports'
  | 'imports'
  | 'tradeDeficit'
  | 'touristArrivals'
  | 'exchangeRate';

export interface BilingualText {
  en: string;
  ne: string;
}

export interface EventFact {
  text: BilingualText;
  sourceName: string;
  sourceUrl: string;
}

export interface BeforeAfterComparison {
  metricLabel: BilingualText;
  unit: string;
  beforeLabel: BilingualText;
  beforeValue: number;
  afterLabel: BilingualText;
  afterValue: number;
  note: BilingualText;
}

export interface EconomyEvent {
  id: string;
  year: number;
  yearRangeLabel: string;
  bsYear: string;
  category: EventCategory;
  title: BilingualText;
  summary: BilingualText;
  statHighlight: {
    label: BilingualText;
    value: string;
    numericTarget: number;
    prefix?: string;
    suffix?: string;
  };
  facts: EventFact[];
  linkedIndicators: IndicatorKey[];
  beforeAfter?: BeforeAfterComparison;
  sourceName: string;
  sourceUrl: string;
}

export interface YearlyIndicatorPoint {
  year: number;
  bsFiscalYear: string;
  gdpGrowth: number; // %
  inflation: number; // %
  remittancesPctGdp: number; // % of GDP
  exports: number; // NPR Billion (Sample)
  imports: number; // NPR Billion (Sample)
  tradeDeficit: number; // NPR Billion (Sample)
  touristArrivals: number; // Thousands (Sample)
  exchangeRate: number; // NPR per USD (Sample)
}

export interface CompositionItem {
  name: BilingualText;
  value: number;
  color: string;
  sourceName: string;
}

export interface ProvinceEconomyData {
  id: string;
  name: BilingualText;
  capital: BilingualText;
  gdpSharePct: number; // Sample %
  remittanceDependencyIdx: number; // Sample 0-100 index
  hydropowerPotentialIdx: number; // Sample 0-100 index
  tourismIntensityIdx: number; // Sample 0-100 index
  perCapitaIndex: number; // Sample (National avg = 100)
  keyDriver: BilingualText;
  sourceName: string;
}

export interface GlossaryEntry {
  key: string;
  term: BilingualText;
  definition: BilingualText;
  example: BilingualText;
  sourceName: string;
}

export interface DidYouKnowCard {
  id: string;
  kicker: BilingualText;
  headline: BilingualText;
  detail: BilingualText;
  statValue: string;
  iconName: 'zap' | 'globe' | 'mountain' | 'trending' | 'landmark' | 'compass';
  sourceName: string;
  sourceUrl: string;
}

export interface QuizQuestion {
  id: string;
  question: BilingualText;
  options: BilingualText[];
  correctIndex: number;
  explanation: BilingualText;
  sourceName: string;
  sourceUrl: string;
}

export interface StoryChapter {
  id: string;
  era: string;
  bsEra: string;
  title: BilingualText;
  narrative: BilingualText;
  keyMetricLabel: BilingualText;
  keyMetricValue: string;
  highlightEventId: string;
  imageUrl?: string;
  imageCaption?: BilingualText;
  sourceName: string;
}

export const CATEGORY_LABELS: Record<EventCategory, BilingualText> = {
  politics: { en: 'Politics & Governance', ne: 'राजनीति र शासन' },
  disaster: { en: 'Disaster & Supply Shock', ne: 'विपद् र आपूर्ति झट्का' },
  trade: { en: 'Trade & Migration', ne: 'व्यापार र आप्रवासन' },
  policy: { en: 'Macro Policy', ne: 'समष्टिगत नीति' },
  health: { en: 'Public Health', ne: 'जनस्वास्थ्य' },
  energy: { en: 'Energy & Hydropower', ne: 'ऊर्जा र जलविद्युत' },
  tourism: { en: 'Tourism', ne: 'पर्यटन' },
};

export const INDICATOR_META: Record<
  IndicatorKey,
  {
    label: BilingualText;
    unit: string;
    color: string;
    description: BilingualText;
    sourceName: string;
  }
> = {
  gdpGrowth: {
    label: { en: 'GDP Growth Rate', ne: 'कुल गार्हस्थ्य उत्पादन वृद्धिदर' },
    unit: '%',
    color: '#1D4ED8',
    description: {
      en: 'Annual real economic output expansion or contraction (sample series).',
      ne: 'वार्षिक वास्तविक आर्थिक उत्पादनको वृद्धि वा संकुचन दर (नमूना तथ्याङ्क)।',
    },
    sourceName: 'National Statistics Office / World Bank',
  },
  inflation: {
    label: { en: 'Consumer Price Inflation', ne: 'उपभोक्ता मुद्रास्फीति' },
    unit: '%',
    color: '#B91C1C',
    description: {
      en: 'Average annual consumer price rise across goods and services (sample series).',
      ne: 'दैनिक उपभोग्य वस्तु तथा सेवाको वार्षिक मूल्य वृद्धिदर (नमूना तथ्याङ्क)।',
    },
    sourceName: 'Nepal Rastra Bank',
  },
  remittancesPctGdp: {
    label: { en: 'Remittances (% of GDP)', ne: 'विप्रेषण (कुल गार्हस्थ्य उत्पादनको %)' },
    unit: '% of GDP',
    color: '#047857',
    description: {
      en: 'Personal transfers from Nepali workers abroad relative to domestic GDP (sample series).',
      ne: 'विदेशमा रहेका नेपाली श्रमिकबाट भित्रिने रकम र कुल अर्थतन्त्रको अनुपात (नमूना)।',
    },
    sourceName: 'Nepal Rastra Bank / World Bank',
  },
  exports: {
    label: { en: 'Merchandise Exports', ne: 'वस्तु निर्यात' },
    unit: 'NPR Bn',
    color: '#0284C7',
    description: {
      en: 'Annual value of goods exported abroad (sample illustrative NPR billions).',
      ne: 'विदेश पठाइएका वस्तुहरूको वार्षिक मूल्य (नमूना अर्ब रु.)।',
    },
    sourceName: 'Nepal Rastra Bank / Dept. of Customs',
  },
  imports: {
    label: { en: 'Merchandise Imports', ne: 'वस्तु आयात' },
    unit: 'NPR Bn',
    color: '#D97706',
    description: {
      en: 'Annual value of fuel, machinery, food, and consumer imports (sample NPR billions).',
      ne: 'इन्धन, मेसिनरी र उपभोग्य वस्तु आयातको वार्षिक मूल्य (नमूना अर्ब रु.)।',
    },
    sourceName: 'Nepal Rastra Bank / Dept. of Customs',
  },
  tradeDeficit: {
    label: { en: 'Trade Deficit', ne: 'व्यापार घाटा' },
    unit: 'NPR Bn',
    color: '#9333EA',
    description: {
      en: 'Gap by which merchandise imports exceed exports each year (sample NPR billions).',
      ne: 'निर्यातभन्दा आयात बढी हुँदा सिर्जना हुने वार्षिक अन्तर (नमूना अर्ब रु.)।',
    },
    sourceName: 'Ministry of Finance / NRB',
  },
  touristArrivals: {
    label: { en: 'Tourist Arrivals', ne: 'पर्यटक आगमन' },
    unit: 'Thousands',
    color: '#0D9488',
    description: {
      en: 'International visitor arrivals by air and land (sample thousands).',
      ne: 'हवाई तथा स्थल मार्गबाट आउने वार्षिक विदेशी पर्यटक संख्या (नमूना हजारमा)।',
    },
    sourceName: 'Ministry of Culture, Tourism & Civil Aviation',
  },
  exchangeRate: {
    label: { en: 'Exchange Rate (NPR / USD)', ne: 'विनिमय दर (नेरु / अमेरिकी डलर)' },
    unit: 'NPR/USD',
    color: '#475569',
    description: {
      en: 'Nepalese Rupees per 1 US Dollar, influenced by INR peg (sample annual average).',
      ne: '१ अमेरिकी डलर बराबर नेपाली रुपैयाँ दर (भारु स्थिर विनिमयसँग सम्बन्धित नमूना)।',
    },
    sourceName: 'Nepal Rastra Bank',
  },
};

/**
 * SAMPLE / PLACEHOLDER TIME SERIES (2010–2024)
 * Clearly labeled as illustrative sample figures reflecting qualitative directional patterns.
 */
export const YEARLY_INDICATORS: YearlyIndicatorPoint[] = [
  { year: 2010, bsFiscalYear: '2066/67', gdpGrowth: 4.8, inflation: 9.6, remittancesPctGdp: 21.6, exports: 61, imports: 374, tradeDeficit: 313, touristArrivals: 603, exchangeRate: 74.2 },
  { year: 2011, bsFiscalYear: '2067/68', gdpGrowth: 3.4, inflation: 9.6, remittancesPctGdp: 22.3, exports: 64, imports: 396, tradeDeficit: 332, touristArrivals: 736, exchangeRate: 72.3 },
  { year: 2012, bsFiscalYear: '2068/69', gdpGrowth: 4.7, inflation: 8.3, remittancesPctGdp: 24.9, exports: 74, imports: 462, tradeDeficit: 388, touristArrivals: 803, exchangeRate: 81.0 },
  { year: 2013, bsFiscalYear: '2069/70', gdpGrowth: 3.5, inflation: 9.9, remittancesPctGdp: 26.8, exports: 77, imports: 557, tradeDeficit: 480, touristArrivals: 798, exchangeRate: 87.9 },
  { year: 2014, bsFiscalYear: '2070/71', gdpGrowth: 6.0, inflation: 9.1, remittancesPctGdp: 27.6, exports: 92, imports: 714, tradeDeficit: 622, touristArrivals: 790, exchangeRate: 98.2 },
  { year: 2015, bsFiscalYear: '2071/72', gdpGrowth: 3.9, inflation: 7.2, remittancesPctGdp: 29.0, exports: 85, imports: 775, tradeDeficit: 690, touristArrivals: 539, exchangeRate: 99.5 },
  { year: 2016, bsFiscalYear: '2072/73', gdpGrowth: 0.4, inflation: 9.9, remittancesPctGdp: 27.4, exports: 70, imports: 774, tradeDeficit: 704, touristArrivals: 753, exchangeRate: 106.4 },
  { year: 2017, bsFiscalYear: '2073/74', gdpGrowth: 8.9, inflation: 4.5, remittancesPctGdp: 24.2, exports: 73, imports: 990, tradeDeficit: 917, touristArrivals: 940, exchangeRate: 106.2 },
  { year: 2018, bsFiscalYear: '2074/75', gdpGrowth: 7.6, inflation: 4.2, remittancesPctGdp: 23.8, exports: 81, imports: 1245, tradeDeficit: 1164, touristArrivals: 1173, exchangeRate: 104.4 },
  { year: 2019, bsFiscalYear: '2075/76', gdpGrowth: 6.7, inflation: 4.6, remittancesPctGdp: 24.1, exports: 97, imports: 1419, tradeDeficit: 1322, touristArrivals: 1197, exchangeRate: 112.9 },
  { year: 2020, bsFiscalYear: '2076/77', gdpGrowth: -2.4, inflation: 6.2, remittancesPctGdp: 24.4, exports: 98, imports: 1197, tradeDeficit: 1099, touristArrivals: 230, exchangeRate: 116.5 },
  { year: 2021, bsFiscalYear: '2077/78', gdpGrowth: 4.8, inflation: 3.6, remittancesPctGdp: 22.8, exports: 141, imports: 1540, tradeDeficit: 1399, touristArrivals: 151, exchangeRate: 118.0 },
  { year: 2022, bsFiscalYear: '2078/79', gdpGrowth: 5.6, inflation: 6.3, remittancesPctGdp: 22.6, exports: 200, imports: 1920, tradeDeficit: 1720, touristArrivals: 614, exchangeRate: 120.8 },
  { year: 2023, bsFiscalYear: '2079/80', gdpGrowth: 2.0, inflation: 7.7, remittancesPctGdp: 24.8, exports: 157, imports: 1612, tradeDeficit: 1455, touristArrivals: 1015, exchangeRate: 131.0 },
  { year: 2024, bsFiscalYear: '2080/81', gdpGrowth: 3.9, inflation: 5.4, remittancesPctGdp: 25.5, exports: 152, imports: 1593, tradeDeficit: 1441, touristArrivals: 1147, exchangeRate: 133.2 },
];

export const ECONOMY_EVENTS: EconomyEvent[] = [
  {
    id: 'remittance-migration-rise',
    year: 2012,
    yearRangeLabel: '2001–2024',
    bsYear: 'BS 2058–2081',
    category: 'trade',
    title: {
      en: 'Rise of Remittances & Labor Migration',
      ne: 'विप्रेषण र वैदेशिक रोजगारीको उदय',
    },
    summary: {
      en: 'Rapid growth in overseas labor migration to the Gulf, Malaysia, and beyond turned remittances into the primary pillar of household income, poverty reduction, and foreign exchange liquidity.',
      ne: 'खाडी मुलुक, मलेसिया र अन्य गन्तव्यमा वैदेशिक रोजगारीको तीव्र विस्तारले विप्रेषणलाई घरायसी आम्दानी, गरिबी न्यूनीकरण र विदेशी मुद्रा सञ्चितिको मुख्य आधार बनायो।',
    },
    statHighlight: {
      label: { en: 'Sample Peak Share of GDP', ne: 'जीडीपीमा नमूना उच्चतम हिस्सा' },
      value: '~29%',
      numericTarget: 29,
      suffix: '%',
    },
    facts: [
      {
        text: {
          en: 'Remittance inflows consistently exceed a fifth of Nepal’s sample GDP, buffering current-account deficits.',
          ne: 'विप्रेषण आप्रवाहले लगातार नेपालको नमूना जीडीपीको पाँचौँ हिस्साभन्दा बढी योगदान गर्दै चालु खाता घाटा सन्तुलनमा राखेको छ।',
        },
        sourceName: 'Nepal Rastra Bank',
        sourceUrl: 'https://www.nrb.org.np',
      },
      {
        text: {
          en: 'A large share of inflows supports household consumption, education, housing, and repayment of migration loans.',
          ne: 'आप्रवाहको ठूलो हिस्सा घरायसी उपभोग, शिक्षा, आवास र वैदेशिक रोजगारीको ऋण भुक्तानीमा खर्च हुने गरेको छ।',
        },
        sourceName: 'National Statistics Office',
        sourceUrl: 'https://nsonepal.gov.np',
      },
      {
        text: {
          en: 'Heavy reliance on remittance-driven consumption also amplifies merchandise imports and domestic price pressures.',
          ne: 'विप्रेषणमा आधारित उपभोगले वस्तु आयात र आन्तरिक मूल्य दबाबलाई समेत बढाउने प्रवृत्ति देखिन्छ।',
        },
        sourceName: 'World Bank',
        sourceUrl: 'https://data.worldbank.org/country/nepal',
      },
    ],
    linkedIndicators: ['remittancesPctGdp', 'imports', 'tradeDeficit'],
    sourceName: 'Nepal Rastra Bank & World Bank',
    sourceUrl: 'https://www.nrb.org.np',
  },
  {
    id: 'earthquake-blockade',
    year: 2015,
    yearRangeLabel: '2015–2016',
    bsYear: 'BS 2072–2073',
    category: 'disaster',
    title: {
      en: '2015 Earthquake & Border Blockade',
      ne: '२०७२ को भूकम्प र दक्षिणी सीमा नाकाबन्दी',
    },
    summary: {
      en: 'The April 2015 Gorkha earthquake devastated housing, heritage, and hydropower projects, followed months later by prolonged southern border disruptions that choked fuel and trade supplies.',
      ne: '२०७२ वैशाखको गोरखा भूकम्पले आवास, सम्पदा र जलविद्युतमा ठूलो क्षति पुर्‍यायो, र लगत्तै दक्षिणी सीमामा भएको अवरोधले इन्धन तथा व्यापार आपूर्ति ठप्प पार्यो।',
    },
    statHighlight: {
      label: { en: 'Sample FY2016 GDP Slowdown', ne: 'आ.व. २०७२/७३ को नमूना वृद्धिदर' },
      value: '0.4%',
      numericTarget: 0.4,
      suffix: '%',
    },
    facts: [
      {
        text: {
          en: 'Reconstruction needs spanned hundreds of thousands of homes, schools, and rural roads across central Nepal.',
          ne: 'मध्य नेपालभरि लाखौँ घर, विद्यालय र ग्रामीण सडकहरूको पुनर्निर्माण आवश्यक पर्यो।',
        },
        sourceName: 'Ministry of Finance',
        sourceUrl: 'https://mof.gov.np',
      },
      {
        text: {
          en: 'Border supply bottlenecks triggered acute fuel shortages and pushed sample inflation near 10% in FY2016.',
          ne: 'सीमा नाकाको अवरोधले तीव्र इन्धन संकट निम्त्यायो र नमूना मुद्रास्फीति झन्डै १०% नजिक पुर्‍यायो।',
        },
        sourceName: 'Nepal Rastra Bank',
        sourceUrl: 'https://www.nrb.org.np',
      },
      {
        text: {
          en: 'Post-earthquake reconstruction spending drove a sharp rebound in FY2017–2018 growth.',
          ne: 'भूकम्पपछिको पुनर्निर्माण खर्चले आ.व. २०७३/७४–२०७४/७५ मा आर्थिक वृद्धिदरमा तीव्र पुनरुत्थान ल्यायो।',
        },
        sourceName: 'World Bank',
        sourceUrl: 'https://data.worldbank.org/country/nepal',
      },
    ],
    linkedIndicators: ['gdpGrowth', 'inflation', 'touristArrivals'],
    beforeAfter: {
      metricLabel: { en: 'Real GDP Growth (Sample)', ne: 'वास्तविक जीडीपी वृद्धिदर (नमूना)' },
      unit: '%',
      beforeLabel: { en: 'Pre-shock (2014 / BS 2070-71)', ne: 'पूर्व-अवस्था (२०१४ / २०७०-७१)' },
      beforeValue: 6.0,
      afterLabel: { en: 'Post-shock (2016 / BS 2072-73)', ne: 'पश्चात् (२०१६ / २०७२-७३)' },
      afterValue: 0.4,
      note: {
        en: 'Combined effect of seismic damage and southern trade corridor disruption.',
        ne: 'भूकम्पीय क्षति र दक्षिणी व्यापारिक नाका अवरोधको संयुक्त प्रभाव।',
      },
    },
    sourceName: 'Ministry of Finance & NRB',
    sourceUrl: 'https://mof.gov.np',
  },
  {
    id: 'federalism-budget-shift',
    year: 2017,
    yearRangeLabel: '2017–2018',
    bsYear: 'BS 2074–2075',
    category: 'politics',
    title: {
      en: 'Federalism & Fiscal Budget Restructuring',
      ne: 'संघीयता कार्यान्वयन र बजेट संरचना परिवर्तन',
    },
    summary: {
      en: 'Following the 2015 Constitution and 2017 local, provincial, and federal elections, Nepal transitioned to a three-tier fiscal federalism model with intergovernmental fiscal transfers.',
      ne: '२०७२ को संविधान र २०७४ को तीन तहको निर्वाचनपछि नेपाल अन्तर-सरकारी वित्तीय हस्तान्तरणसहितको तीन-तहको संघीय बजेट प्रणालीमा प्रवेश गर्यो।',
    },
    statHighlight: {
      label: { en: 'Government Tiers Funded', ne: 'बजेट विनियोजित सरकार तह' },
      value: '761',
      numericTarget: 761,
    },
    facts: [
      {
        text: {
          en: 'Fiscal grants (equalization, conditional, matching, special) flow from the federal treasury to 7 provinces and 753 local levels.',
          ne: 'समानीकरण, सशर्त, समपूरक र विशेष अनुदान संघीय कोषबाट ७ प्रदेश र ७५३ स्थानीय तहमा प्रवाह हुन्छ।',
        },
        sourceName: 'Ministry of Finance',
        sourceUrl: 'https://mof.gov.np',
      },
      {
        text: {
          en: 'Recurrent expenditure expanded faster than capital absorption capacity, highlighting public project execution bottlenecks.',
          ne: 'पुँजीगत खर्च क्षमताभन्दा चालु खर्च छिटो बढ्दा विकास आयोजनाको कार्यान्वयन चुनौती देखियो।',
        },
        sourceName: 'Ministry of Finance',
        sourceUrl: 'https://mof.gov.np',
      },
      {
        text: {
          en: 'Local service delivery and rural road connectivity expanded rapidly across previously underserved municipalities.',
          ne: 'पहिले सेवा नपुगेका स्थानीय तहहरूमा आधारभूत सेवा र ग्रामीण सडक सञ्जाल तीव्र रूपमा विस्तार भयो।',
        },
        sourceName: 'National Statistics Office',
        sourceUrl: 'https://nsonepal.gov.np',
      },
    ],
    linkedIndicators: ['gdpGrowth', 'imports'],
    sourceName: 'Ministry of Finance',
    sourceUrl: 'https://mof.gov.np',
  },
  {
    id: 'tourism-cycles',
    year: 2019,
    yearRangeLabel: '1998–2024',
    bsYear: 'BS 2055–2081',
    category: 'tourism',
    title: {
      en: 'Tourism Peaks & External Slumps',
      ne: 'पर्यटन क्षेत्रको उतारचढाव र पुनरागमन',
    },
    summary: {
      en: 'Nepal’s trekking, mountaineering, and cultural tourism climbed past 1.1 million sample arrivals in 2019 before repeated external shocks—and gradual post-2022 recovery.',
      ne: 'पदयात्रा, पर्वतारोहण र सांस्कृतिक पर्यटन सन् २०१९ मा ११ लाखभन्दा बढी नमूना आगमनमा पुगे पनि बाह्य झट्का र सन् २०२२ पछिको क्रमिक पुनरुत्थानबाट गुज्रियो।',
    },
    statHighlight: {
      label: { en: 'Sample 2019 Pre-Pandemic Peak', ne: '२०१९ को नमूना उच्चतम आगमन' },
      value: '1,197k',
      numericTarget: 1197,
      suffix: 'k',
    },
    facts: [
      {
        text: {
          en: 'Arrival cycles closely mirror global health events, domestic stability, and aviation infrastructure upgrades.',
          ne: 'पर्यटक आगमन चक्र विश्वव्यापी स्वास्थ्य संकट, आन्तरिक स्थिरता र विमानस्थल पूर्वाधारसँग प्रत्यक्ष जोडिएको छ।',
        },
        sourceName: 'Ministry of Culture, Tourism & Civil Aviation',
        sourceUrl: 'https://mof.gov.np',
      },
      {
        text: {
          en: 'Hospitality, guiding, and domestic aviation generate wide service-sector employment in Bagmati, Gandaki, and Koshi.',
          ne: 'आतिथ्य, पथप्रदर्शन र आन्तरिक उडानले बागमती, गण्डकी र कोशीमा सेवा क्षेत्रको रोजगारी सिर्जना गर्छ।',
        },
        sourceName: 'National Statistics Office',
        sourceUrl: 'https://nsonepal.gov.np',
      },
      {
        text: {
          en: 'Two new international airports in Bhairahawa and Pokhara opened alongside efforts to increase length of stay.',
          ne: 'भैरहवा र पोखरामा नयाँ अन्तर्राष्ट्रिय विमानस्थल सञ्चालनसँगै पर्यटक बसाइ अवधि बढाउने प्रयास गरिएको छ।',
        },
        sourceName: 'Ministry of Finance',
        sourceUrl: 'https://mof.gov.np',
      },
    ],
    linkedIndicators: ['touristArrivals', 'gdpGrowth'],
    sourceName: 'Ministry of Finance & NSO',
    sourceUrl: 'https://nsonepal.gov.np',
  },
  {
    id: 'covid-tourism-remittance',
    year: 2020,
    yearRangeLabel: '2020–2021',
    bsYear: 'BS 2076–2078',
    category: 'health',
    title: {
      en: 'COVID-19 Impact on Tourism & Remittances',
      ne: 'कोभिड–१९ को पर्यटन र विप्रेषणमा प्रभाव',
    },
    summary: {
      en: 'Lockdowns halted international tourism and domestic transport in 2020, causing Nepal’s first negative sample GDP contraction in decades, while formal remittance channels proved surprisingly resilient.',
      ne: 'सन् २०२० को बन्दाबन्दीले अन्तर्राष्ट्रिय पर्यटन र आन्तरिक यातायात ठप्प पार्दा दशकौँपछिको पहिलो नकारात्मक नमूना आर्थिक वृद्धि देखियो, यद्यपि औपचारिक विप्रेषण अपेक्षाकृत स्थिर रह्यो।',
    },
    statHighlight: {
      label: { en: 'Sample 2020 GDP Contraction', ne: '२०२० को नमूना जीडीपी संकुचन' },
      value: '-2.4%',
      numericTarget: -2.4,
      suffix: '%',
    },
    facts: [
      {
        text: {
          en: 'International tourist arrivals fell by more than 80% in sample figures across 2020–2021.',
          ne: 'सन् २०२०–२०२१ मा अन्तर्राष्ट्रिय पर्यटक आगमन नमूना तथ्याङ्कमा ८०% भन्दा बढीले घट्यो।',
        },
        sourceName: 'National Statistics Office',
        sourceUrl: 'https://nsonepal.gov.np',
      },
      {
        text: {
          en: 'Digital transfers and formal banking shifts helped keep remittance inflows steady despite initial returnee waves.',
          ne: 'सुरुवाती श्रमिक फिर्तीका बाबजुद डिजिटल कारोबार र औपचारिक बैंकिङ प्रणालीका कारण विप्रेषण स्थिर रह्यो।',
        },
        sourceName: 'Nepal Rastra Bank',
        sourceUrl: 'https://www.nrb.org.np',
      },
      {
        text: {
          en: 'Refinancing facilities and loose pandemic liquidity later contributed to credit-led import surges in 2021–2022.',
          ne: 'महामारीकालीन सहुलियत कर्जा र तरलता विस्तारले पछि सन् २०२१–२०२२ मा कर्जा-आधारित आयात वृद्धि गरायो।',
        },
        sourceName: 'Nepal Rastra Bank',
        sourceUrl: 'https://www.nrb.org.np',
      },
    ],
    linkedIndicators: ['gdpGrowth', 'touristArrivals', 'remittancesPctGdp'],
    beforeAfter: {
      metricLabel: { en: 'Tourist Arrivals (Sample, Thousands)', ne: 'पर्यटक आगमन (नमूना, हजारमा)' },
      unit: 'k',
      beforeLabel: { en: 'Pre-COVID (2019 / BS 2075-76)', ne: 'कोभिड पूर्व (२०१९)' },
      beforeValue: 1197,
      afterLabel: { en: 'Pandemic Low (2021 / BS 2077-78)', ne: 'महामारी न्यून (२०२१)' },
      afterValue: 151,
      note: {
        en: 'Travel restrictions and border closures halted trekking and hospitality.',
        ne: 'यात्रा प्रतिबन्ध र सीमा बन्दले पदयात्रा र होटल व्यवसाय प्रभावित भयो।',
      },
    },
    sourceName: 'Nepal Rastra Bank & World Bank',
    sourceUrl: 'https://data.worldbank.org/country/nepal',
  },
  {
    id: 'hydropower-export',
    year: 2021,
    yearRangeLabel: '2021–2024',
    bsYear: 'BS 2078–2081',
    category: 'energy',
    title: {
      en: 'Hydropower & Electricity Export Milestones',
      ne: 'जलविद्युत उत्पादन र विद्युत निर्यात कोसेढुङ्गा',
    },
    summary: {
      en: 'Commissioning of Upper Tamakoshi (456 MW) and private IPP projects ended dry-season load-shedding legacy and enabled wet-season cross-border electricity exports to India and agreements toward Bangladesh.',
      ne: 'माथिल्लो तामाकोशी (४५६ मेगावाट) र निजी क्षेत्रका आयोजना सञ्चालनमा आएपछि लोडसेडिङ अन्त्य हुँदै वर्षायाममा भारत तथा बङ्गलादेशतर्फ विद्युत निर्यात सुरु भयो।',
    },
    statHighlight: {
      label: { en: 'Installed Grid Milestone', ne: 'राष्ट्रिय ग्रिड क्षमता लक्ष्य' },
      value: '3,000+ MW',
      numericTarget: 3100,
      suffix: ' MW',
    },
    facts: [
      {
        text: {
          en: 'Nepal transitioned from a net power importer to exporting surplus monsoon electricity via India’s power exchange.',
          ne: 'नेपाल खुद विद्युत आयातकर्ताबाट वर्षायाममा भारतीय ऊर्जा बजारमार्फत अतिरिक्त विद्युत निर्यातकर्ता बन्न सफल भयो।',
        },
        sourceName: 'Ministry of Finance',
        sourceUrl: 'https://mof.gov.np',
      },
      {
        text: {
          en: 'Long-term power trade frameworks aim to export thousands of megawatts regionally over the next decade.',
          ne: 'दीर्घकालीन विद्युत व्यापार सम्झौताहरूले आगामी दशकमा क्षेत्रीय बजारमा हजारौँ मेगावाट निर्यात गर्ने लक्ष्य राखेका छन्।',
        },
        sourceName: 'World Bank',
        sourceUrl: 'https://data.worldbank.org/country/nepal',
      },
      {
        text: {
          en: 'Seasonal river flow variability still requires winter imports and storage reservoir investments.',
          ne: 'नदीको मौसमी बहाव भिन्नताका कारण हिउँदमा आयात र जलाशययुक्त आयोजनामा लगानी अझै आवश्यक छ।',
        },
        sourceName: 'Nepal Rastra Bank',
        sourceUrl: 'https://www.nrb.org.np',
      },
    ],
    linkedIndicators: ['exports', 'gdpGrowth'],
    sourceName: 'Ministry of Finance & World Bank',
    sourceUrl: 'https://mof.gov.np',
  },
  {
    id: 'import-restrictions-2022',
    year: 2022,
    yearRangeLabel: '2022–2023',
    bsYear: 'BS 2078–2080',
    category: 'policy',
    title: {
      en: '2022 Import Restrictions & Forex Pressure',
      ne: '२०७८/७९ को आयात प्रतिबन्ध र विदेशी मुद्रा दबाब',
    },
    summary: {
      en: 'A post-pandemic surge in fuel, vehicle, and luxury imports depleted foreign exchange reserves in 2022, prompting Nepal Rastra Bank and the government to tighten LC cash margins and temporarily ban non-essential imports.',
      ne: 'महामारीपछिको इन्धन, सवारीसाधन र विलासी वस्तुको उच्च आयातले विदेशी मुद्रा सञ्चितिमा दबाब पारेपछि नेपाल राष्ट्र बैंक र सरकारले प्रतीतपत्र कडाइ तथा अस्थायी आयात प्रतिबन्ध लगायो।',
    },
    statHighlight: {
      label: { en: 'Sample FY2022 Trade Deficit', ne: 'आ.व. २०७८/७९ नमूना व्यापार घाटा' },
      value: '1,720 Bn',
      numericTarget: 1720,
      suffix: ' Bn',
    },
    facts: [
      {
        text: {
          en: 'Global commodity inflation and credit growth pushed sample merchandise imports near NPR 1,920 billion in FY2022.',
          ne: 'विश्वव्यापी मूल्यवृद्धि र कर्जा विस्तारले आ.व. २०७८/७९ मा नमूना वस्तु आयात १,९२० अर्ब नजिक पुर्‍यायो।',
        },
        sourceName: 'Nepal Rastra Bank',
        sourceUrl: 'https://www.nrb.org.np',
      },
      {
        text: {
          en: 'Temporary bans on passenger cars, high-end electronics, and liquor helped rebuild foreign exchange reserve coverage.',
          ne: 'कार, महँगा इलेक्ट्रोनिक्स र मदिरा आयातमा लगाइएको अस्थायी प्रतिबन्धले विदेशी मुद्रा सञ्चिति पुनर्निर्माण गर्न मद्दत गर्‍यो।',
        },
        sourceName: 'Ministry of Finance',
        sourceUrl: 'https://mof.gov.np',
      },
      {
        text: {
          en: 'Tightened import and monetary policy cooled domestic demand, slowing sample FY2023 GDP growth and customs revenue.',
          ne: 'कडाइ गरिएको मौद्रिक तथा आयात नीतिले आन्तरिक माग र भन्सार राजस्व घट्दा आ.व. २०७९/८० को आर्थिक वृद्धिदर सुस्तायो।',
        },
        sourceName: 'World Bank',
        sourceUrl: 'https://data.worldbank.org/country/nepal',
      },
    ],
    linkedIndicators: ['imports', 'tradeDeficit', 'inflation', 'exchangeRate'],
    beforeAfter: {
      metricLabel: { en: 'Merchandise Imports (Sample, NPR Bn)', ne: 'वस्तु आयात (नमूना, अर्ब नेरु)' },
      unit: ' Bn',
      beforeLabel: { en: 'Peak Import Year (2022 / BS 2078-79)', ne: 'उच्चतम आयात (२०२२)' },
      beforeValue: 1920,
      afterLabel: { en: 'Post-Tightening (2023 / BS 2079-80)', ne: 'कडाइ पश्चात् (२०२३)' },
      afterValue: 1612,
      note: {
        en: 'Policy tightening reduced import outflows and stabilized forex reserves.',
        ne: 'नीतिगत कडाइले आयात बहिर्गमन घटायो र विदेशी मुद्रा सञ्चिति स्थिर बनायो।',
      },
    },
    sourceName: 'Nepal Rastra Bank & MoF',
    sourceUrl: 'https://www.nrb.org.np',
  },
  {
    id: 'ldc-graduation',
    year: 2026,
    yearRangeLabel: '2021–2026',
    bsYear: 'BS 2078–2083',
    category: 'policy',
    title: {
      en: 'Planned Graduation from LDC Status',
      ne: 'अतिकम विकसित राष्ट्र (LDC) बाट स्तरोन्नति तयारी',
    },
    summary: {
      en: 'Scheduled for November 2026 after meeting UN human asset and economic vulnerability thresholds, graduation brings diplomatic prestige alongside gradual phase-out of preferential trade tariffs and concessional aid.',
      ne: 'संयुक्त राष्ट्रसंघका मानव सम्पत्ति र आर्थिक जोखिम सूचकांक पूरा गरी सन् २०२६ नोभेम्बरमा स्तरोन्नति हुने तयारीसँगै सहुलियतपूर्ण व्यापार र सहायता क्रमशः घट्ने चुनौती छ।',
    },
    statHighlight: {
      label: { en: 'Target Graduation Year', ne: 'लक्षित स्तरोन्नति वर्ष' },
      value: '2026',
      numericTarget: 2026,
    },
    facts: [
      {
        text: {
          en: 'Nepal met 2 of 3 UN LDC criteria (Human Assets Index and Economic & Environmental Vulnerability Index) despite lower per-capita GNI.',
          ne: 'प्रतिव्यक्ति आय कम रहे पनि नेपालले मानव सम्पत्ति र आर्थिक संवेदनशीलता गरी ३ मध्ये २ सूचक पूरा गरेको छ।',
        },
        sourceName: 'National Statistics Office',
        sourceUrl: 'https://nsonepal.gov.np',
      },
      {
        text: {
          en: 'Duty-free quota-free market access for textiles, carpets, and handicrafts in major export destinations faces transition timelines.',
          ne: 'गलैँचा, तयारी पोसाक र हस्तकलाजस्ता निर्यातमा प्राप्त भन्सारमुक्त सुविधा संक्रमणकालीन समयसीमाभित्र सीमित हुनेछ।',
        },
        sourceName: 'World Bank',
        sourceUrl: 'https://data.worldbank.org/country/nepal',
      },
      {
        text: {
          en: 'Smooth transition strategies emphasize logistics competitiveness, clean energy exports, and digital services.',
          ne: 'सहज संक्रमण रणनीतिले आपूर्ति शृङ्खला प्रतिस्पर्धात्मकता, स्वच्छ ऊर्जा र डिजिटल सेवा निर्यातमा जोड दिएको छ।',
        },
        sourceName: 'Ministry of Finance',
        sourceUrl: 'https://mof.gov.np',
      },
    ],
    linkedIndicators: ['exports', 'gdpGrowth'],
    sourceName: 'Ministry of Finance & World Bank',
    sourceUrl: 'https://mof.gov.np',
  },
];

/**
 * SAMPLE COMPOSITION DATASETS (Pie/Donut & Bar Charts)
 */
export const GDP_BY_SECTOR: CompositionItem[] = [
  { name: { en: 'Services & Trade', ne: 'सेवा र व्यापार' }, value: 62, color: '#1D4ED8', sourceName: 'NSO (Sample)' },
  { name: { en: 'Agriculture & Forestry', ne: 'कृषि तथा वन' }, value: 24, color: '#047857', sourceName: 'NSO (Sample)' },
  { name: { en: 'Industry, Construction & Energy', ne: 'उद्योग, निर्माण र ऊर्जा' }, value: 14, color: '#D97706', sourceName: 'NSO (Sample)' },
];

export const EXPORT_SHARE_COMPOSITION: CompositionItem[] = [
  { name: { en: 'Refined Oils & Agro-processed', ne: 'प्रशोधित तेल र कृषि उपज' }, value: 31, color: '#D97706', sourceName: 'NRB / Customs (Sample)' },
  { name: { en: 'Carpets, Textiles & Yarn', ne: 'गलैँचा, कपडा र धागो' }, value: 28, color: '#1D4ED8', sourceName: 'NRB / Customs (Sample)' },
  { name: { en: 'Tea, Cardamom & Spices', ne: 'चिया, अलैँची र मसला' }, value: 16, color: '#047857', sourceName: 'NRB / Customs (Sample)' },
  { name: { en: 'Electricity / Hydropower', ne: 'विद्युत / जलविद्युत' }, value: 12, color: '#0284C7', sourceName: 'MoF (Sample)' },
  { name: { en: 'Iron, Steel & Handicrafts', ne: 'फलाम, स्टील र हस्तकला' }, value: 13, color: '#64748B', sourceName: 'NRB / Customs (Sample)' },
];

export const REMITTANCE_SOURCE_COUNTRIES: CompositionItem[] = [
  { name: { en: 'GCC States (Qatar, UAE, Saudi)', ne: 'खाडी मुलुक (कतार, युएई, साउदी)' }, value: 44, color: '#1D4ED8', sourceName: 'NRB / World Bank (Sample)' },
  { name: { en: 'Malaysia & East Asia', ne: 'मलेसिया र पूर्वी एसिया' }, value: 21, color: '#0D9488', sourceName: 'NRB / World Bank (Sample)' },
  { name: { en: 'India', ne: 'भारत' }, value: 15, color: '#D97706', sourceName: 'NRB / World Bank (Sample)' },
  { name: { en: 'North America, Europe & Australia', ne: 'उत्तर अमेरिका, युरोप र अस्ट्रेलिया' }, value: 14, color: '#7C3AED', sourceName: 'NRB / World Bank (Sample)' },
  { name: { en: 'Other Destinations', ne: 'अन्य गन्तव्य' }, value: 6, color: '#64748B', sourceName: 'NRB / World Bank (Sample)' },
];

/**
 * SANKEY / REMITTANCE MONEY FLOW DATA (Sample %)
 */
export interface RemittanceFlowNode {
  id: string;
  label: BilingualText;
  sharePct: number;
  column: 0 | 1 | 2;
  color: string;
  note: BilingualText;
}

export interface RemittanceFlowLink {
  from: string;
  to: string;
  sharePct: number;
  color: string;
}

export const REMITTANCE_FLOW_NODES: RemittanceFlowNode[] = [
  {
    id: 'inflow',
    label: { en: 'Total Remittance Inflows', ne: 'कुल विप्रेषण आप्रवाह' },
    sharePct: 100,
    column: 0,
    color: '#047857',
    note: { en: '100% of formal & informal household transfers (sample model)', ne: '१००% घरायसी विप्रेषण रकम (नमूना मोडेल)' },
  },
  {
    id: 'consumption',
    label: { en: 'Daily Consumption & Education', ne: 'दैनिक उपभोग, स्वास्थ्य र शिक्षा' },
    sharePct: 54,
    column: 1,
    color: '#1D4ED8',
    note: { en: 'Food, schooling, healthcare, and household essentials', ne: 'खाद्यान्न, विद्यालय शिक्षा, स्वास्थ्य र घरायसी आवश्यकता' },
  },
  {
    id: 'housing_debt',
    label: { en: 'Loan Repayment & Housing', ne: 'ऋण भुक्तानी र आवास' },
    sharePct: 24,
    column: 1,
    color: '#D97706',
    note: { en: 'Migration loan payoff, land, and urban/rural construction', ne: 'वैदेशिक रोजगारी ऋण चुक्ता, जग्गा र घर निर्माण' },
  },
  {
    id: 'savings_invest',
    label: { en: 'Formal Savings & Micro-Enterprise', ne: 'बैंकिङ बचत र साना व्यवसाय' },
    sharePct: 22,
    column: 1,
    color: '#0D9488',
    note: { en: 'Bank deposits, cooperatives, and small enterprises', ne: 'बैंक निक्षेप, सहकारी र स्थानीय साना उद्यम' },
  },
  {
    id: 'import_leakage',
    label: { en: 'Imported Goods & Fuel Demand', ne: 'आयातित वस्तु र इन्धन माग' },
    sharePct: 52,
    column: 2,
    color: '#B91C1C',
    note: { en: 'Portion spent on imported consumer goods, electronics, and fuel', ne: 'आयातित उपभोग्य वस्तु, इलेक्ट्रोनिक्स र इन्धनमा बाहिरिने अंश' },
  },
  {
    id: 'domestic_economy',
    label: { en: 'Domestic Services & Liquidity', ne: 'आन्तरिक सेवा र तरलता प्रवाह' },
    sharePct: 48,
    column: 2,
    color: '#047857',
    note: { en: 'Circulates in local retail, schools, construction labor, and bank credit', ne: 'स्थानीय व्यापार, शिक्षा, निर्माण रोजगारी र बैंक कर्जामा प्रवाह' },
  },
];

export const REMITTANCE_FLOW_LINKS: RemittanceFlowLink[] = [
  { from: 'inflow', to: 'consumption', sharePct: 54, color: '#1D4ED8' },
  { from: 'inflow', to: 'housing_debt', sharePct: 24, color: '#D97706' },
  { from: 'inflow', to: 'savings_invest', sharePct: 22, color: '#0D9488' },
  { from: 'consumption', to: 'import_leakage', sharePct: 34, color: '#B91C1C' },
  { from: 'consumption', to: 'domestic_economy', sharePct: 20, color: '#047857' },
  { from: 'housing_debt', to: 'import_leakage', sharePct: 12, color: '#B91C1C' },
  { from: 'housing_debt', to: 'domestic_economy', sharePct: 12, color: '#047857' },
  { from: 'savings_invest', to: 'import_leakage', sharePct: 6, color: '#B91C1C' },
  { from: 'savings_invest', to: 'domestic_economy', sharePct: 16, color: '#047857' },
];

/**
 * PROVINCIAL SAMPLE DATA FOR MAP CHOROPLETH
 */
export type MapIndicatorKey =
  | 'gdpSharePct'
  | 'remittanceDependencyIdx'
  | 'hydropowerPotentialIdx'
  | 'tourismIntensityIdx'
  | 'perCapitaIndex';

export const MAP_INDICATOR_META: Record<
  MapIndicatorKey,
  { label: BilingualText; unit: string; description: BilingualText }
> = {
  gdpSharePct: {
    label: { en: 'Provincial Share of National GDP', ne: 'राष्ट्रिय जीडीपीमा प्रादेशिक हिस्सा' },
    unit: '%',
    description: { en: 'Estimated provincial contribution to national output (sample).', ne: 'राष्ट्रिय कुल उत्पादनमा प्रदेशको अनुमानित योगदान (नमूना)।' },
  },
  perCapitaIndex: {
    label: { en: 'Per-Capita Output Index (Avg = 100)', ne: 'प्रतिव्यक्ति उत्पादन सूचकांक (औसत = १००)' },
    unit: 'Idx',
    description: { en: 'Relative provincial output per resident compared to national baseline.', ne: 'राष्ट्रिय औसत १०० मानी प्रदेशको तुलनात्मक प्रतिव्यक्ति स्तर।' },
  },
  remittanceDependencyIdx: {
    label: { en: 'Migration & Remittance Intensity', ne: 'वैदेशिक रोजगारी र विप्रेषण सघनता' },
    unit: '/100',
    description: { en: 'Relative reliance of households on overseas migration (sample index).', ne: 'घरायसी अर्थतन्त्रमा वैदेशिक रोजगारीको सापेक्षिक निर्भरता (नमूना)।' },
  },
  hydropowerPotentialIdx: {
    label: { en: 'Hydropower Development Activity', ne: 'जलविद्युत विकास सक्रियता' },
    unit: '/100',
    description: { en: 'Concentration of operational & under-construction hydro corridors.', ne: 'सञ्चालित तथा निर्माणाधीन जलविद्युत कोरिडोरको सघनता।' },
  },
  tourismIntensityIdx: {
    label: { en: 'Tourism Corridor Intensity', ne: 'पर्यटन गतिविधि सघनता' },
    unit: '/100',
    description: { en: 'Concentration of heritage, trekking, and pilgrimage tourism.', ne: 'सम्पदा, पदयात्रा र धार्मिक पर्यटन गतिविधिको सघनता।' },
  },
};

export const PROVINCE_ECONOMY_DATA: ProvinceEconomyData[] = [
  {
    id: 'koshi',
    name: { en: 'Koshi Province', ne: 'कोशी प्रदेश' },
    capital: { en: 'Biratnagar', ne: 'विराटनगर' },
    gdpSharePct: 16,
    perCapitaIndex: 98,
    remittanceDependencyIdx: 76,
    hydropowerPotentialIdx: 82,
    tourismIntensityIdx: 74,
    keyDriver: {
      en: 'Agro-industry, tea/cardamom exports, Everest corridor, Arun hydro basin',
      ne: 'कृषि-उद्योग, चिया/अलैँची निर्यात, सगरमाथा पर्यटन र अरुण जलविद्युत क्षेत्र',
    },
    sourceName: 'National Statistics Office (Sample)',
  },
  {
    id: 'madhesh',
    name: { en: 'Madhesh Province', ne: 'मधेश प्रदेश' },
    capital: { en: 'Janakpur', ne: 'जनकपुर' },
    gdpSharePct: 13,
    perCapitaIndex: 68,
    remittanceDependencyIdx: 88,
    hydropowerPotentialIdx: 12,
    tourismIntensityIdx: 42,
    keyDriver: {
      en: 'Birgunj customs corridor, fertile Terai agriculture, high labor migration',
      ne: 'वीरगञ्ज भन्सार कोरिडोर, तराई कृषि उत्पादन र उच्च वैदेशिक रोजगारी',
    },
    sourceName: 'National Statistics Office (Sample)',
  },
  {
    id: 'bagmati',
    name: { en: 'Bagmati Province', ne: 'बागमती प्रदेश' },
    capital: { en: 'Hetauda', ne: 'हेटौँडा' },
    gdpSharePct: 36,
    perCapitaIndex: 158,
    remittanceDependencyIdx: 54,
    hydropowerPotentialIdx: 86,
    tourismIntensityIdx: 94,
    keyDriver: {
      en: 'Kathmandu financial/service hub, Tamakoshi/Trishuli hydro, northern China borders',
      ne: 'काठमाडौं वित्तीय/सेवा केन्द्र, तामाकोशी/त्रिशूली जलविद्युत, उत्तरी चीन नाका',
    },
    sourceName: 'National Statistics Office (Sample)',
  },
  {
    id: 'gandaki',
    name: { en: 'Gandaki Province', ne: 'गण्डकी प्रदेश' },
    capital: { en: 'Pokhara', ne: 'पोखरा' },
    gdpSharePct: 9,
    perCapitaIndex: 112,
    remittanceDependencyIdx: 84,
    hydropowerPotentialIdx: 90,
    tourismIntensityIdx: 92,
    keyDriver: {
      en: 'Annapurna/Pokhara tourism, Marshyangdi/Kali Gandaki hydro, remittances',
      ne: 'अन्नपूर्ण/पोखरा पर्यटन, मर्स्याङ्दी/कालीगण्डकी जलविद्युत र विप्रेषण',
    },
    sourceName: 'National Statistics Office (Sample)',
  },
  {
    id: 'lumbini',
    name: { en: 'Lumbini Province', ne: 'लुम्बिनी प्रदेश' },
    capital: { en: 'Deukhuri', ne: 'देउखुरी' },
    gdpSharePct: 14,
    perCapitaIndex: 86,
    remittanceDependencyIdx: 82,
    hydropowerPotentialIdx: 44,
    tourismIntensityIdx: 72,
    keyDriver: {
      en: 'Cement & manufacturing belt, Bhairahawa trade/airport, Lumbini pilgrimage',
      ne: 'सिमेन्ट तथा उत्पादन क्षेत्र, भैरहवा व्यापार/विमानस्थल र लुम्बिनी पर्यटन',
    },
    sourceName: 'National Statistics Office (Sample)',
  },
  {
    id: 'karnali',
    name: { en: 'Karnali Province', ne: 'कर्णाली प्रदेश' },
    capital: { en: 'Birendranagar', ne: 'वीरेन्द्रनगर' },
    gdpSharePct: 4,
    perCapitaIndex: 62,
    remittanceDependencyIdx: 68,
    hydropowerPotentialIdx: 78,
    tourismIntensityIdx: 46,
    keyDriver: {
      en: 'High-value herbs/Yarsagumba, vast untapped hydro potential, connectivity focus',
      ne: 'जडीबुटी/यार्सागुम्बा, विशाल जलविद्युत सम्भावना र सडक सञ्जाल विस्तार',
    },
    sourceName: 'National Statistics Office (Sample)',
  },
  {
    id: 'sudurpashchim',
    name: { en: 'Sudurpashchim Province', ne: 'सुदूरपश्चिम प्रदेश' },
    capital: { en: 'Godawari', ne: 'गोदावरी' },
    gdpSharePct: 8,
    perCapitaIndex: 70,
    remittanceDependencyIdx: 80,
    hydropowerPotentialIdx: 74,
    tourismIntensityIdx: 38,
    keyDriver: {
      en: 'Cross-border seasonal migration to India, West Seti/Mahakali hydro potential',
      ne: 'भारततर्फ मौसमी श्रम आप्रवासन, पश्चिम सेती/महाकाली जलविद्युत सम्भावना',
    },
    sourceName: 'National Statistics Office (Sample)',
  },
];

/**
 * GLOSSARY ENTRIES FOR INLINE TOOLTIPS
 */
export const GLOSSARY_TERMS: Record<string, GlossaryEntry> = {
  'trade deficit': {
    key: 'trade deficit',
    term: { en: 'Trade Deficit', ne: 'व्यापार घाटा' },
    definition: {
      en: 'When a country imports more goods (by monetary value) than it exports over a year.',
      ne: 'कुनै देशले वर्षभरि निर्यात गर्ने वस्तुभन्दा आयात गर्ने वस्तुको मूल्य बढी हुनु।',
    },
    example: {
      en: 'Nepal imports fuel, machinery, and consumer goods far exceeding physical goods exports.',
      ne: 'नेपालले इन्धन, मेसिनरी र उपभोग्य वस्तु ठूलो मात्रामा आयात गर्छ।',
    },
    sourceName: 'Nepal Rastra Bank',
  },
  remittance: {
    key: 'remittance',
    term: { en: 'Remittance', ne: 'विप्रेषण' },
    definition: {
      en: 'Money sent home by citizens working abroad to support households and savings.',
      ne: 'विदेशमा काम गर्ने नागरिकले घरपरिवार र बचतका लागि स्वदेश पठाउने रकम।',
    },
    example: {
      en: 'Accounts for roughly a quarter of Nepal’s GDP in sample series.',
      ne: 'नेपालको नमूना जीडीपीको करिब एक-चौथाइ हिस्सा ओगट्छ।',
    },
    sourceName: 'World Bank',
  },
  inflation: {
    key: 'inflation',
    term: { en: 'Inflation', ne: 'मुद्रास्फीति' },
    definition: {
      en: 'The rate at which average prices for everyday food, transport, and services rise.',
      ne: 'दैनिक खाद्यान्न, यातायात र सेवाहरूको औसत मूल्यवृद्धि हुने दर।',
    },
    example: {
      en: 'Supply shocks like the 2015 border blockade pushed inflation sharply higher.',
      ne: '२०७२ को नाकाबन्दीजस्तो आपूर्ति अवरोधले मूल्यवृद्धि तीव्र पारेको थियो।',
    },
    sourceName: 'Nepal Rastra Bank',
  },
  'forex reserves': {
    key: 'forex reserves',
    term: { en: 'Forex Reserves', ne: 'विदेशी मुद्रा सञ्चिति' },
    definition: {
      en: 'Foreign currency holdings kept by the central bank to pay for imports and stabilize currency.',
      ne: 'आयात भुक्तानी र मुद्रा स्थायित्वका लागि केन्द्रीय बैंकसँग रहेको विदेशी मुद्रा मौज्दात।',
    },
    example: {
      en: 'Measured by how many months of prospective imports the reserves can cover.',
      ne: 'सञ्चितिले कति महिनाको वस्तु तथा सेवा आयात धान्न सक्छ भन्ने आधारमा नापिन्छ।',
    },
    sourceName: 'Nepal Rastra Bank',
  },
  'ldc graduation': {
    key: 'ldc graduation',
    term: { en: 'LDC Graduation', ne: 'एलडीसी स्तरोन्नति' },
    definition: {
      en: 'Transition out of the UN Least Developed Country category into Developing Country status.',
      ne: 'संयुक्त राष्ट्रसंघको अतिकम विकसित राष्ट्र सूचीबाट विकासशील राष्ट्रको श्रेणीमा उक्लने प्रक्रिया।',
    },
    example: {
      en: 'Targeted for November 2026, ending certain zero-tariff export privileges over time.',
      ne: 'सन् २०२६ नोभेम्बरमा लक्षित, जसपछि केही भन्सारमुक्त निर्यात सुविधा क्रमशः हट्नेछन्।',
    },
    sourceName: 'Ministry of Finance',
  },
  'fiscal federalism': {
    key: 'fiscal federalism',
    term: { en: 'Fiscal Federalism', ne: 'वित्तीय संघीयता' },
    definition: {
      en: 'Division of taxing powers, budgets, and spending across federal, provincial, and local governments.',
      ne: 'संघ, प्रदेश र स्थानीय तहबीच कर अधिकार, राजस्व र खर्च जिम्मेवारीको बाँडफाँड।',
    },
    example: {
      en: 'Implemented across Nepal’s 7 provinces and 753 municipalities after 2017.',
      ne: '२०७४ पछि ७ प्रदेश र ७५३ स्थानीय तहमा लागू गरिएको प्रणाली।',
    },
    sourceName: 'Ministry of Finance',
  },
  'bikram sambat': {
    key: 'bikram sambat',
    term: { en: 'Bikram Sambat (BS)', ne: 'विक्रम संवत् (वि.सं.)' },
    definition: {
      en: 'Nepal’s official solar calendar, roughly 56.7 years ahead of the Gregorian calendar.',
      ne: 'नेपालको आधिकारिक सौर्य पात्रो, जुन ग्रेगोरियन पात्रोभन्दा करिब ५६.७ वर्ष अगाडि छ।',
    },
    example: {
      en: 'Fiscal years begin in Shrawan (mid-July), e.g., FY 2080/81.',
      ne: 'नेपालको आर्थिक वर्ष साउन १ बाट सुरु हुन्छ, जस्तै आ.व. २०८०/८१।',
    },
    sourceName: 'Government of Nepal',
  },
};

/**
 * DID YOU KNOW? CAROUSEL CARDS
 */
export const DID_YOU_KNOW_CARDS: DidYouKnowCard[] = [
  {
    id: 'dyk-remit',
    kicker: { en: 'Macro Cushion', ne: 'समष्टिगत टेवा' },
    headline: {
      en: 'Remittances finance over 4× Nepal’s goods exports',
      ne: 'विप्रेषणले नेपालको वस्तु निर्यातको ४ गुणाभन्दा बढी आर्जन भित्र्याउँछ',
    },
    detail: {
      en: 'In sample post-2020 figures, overseas worker transfers consistently fund imports that merchandise exports alone cannot cover.',
      ne: '२०२० पछिको नमूना तथ्याङ्कमा वैदेशिक रोजगारीको रकमले वस्तु निर्यातले नपुग्ने आयात भुक्तानी धानेको देखिन्छ।',
    },
    statValue: '~25% GDP',
    iconName: 'globe',
    sourceName: 'Nepal Rastra Bank',
    sourceUrl: 'https://www.nrb.org.np',
  },
  {
    id: 'dyk-hydro',
    kicker: { en: 'Clean Energy Shift', ne: 'स्वच्छ ऊर्जा रूपान्तरण' },
    headline: {
      en: 'Nepal switched from winter blackouts to wet-season exports',
      ne: 'लोडसेडिङबाट वर्षायामको विद्युत निर्यातकर्ताको यात्रा',
    },
    detail: {
      en: 'Adding large public and private hydropower plants turned monsoon river flows into cross-border foreign exchange earnings.',
      ne: 'सार्वजनिक र निजी जलविद्युत आयोजनाहरू थपिएपछि वर्षायामको विद्युत निर्यातबाट विदेशी मुद्रा आर्जन सुरु भएको छ।',
    },
    statValue: '456+ MW Flagship',
    iconName: 'zap',
    sourceName: 'Ministry of Finance',
    sourceUrl: 'https://mof.gov.np',
  },
  {
    id: 'dyk-peg',
    kicker: { en: 'Monetary Anchor', ne: 'मौद्रिक आधार' },
    headline: {
      en: 'The Nepalese Rupee has been pegged to the Indian Rupee at 1.60',
      ne: 'नेपाली रुपैयाँ भारतीय रुपैयाँसँग १.६० दरमा स्थिर विनिमयमा आबद्ध छ',
    },
    detail: {
      en: 'Since 1993, NPR 160 = INR 100 has anchored trade with Nepal’s largest partner, meaning USD shifts track INR movements.',
      ne: 'सन् १९९३ देखि नेरु १६० = भारु १०० दर कायम रहँदा डलर विनिमय दर पनि भारुसँगै उतारचढाव हुन्छ।',
    },
    statValue: '1.60 Peg',
    iconName: 'landmark',
    sourceName: 'Nepal Rastra Bank',
    sourceUrl: 'https://www.nrb.org.np',
  },
  {
    id: 'dyk-fiscal',
    kicker: { en: 'Calendar & Budgets', ne: 'पात्रो र आर्थिक वर्ष' },
    headline: {
      en: 'Nepal’s fiscal year runs mid-July to mid-July (Shrawan–Ashadh)',
      ne: 'नेपालको आर्थिक वर्ष साउनदेखि असार मसान्तसम्म चल्छ',
    },
    detail: {
      en: 'Mandated by the 2015 Constitution, the federal budget is presented every Jestha 15 (late May) so procurement begins on time.',
      ne: 'संविधानअनुसार हरेक वर्ष जेठ १५ मा बजेट पेश गरिन्छ ताकि साउनबाट विकास खर्च सुरु हुन सकोस्।',
    },
    statValue: 'Jestha 15',
    iconName: 'compass',
    sourceName: 'Ministry of Finance',
    sourceUrl: 'https://mof.gov.np',
  },
  {
    id: 'dyk-services',
    kicker: { en: 'Structural Change', ne: 'संरचनात्मक परिवर्तन' },
    headline: {
      en: 'Services now represent over 60% of sample GDP, overtaking farming',
      ne: 'सेवा क्षेत्रले नमूना जीडीपीको ६०% नाघ्दै कृषिलाई उछिनेको छ',
    },
    detail: {
      en: 'Wholesale trade, transport, banking, education, and tourism have steadily expanded faster than traditional agriculture.',
      ne: 'थोक व्यापार, यातायात, बैंकिङ, शिक्षा र पर्यटन कृषि क्षेत्रभन्दा तीव्र गतिमा विस्तार भएका छन्।',
    },
    statValue: '~62% Services',
    iconName: 'trending',
    sourceName: 'National Statistics Office',
    sourceUrl: 'https://nsonepal.gov.np',
  },
  {
    id: 'dyk-ldc',
    kicker: { en: '2026 Milestone', ne: '२०२६ को कोसेढुङ्गा' },
    headline: {
      en: 'Nepal is preparing for LDC graduation in November 2026',
      ne: 'सन् २०२६ नोभेम्बरमा अतिकम विकसित सूचीबाट स्तरोन्नति हुँदै',
    },
    detail: {
      en: 'Graduation signals progress in health and education while urging exporters to compete without blanket duty-free LDC perks.',
      ne: 'स्तरोन्नतिले स्वास्थ्य र शिक्षामा प्रगति देखाउँछ भने निर्यातकर्तालाई प्रतिस्पर्धात्मक बन्न प्रेरित गर्छ।',
    },
    statValue: 'Nov 2026',
    iconName: 'mountain',
    sourceName: 'World Bank',
    sourceUrl: 'https://data.worldbank.org/country/nepal',
  },
];

/**
 * 10-QUESTION EDUCATIONAL QUIZ
 */
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: {
      en: 'Which sector contributes the largest share of Nepal’s GDP today (sample structural data)?',
      ne: 'हाल नेपालको कुल गार्हस्थ्य उत्पादन (जीडीपी) मा कुन क्षेत्रको योगदान सबैभन्दा ठूलो छ?',
    },
    options: [
      { en: 'Agriculture & Forestry', ne: 'कृषि तथा वन' },
      { en: 'Services & Trade', ne: 'सेवा र व्यापार' },
      { en: 'Heavy Manufacturing', ne: 'ठूला उत्पादन उद्योग' },
      { en: 'Mining & Quarrying', ne: 'खानी तथा उत्खनन' },
    ],
    correctIndex: 1,
    explanation: {
      en: 'While agriculture employs many households, services (trade, finance, transport, tourism, public services) generate over 60% of GDP.',
      ne: 'कृषिमा धेरै जनसंख्या संलग्न रहे पनि व्यापार, बैंकिङ, यातायात र पर्यटनजस्ता सेवा क्षेत्रले ६०% भन्दा बढी जीडीपी ओगट्छ।',
    },
    sourceName: 'National Statistics Office',
    sourceUrl: 'https://nsonepal.gov.np',
  },
  {
    id: 'q2',
    question: {
      en: 'What two combined shocks pushed FY2015/16 (BS 2072/73) growth near zero in sample figures?',
      ne: 'आ.व. २०७२/७३ मा आर्थिक वृद्धिदर शून्य नजिक झर्नुमा कुन दुई मुख्य कारण थिए?',
    },
    options: [
      { en: '2015 Earthquake and Southern Border Blockade', ne: '२०७२ को भूकम्प र दक्षिणी सीमा नाकाबन्दी' },
      { en: 'Asian Financial Crisis and Oil Discovery', ne: 'एसियाली वित्तीय संकट र तेल उत्खनन' },
      { en: 'Hydropower Oversupply and Deflation', ne: 'विद्युत अधिक उत्पादन र मूल्य गिरावट' },
      { en: 'Currency Revaluation and Tourism Boom', ne: 'मुद्रा अधिमूल्यन र पर्यटन वृद्धि' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'The April 2015 earthquakes damaged infrastructure and homes, while southern border disruptions halted fuel and raw material imports.',
      ne: '२०७२ वैशाखको भूकम्पले भौतिक संरचना नष्ट गर्‍यो भने सीमा अवरोधले इन्धन र कच्चा पदार्थ आपूर्ति रोक्यो।',
    },
    sourceName: 'Ministry of Finance',
    sourceUrl: 'https://mof.gov.np',
  },
  {
    id: 'q3',
    question: {
      en: 'Why did Nepal temporarily ban luxury and vehicle imports in 2022 (BS 2078/79)?',
      ne: 'सन् २०२२ (वि.सं. २०७८/७९) मा नेपालले विलासी वस्तु र सवारी आयातमा अस्थायी रोक किन लगायो?',
    },
    options: [
      { en: 'To stop domestic car manufacturing', ne: 'स्वदेशी कार उद्योग रोक्न' },
      { en: 'To protect rapidly falling foreign exchange reserves', ne: 'तीव्र रूपमा घटिरहेको विदेशी मुद्रा सञ्चिति जोगाउन' },
      { en: 'To comply with LDC graduation rules', ne: 'एलडीसी स्तरोन्नति नियम पालना गर्न' },
      { en: 'Because tourism arrivals were too high', ne: 'पर्यटक आगमन अत्यधिक भएकाले' },
    ],
    correctIndex: 1,
    explanation: {
      en: 'Post-COVID credit growth and rising global fuel prices widened the trade deficit, draining forex reserves until import restrictions stabilized them.',
      ne: 'कोभिडपछिको कर्जा विस्तार र विश्वव्यापी इन्धन मूल्यवृद्धिले व्यापार घाटा बढाउँदा विदेशी मुद्रा सञ्चिति जोगाउन कडाइ गरिएको थियो।',
    },
    sourceName: 'Nepal Rastra Bank',
    sourceUrl: 'https://www.nrb.org.np',
  },
  {
    id: 'q4',
    question: {
      en: 'At what fixed exchange rate is the Nepalese Rupee pegged to the Indian Rupee?',
      ne: 'नेपाली रुपैयाँ भारतीय रुपैयाँसँग कुन स्थिर दरमा आबद्ध छ?',
    },
    options: [
      { en: 'NPR 1.00 = INR 1.00', ne: 'नेरु १.०० = भारु १.००' },
      { en: 'NPR 1.60 = INR 1.00', ne: 'नेरु १.६० = भारु १.००' },
      { en: 'NPR 2.25 = INR 1.00', ne: 'नेरु २.२५ = भारु १.००' },
      { en: 'It floats freely every hour', ne: 'हरेक घण्टा स्वतन्त्र रूपमा परिवर्तन हुन्छ' },
    ],
    correctIndex: 1,
    explanation: {
      en: 'Nepal maintains a currency peg of NPR 160 per INR 100 since 1993 to stabilize trade and prices with its largest trading partner.',
      ne: 'सन् १९९३ देखि नेपालको प्रमुख व्यापारिक साझेदार भारतसँग मूल्य र व्यापार स्थायित्वका लागि नेरु १६० = भारु १०० दर कायम छ।',
    },
    sourceName: 'Nepal Rastra Bank',
    sourceUrl: 'https://www.nrb.org.np',
  },
  {
    id: 'q5',
    question: {
      en: 'Which hydroelectric project (456 MW) marked a turning point toward ending load-shedding and boosting wet-season exports?',
      ne: 'लोडसेडिङ अन्त्य र वर्षायामको विद्युत निर्यातमा कुन ४५६ मेगावाटको आयोजना कोसेढुङ्गा बन्यो?',
    },
    options: [
      { en: 'Upper Tamakoshi', ne: 'माथिल्लो तामाकोशी' },
      { en: 'Kulekhani I', ne: 'कुलेखानी पहिलो' },
      { en: 'Pharping Hydro', ne: 'फर्पिङ जलविद्युत' },
      { en: 'Phewa Powerhouse', ne: 'फेवा विद्युत गृह' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Upper Tamakoshi (456 MW) in Dolakha significantly expanded domestic peak generation capacity upon commissioning in 2021.',
      ne: 'दोलखाको माथिल्लो तामाकोशी (४५६ मेगावाट) सन् २०२१ मा सञ्चालनमा आएपछि राष्ट्रिय ग्रिड क्षमतामा ठूलो योगदान पुग्यो।',
    },
    sourceName: 'Ministry of Finance',
    sourceUrl: 'https://mof.gov.np',
  },
  {
    id: 'q6',
    question: {
      en: 'How does Nepal’s fiscal federalism budget flow under the 2015 Constitution?',
      ne: '२०७२ को संविधानअनुसार नेपालको वित्तीय संघीयतामा बजेट संरचना कस्तो छ?',
    },
    options: [
      { en: 'Only one central ministry spends all public funds', ne: 'केन्द्र सरकारको एउटै मन्त्रालयले मात्र खर्च गर्छ' },
      { en: 'Grants and revenue sharing flow across Federal, 7 Provincial, and 753 Local governments', ne: 'संघ, ७ प्रदेश र ७५३ स्थानीय तहबीच राजस्व र अनुदान बाँडफाँड हुन्छ' },
      { en: 'Provinces collect all income taxes and fund the center', ne: 'प्रदेशले सबै आयकर संकलन गरी केन्द्रलाई पठाउँछ' },
      { en: 'Municipalities are funded solely by tourism fees', ne: 'स्थानीय तह पर्यटन शुल्कबाट मात्र चल्छन्' },
    ],
    correctIndex: 1,
    explanation: {
      en: 'The federal government distributes four types of fiscal transfers plus revenue-sharing allocations to 7 provinces and 753 local levels.',
      ne: 'संघीय सरकारले ७ प्रदेश र ७५३ स्थानीय तहलाई चार प्रकारका अनुदान र राजस्व बाँडफाँडमार्फत स्रोत हस्तान्तरण गर्छ।',
    },
    sourceName: 'Ministry of Finance',
    sourceUrl: 'https://mof.gov.np',
  },
  {
    id: 'q7',
    question: {
      en: 'Which border crossing handles the largest share of Nepal’s overland customs volume with India?',
      ne: 'भारतसँगको स्थलगत भन्सार व्यापारमा सबैभन्दा ठूलो हिस्सा कुन नाकाले ओगट्छ?',
    },
    options: [
      { en: 'Rasuwagadhi – Kerung', ne: 'रसुवागढी – केरुङ' },
      { en: 'Birgunj – Raxaul', ne: 'वीरगञ्ज – रक्सौल' },
      { en: 'Korala – Mustang', ne: 'कोरला – मुस्ताङ' },
      { en: 'Darchula – Dharchula', ne: 'दार्चुला – धार्चुला' },
    ],
    correctIndex: 1,
    explanation: {
      en: 'Birgunj (Madhesh Province) with its rail-linked dry port is Nepal’s busiest customs gateway for fuel, industrial inputs, and consumer imports.',
      ne: 'रेलमार्गसहितको सुक्खा बन्दरगाह रहेको वीरगञ्ज नाका इन्धन र औद्योगिक कच्चा पदार्थ आयातको प्रमुख द्वार हो।',
    },
    sourceName: 'Nepal Rastra Bank',
    sourceUrl: 'https://www.nrb.org.np',
  },
  {
    id: 'q8',
    question: {
      en: 'During COVID-19 (2020), what happened to Nepal’s tourist arrivals vs. formal remittances?',
      ne: 'कोभिड–१९ (सन् २०२०) का बेला पर्यटन आगमन र औपचारिक विप्रेषणमा कस्तो प्रभाव देखियो?',
    },
    options: [
      { en: 'Both doubled simultaneously', ne: 'दुवै एकैसाथ दोब्बर भए' },
      { en: 'Tourist arrivals collapsed sharply while formal remittances stayed resilient', ne: 'पर्यटन आगमन भारी गिरावट भयो तर औपचारिक विप्रेषण अपेक्षाकृत स्थिर रह्यो' },
      { en: 'Remittances dropped to zero while tourism boomed', ne: 'विप्रेषण शून्य भयो र पर्यटन बढ्यो' },
      { en: 'Neither sector experienced any change', ne: 'कुनै पनि क्षेत्रमा परिवर्तन आएन' },
    ],
    correctIndex: 1,
    explanation: {
      en: 'Global travel bans crushed tourism by over 80%, yet digital banking shifts kept formal remittance inflows remarkably steady.',
      ne: 'हवाई उडान बन्दले पर्यटन ८०% भन्दा बढी घट्यो, तर औपचारिक बैंकिङ माध्यमबाट आउने विप्रेषण स्थिर रह्यो।',
    },
    sourceName: 'World Bank',
    sourceUrl: 'https://data.worldbank.org/country/nepal',
  },
  {
    id: 'q9',
    question: {
      en: 'What is a key economic trade-off of Nepal’s planned 2026 LDC graduation?',
      ne: 'सन् २०२६ मा हुने एलडीसी स्तरोन्नतिको मुख्य आर्थिक चुनौती के हो?',
    },
    options: [
      { en: 'Gradual phase-out of LDC duty-free market access and some concessional aid', ne: 'एलडीसी लक्षित भन्सारमुक्त निर्यात सुविधा र सहुलियतपूर्ण सहायता क्रमशः घट्नु' },
      { en: 'Mandatory switch to the Euro currency', ne: 'युरो मुद्रा अनिवार्य रूपमा लागू गर्नु' },
      { en: 'Loss of domestic hydropower rights', ne: 'स्वदेशी जलविद्युत अधिकार गुम्नु' },
      { en: 'Ending all trade with neighboring countries', ne: 'छिमेकी देशसँगको सबै व्यापार बन्द हुनु' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Graduating brings global recognition but requires Nepali exporters to compete without automatic LDC preferential tariffs after transition periods.',
      ne: 'स्तरोन्नतिले अन्तर्राष्ट्रिय प्रतिष्ठा बढाउँछ तर संक्रमणकालीन अवधिपछि स्वचालित भन्सार सहुलियतबिना नै निर्यात प्रतिस्पर्धा गर्नुपर्ने हुन्छ।',
    },
    sourceName: 'World Bank',
    sourceUrl: 'https://data.worldbank.org/country/nepal',
  },
  {
    id: 'q10',
    question: {
      en: 'On what Bikram Sambat date is Nepal’s federal annual budget constitutionally required to be presented?',
      ne: 'नेपालको संविधानअनुसार संघीय वार्षिक बजेट कुन मितिमा पेश गर्नुपर्ने व्यवस्था छ?',
    },
    options: [
      { en: 'Baisakh 1', ne: 'वैशाख १' },
      { en: 'Jestha 15', ne: 'जेठ १५' },
      { en: 'Shrawan 1', ne: 'साउन १' },
      { en: 'Mangsir 10', ne: 'मंसिर १०' },
    ],
    correctIndex: 1,
    explanation: {
      en: 'Article 119 of the Constitution mandates budget presentation on Jestha 15 (late May) ahead of the Shrawan 1 fiscal year start.',
      ne: 'संविधानको धारा ११९ अनुसार साउन १ मा आर्थिक वर्ष सुरु हुनुअघि नै जेठ १५ मा बजेट पेश गर्ने व्यवस्था छ।',
    },
    sourceName: 'Ministry of Finance',
    sourceUrl: 'https://mof.gov.np',
  },
];

/**
 * STORY MODE CHAPTERS (Scroll-driven narrative across decades)
 */
export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'ch-1',
    era: '1990s – 2005',
    bsEra: 'BS 2047 – 2062',
    title: {
      en: 'Liberalization, Currency Peg & the First Wave of Migration',
      ne: 'उदारीकरण, मुद्रा स्थिरीकरण र वैदेशिक रोजगारीको सुरुवाती लहर',
    },
    narrative: {
      en: 'After 1990 economic reforms opened banking, aviation, and private manufacturing, Nepal fixed its currency peg at NPR 1.60 per Indian Rupee in 1993. Amid domestic conflict in the late 1990s and early 2000s, hundreds of thousands of young workers began seeking jobs in the Gulf and Malaysia, laying the foundation for a remittance-anchored economy.',
      ne: 'सन् १९९० को आर्थिक सुधारले बैंकिङ, उड्डयन र निजी उद्योग खोल्यो र सन् १९९३ मा नेरु-भारु विनिमय दर १.६० मा स्थिर गरियो। दशकको अन्त्यतिर आन्तरिक द्वन्द्वका कारण लाखौँ युवाहरू खाडी र मलेसियातर्फ जान थाले, जसले विप्रेषणमा आधारित अर्थतन्त्रको जग बसाल्यो।',
    },
    keyMetricLabel: { en: 'INR Currency Peg Anchor', ne: 'भारु विनिमय स्थिर दर' },
    keyMetricValue: '1.60 NPR/INR',
    highlightEventId: 'remittance-migration-rise',
    imageUrl: '/src/assets/images/hero_nepal_economy_1797089413621.jpg',
    imageCaption: {
      en: 'Fig. 1 — Kathmandu Valley urban growth bridging heritage commerce and modern services.',
      ne: 'चित्र १ — परम्परागत व्यापार र आधुनिक सेवा क्षेत्र जोड्दै काठमाडौं उपत्यकाको विस्तार।',
    },
    sourceName: 'Nepal Rastra Bank',
  },
  {
    id: 'ch-2',
    era: '2010 – 2018',
    bsEra: 'BS 2067 – 2075',
    title: {
      en: 'Seismic Shock, Supply Disruption & the Birth of Fiscal Federalism',
      ne: 'भूकम्पीय झट्का, आपूर्ति अवरोध र वित्तीय संघीयताको सुरुवात',
    },
    narrative: {
      en: 'Just as remittance inflows lifted household consumption and literacy, the 2015 Gorkha earthquake and subsequent southern border blockade tested economic resilience, pulling sample growth near zero in FY2016. Yet reconstruction spending and the rollout of a three-tier federal budget across 7 provinces and 753 local bodies sparked an immediate post-2017 rebound.',
      ne: 'विप्रेषणले उपभोग र साक्षरता उकासिरहेकै बेला २०७२ को भूकम्प र सीमा अवरोधले आ.व. २०७२/७३ को वृद्धिदर शून्य नजिक पुर्‍यायो। तर पुनर्निर्माण खर्च र ७ प्रदेश तथा ७५३ स्थानीय तहसहितको संघीय बजेट कार्यान्वयनले २०७४ पछि तीव्र पुनरुत्थान ल्यायो।',
    },
    keyMetricLabel: { en: 'Sample FY2017 Rebound', ne: 'आ.व. २०७३/७४ पुनरुत्थान' },
    keyMetricValue: '8.9% Growth',
    highlightEventId: 'earthquake-blockade',
    imageUrl: '/src/assets/images/story_trade_corridor_1797089413685.jpg',
    imageCaption: {
      en: 'Fig. 2 — Himalayan transit corridors connecting regional trade routes across rugged terrain.',
      ne: 'चित्र २ — दुर्गम हिमाली भूभाग हुँदै क्षेत्रीय व्यापार जोड्ने पहाडी यातायात कोरिडोर।',
    },
    sourceName: 'Ministry of Finance',
  },
  {
    id: 'ch-3',
    era: '2020 – 2023',
    bsEra: 'BS 2076 – 2080',
    title: {
      en: 'Pandemic Lockdowns, Import Squeeze & Hydropower Surplus',
      ne: 'महामारी बन्दाबन्दी, आयात कडाइ र जलविद्युत बचत',
    },
    narrative: {
      en: 'COVID-19 halted Nepal’s million-tourist momentum in 2020. As credit rebounded rapidly in 2021–2022, import bills surged and pressured foreign reserves, forcing temporary import bans in 2022. Simultaneously, Upper Tamakoshi and new private hydro plants finally ended chronic load-shedding and opened seasonal electricity exports.',
      ne: 'कोभिड–१९ ले सन् २०२० मा १० लाख पर्यटक आगमनको गति रोक्यो। २०२१–२०२२ मा कर्जा र आयात ह्वात्तै बढ्दा विदेशी मुद्रा सञ्चिति जोगाउन अस्थायी आयात प्रतिबन्ध लगाइयो। यही अवधिमा माथिल्लो तामाकोशीसहित नयाँ जलविद्युत आयोजनाले विद्युत निर्यातको ढोका खोल्यो।',
    },
    keyMetricLabel: { en: 'Sample 2022 Trade Deficit', ne: '२०२२ नमूना व्यापार घाटा' },
    keyMetricValue: 'NPR 1,720 Bn',
    highlightEventId: 'import-restrictions-2022',
    imageUrl: '/src/assets/images/story_hydropower_nepal_1797089414588.jpg',
    imageCaption: {
      en: 'Fig. 3 — Run-of-river and storage hydropower infrastructure turning monsoon rivers into exportable energy.',
      ne: 'चित्र ३ — वर्षायामको नदी प्रवाहलाई निर्यातयोग्य ऊर्जामा रूपान्तरण गर्ने जलविद्युत पूर्वाधार।',
    },
    sourceName: 'Nepal Rastra Bank & MoF',
  },
  {
    id: 'ch-4',
    era: '2024 – 2026+',
    bsEra: 'BS 2081 – 2083+',
    title: {
      en: 'Toward 2026 LDC Graduation & Productive Transformation',
      ne: '२०२६ एलडीसी स्तरोन्नति र उत्पादक रूपान्तरणतर्फ',
    },
    narrative: {
      en: 'As Nepal prepares to graduate from Least Developed Country status in November 2026, policymakers face a defining structural challenge: shifting from remittance-funded consumption imports toward competitive exports in clean energy, niche agriculture, tourism, and IT services.',
      ne: 'सन् २०२६ नोभेम्बरमा अतिकम विकसित राष्ट्रबाट स्तरोन्नति हुने संघारमा नेपालसामु विप्रेषण-आधारित आयातमुखी उपभोगबाट स्वच्छ ऊर्जा, विशिष्ट कृषि, पर्यटन र सूचना प्रविधि निर्याततर्फ अर्थतन्त्र मोड्ने प्रमुख दायित्व छ।',
    },
    keyMetricLabel: { en: 'Target Graduation Date', ne: 'लक्षित स्तरोन्नति मिति' },
    keyMetricValue: 'Nov 2026 (BS 2083)',
    highlightEventId: 'ldc-graduation',
    sourceName: 'National Statistics Office & World Bank',
  },
];

/**
 * BILINGUAL UI LABELS
 */
export const UI_STRINGS = {
  brandTitle: {
    en: 'Nepal Economy Brief',
    ne: 'नेपाल अर्थतन्त्र संक्षेप',
  },
  appFullTitle: {
    en: 'A Brief to Major Nepal Economy Events',
    ne: 'नेपालका प्रमुख आर्थिक घटनाक्रमको संक्षिप्त परिचय',
  },
  sampleNotice: {
    en: 'Sample data — verify with official sources (NRB, MoF, NSO, World Bank)',
    ne: 'नमूना तथ्याङ्क — आधिकारिक स्रोत (राष्ट्र बैंक, अर्थ मन्त्रालय, तथ्याङ्क कार्यालय, विश्व बैंक) सँग रुजु गर्नुहोस्',
  },
  nav: {
    home: { en: 'Home', ne: 'गृहपृष्ठ' },
    timeline: { en: 'Timeline', ne: 'समयरेखा' },
    charts: { en: 'Charts', ne: 'चार्टहरू' },
    peopleEconomy: { en: 'People & Economy', ne: 'जनता र अर्थतन्त्र' },
    education: { en: 'Education', ne: 'शिक्षा' },
    news: { en: 'News', ne: 'समाचार' },
    map: { en: 'Map', ne: 'नक्सा' },
    compare: { en: 'Compare', ne: 'तुलना' },
    quiz: { en: 'Quiz', ne: 'प्रश्नोत्तरी' },
    story: { en: 'Story', ne: 'कथा' },
    about: { en: 'About', ne: 'परिचय' },
  },
};
