/**
 * REST Countries API service (no key required)
 * Endpoint: https://restcountries.com/v3.1/alpha/npl
 * Caches in localStorage for 24 hours.
 */

import { CACHE_TTLS, readCache, writeCache, recordSourceFreshness, sanitizeHttpUrl } from './cacheUtils.js';

const COUNTRY_SOURCE_URL = 'https://restcountries.com/v3.1/alpha/npl';

const SAMPLE_COUNTRY_INFO = {
  name: 'Nepal',
  officialName: 'Federal Democratic Republic of Nepal',
  flagSvg: null,
  flagAlt: 'Flag of Nepal',
  population: 30034989,
  area: 147516,
  region: 'Asia',
  subregion: 'Southern Asia',
  capital: 'Kathmandu',
  sourceName: 'Bundled Sample Profile (REST Countries Offline Fallback)',
  sourceUrl: COUNTRY_SOURCE_URL,
};

export async function fetchNepalCountryInfo() {
  const cacheKey = 'restcountries_npl';
  const cached = readCache(cacheKey, CACHE_TTLS.DAY_24H);
  if (cached) {
    return { ...cached.data, updatedAt: cached.updatedAt, isSampleFallback: false };
  }

  try {
    const res = await fetch(COUNTRY_SOURCE_URL);
    if (!res.ok) throw new Error(`REST Countries HTTP ${res.status}`);
    const json = await res.json();
    const item = Array.isArray(json) ? json[0] : json;
    if (!item) throw new Error('Missing country payload');

    const profile = {
      name: item.name?.common || 'Nepal',
      officialName: item.name?.official || 'Federal Democratic Republic of Nepal',
      flagSvg: sanitizeHttpUrl(item.flags?.svg || item.flags?.png),
      flagAlt: item.flags?.alt || 'National flag of Nepal',
      population: Number(item.population) || 30034989,
      area: Number(item.area) || 147516,
      region: item.region || 'Asia',
      subregion: item.subregion || 'Southern Asia',
      capital: Array.isArray(item.capital) ? item.capital[0] : 'Kathmandu',
      sourceName: 'REST Countries API',
      sourceUrl: 'https://restcountries.com',
    };

    const updatedAt = writeCache(cacheKey, profile);
    recordSourceFreshness('countryInfo', {
      label: 'REST Countries API',
      updatedAt,
      status: 'live',
      url: 'https://restcountries.com',
    });

    return { ...profile, updatedAt, isSampleFallback: false };
  } catch {
    const stale = readCache(cacheKey, CACHE_TTLS.DAY_24H, true);
    if (stale?.data) {
      return { ...stale.data, updatedAt: stale.updatedAt, isSampleFallback: false };
    }

    recordSourceFreshness('countryInfo', {
      label: 'REST Countries (Sample Fallback)',
      updatedAt: new Date().toISOString(),
      status: 'sample',
      url: 'https://restcountries.com',
    });

    return {
      ...SAMPLE_COUNTRY_INFO,
      updatedAt: new Date().toISOString(),
      isSampleFallback: true,
    };
  }
}
