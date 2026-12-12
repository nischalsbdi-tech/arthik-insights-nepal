/**
 * Simplified, geographically proportioned SVG geometry for Nepal's 7 provinces
 * plus key northern (China) and southern (India) border trade points.
 * Coordinates live in a 900 x 480 viewBox.
 */

export interface ProvinceGeometry {
  id: string;
  code: string;
  path: string;
  labelX: number;
  labelY: number;
}

export const NEPAL_PROVINCE_GEOMETRY: ProvinceGeometry[] = [
  {
    id: 'sudurpashchim',
    code: 'P7',
    path: 'M 52 108 L 95 72 L 146 84 L 165 135 L 154 185 L 122 204 L 74 198 L 46 168 Z',
    labelX: 105,
    labelY: 145,
  },
  {
    id: 'karnali',
    code: 'P6',
    path: 'M 146 84 L 222 86 L 288 122 L 325 148 L 298 205 L 236 226 L 185 215 L 154 185 L 165 135 Z',
    labelX: 230,
    labelY: 158,
  },
  {
    id: 'lumbini',
    code: 'P5',
    path: 'M 122 204 L 154 185 L 185 215 L 236 226 L 298 205 L 348 225 L 385 268 L 418 296 L 384 328 L 285 292 L 210 264 L 146 232 Z',
    labelX: 268,
    labelY: 256,
  },
  {
    id: 'gandaki',
    code: 'P4',
    path: 'M 288 122 L 352 118 L 424 148 L 448 214 L 424 268 L 385 268 L 348 225 L 298 205 L 325 148 Z',
    labelX: 372,
    labelY: 192,
  },
  {
    id: 'bagmati',
    code: 'P3',
    path: 'M 424 148 L 512 168 L 568 206 L 564 268 L 522 308 L 464 316 L 418 296 L 424 268 L 448 214 Z',
    labelX: 492,
    labelY: 236,
  },
  {
    id: 'madhesh',
    code: 'P2',
    path: 'M 418 296 L 464 316 L 522 308 L 564 268 L 620 318 L 692 346 L 694 388 L 598 378 L 486 348 L 414 326 Z',
    labelX: 564,
    labelY: 344,
  },
  {
    id: 'koshi',
    code: 'P1',
    path: 'M 568 206 L 638 200 L 728 212 L 802 224 L 838 286 L 818 358 L 766 392 L 694 388 L 692 346 L 620 318 L 564 268 Z',
    labelX: 706,
    labelY: 294,
  },
];

export interface BorderTradePoint {
  id: string;
  nameEn: string;
  nameNe: string;
  partner: 'India' | 'China';
  x: number;
  y: number;
  partnerX: number;
  partnerY: number;
  provinceId: string;
  roleEn: string;
  roleNe: string;
  sampleShare: string;
}

export const BORDER_TRADE_POINTS: BorderTradePoint[] = [
  {
    id: 'birgunj',
    nameEn: 'Birgunj – Raxaul',
    nameNe: 'वीरगञ्ज – रक्सौल',
    partner: 'India',
    x: 504,
    y: 352,
    partnerX: 504,
    partnerY: 425,
    provinceId: 'madhesh',
    roleEn: 'Primary dry port & fuel/industrial gateway',
    roleNe: 'प्रमुख सुक्खा बन्दरगाह र इन्धन/औद्योगिक नाका',
    sampleShare: '~42% of customs volume (sample)',
  },
  {
    id: 'bhairahawa',
    nameEn: 'Bhairahawa – Sunauli',
    nameNe: 'भैरहवा – सुनौली',
    partner: 'India',
    x: 374,
    y: 320,
    partnerX: 374,
    partnerY: 405,
    provinceId: 'lumbini',
    roleEn: 'Major western industrial & pilgrimage corridor',
    roleNe: 'पश्चिमी औद्योगिक र पर्यटन व्यापार मार्ग',
    sampleShare: '~18% of customs volume (sample)',
  },
  {
    id: 'biratnagar',
    nameEn: 'Biratnagar – Jogbani',
    nameNe: 'विराटनगर – जोगबनी',
    partner: 'India',
    x: 742,
    y: 386,
    partnerX: 742,
    partnerY: 445,
    provinceId: 'koshi',
    roleEn: 'Eastern manufacturing & agri-trade hub',
    roleNe: 'पूर्वी औद्योगिक तथा कृषि व्यापार केन्द्र',
    sampleShare: '~14% of customs volume (sample)',
  },
  {
    id: 'nepalgunj',
    nameEn: 'Nepalgunj – Rupaidiha',
    nameNe: 'नेपालगञ्ज – रुपैडिया',
    partner: 'India',
    x: 202,
    y: 266,
    partnerX: 202,
    partnerY: 365,
    provinceId: 'lumbini',
    roleEn: 'Mid-western transit point to Karnali & Lumbini',
    roleNe: 'मध्यपश्चिम र कर्णाली क्षेत्रको मुख्य व्यापारिक नाका',
    sampleShare: '~6% of customs volume (sample)',
  },
  {
    id: 'kakarbhitta',
    nameEn: 'Kakarbhitta – Panitanki',
    nameNe: 'काँकरभिट्टा – पानीट्यांकी',
    partner: 'India',
    x: 822,
    y: 352,
    partnerX: 865,
    partnerY: 392,
    provinceId: 'koshi',
    roleEn: 'Eastern link toward Bangladesh & Northeast India',
    roleNe: 'बङ्गलादेश र पूर्वी भारततर्फको मार्ग',
    sampleShare: '~5% of customs volume (sample)',
  },
  {
    id: 'rasuwagadhi',
    nameEn: 'Rasuwagadhi – Kerung',
    nameNe: 'रसुवागढी – केरुङ',
    partner: 'China',
    x: 472,
    y: 158,
    partnerX: 472,
    partnerY: 62,
    provinceId: 'bagmati',
    roleEn: 'Main northern road trade gateway to Tibet/China',
    roleNe: 'चीन/तिब्बततर्फको प्रमुख उत्तरी स्थल नाका',
    sampleShare: '~8% of customs volume (sample)',
  },
  {
    id: 'tatopani',
    nameEn: 'Tatopani – Zhangmu',
    nameNe: 'तातोपानी – खासा',
    partner: 'China',
    x: 536,
    y: 174,
    partnerX: 552,
    partnerY: 74,
    provinceId: 'bagmati',
    roleEn: 'Historic Arniko Highway northern crossing',
    roleNe: 'ऐतिहासिक अरनिको राजमार्ग उत्तरी नाका',
    sampleShare: '~4% of customs volume (sample)',
  },
  {
    id: 'korala',
    nameEn: 'Korala – Mustang',
    nameNe: 'कोरला – मुस्ताङ',
    partner: 'China',
    x: 348,
    y: 118,
    partnerX: 348,
    partnerY: 44,
    provinceId: 'gandaki',
    roleEn: 'Emerging trans-Himalayan Kali Gandaki corridor',
    roleNe: 'कालीगण्डकी कोरिडोरको उदीयमान उत्तरी नाका',
    sampleShare: '~1% / emerging (sample)',
  },
];
