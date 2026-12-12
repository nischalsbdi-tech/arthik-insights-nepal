/**
 * IMF DataMapper API service (no key required)
 * Endpoint: https://www.imf.org/external/datamapper/api/v1/{INDICATOR}/NPL
 * Fetches GDP growth (NGDP_RPCH) and government gross debt % of GDP (GGXWDG_NGDP).
 * Caches for 24h in localStorage and marks forecast years separately from historical years.
 */

import { CACHE_TTLS, readCache, writeCache, recordSourceFreshness } from './cacheUtils.js';
import { SAMPLE_IMF_SERIES } from '../data/extendedData';

const IMF_SOURCE_URL = 'https://www.imf.org/external/datamapper/profile/NPL';

async function fetchImfIndicator(indicator) {
  const cacheKey = `imf_${indicator}_NPL`;
  const cached = readCache(cacheKey, CACHE_TTLS.DAY_24H);
  if (cached) return cached;

  const url = `https://www.imf.org/external/datamapper/api/v1/${indicator}/NPL`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`IMF HTTP ${res.status}`);
  const json = await res.json();
  const map = json?.values?.[indicator]?.NPL || {};

  const entries = Object.entries(map)
    .map(([yr, val]) => ({
      year: Number(yr),
      value: val === null || val === undefined ? null : Number(val),
    }))
    .filter((d) => Number.isFinite(d.year) && d.value !== null && d.year >= 2010 && d.year <= 2029)
    .sort((a, b) => a.year - b.year);

  const updatedAt = writeCache(cacheKey, entries);
  return { data: entries, updatedAt };
}

export async function fetchImfNepalOutlook() {
  const currentYear = new Date().getFullYear();
  try {
    const [gdpRes, debtRes] = await Promise.all([
      fetchImfIndicator('NGDP_RPCH'),
      fetchImfIndicator('GGXWDG_NGDP'),
    ]);

    const yearsSet = new Set([
      ...gdpRes.data.map((d) => d.year),
      ...debtRes.data.map((d) => d.year),
    ]);

    const series = Array.from(yearsSet)
      .sort((a, b) => a - b)
      .map((year) => {
        const g = gdpRes.data.find((d) => d.year === year)?.value ?? null;
        const d = debtRes.data.find((d) => d.year === year)?.value ?? null;
        return {
          year,
          gdpGrowth: g !== null ? Number(g.toFixed(1)) : null,
          govDebtPctGdp: d !== null ? Number(d.toFixed(1)) : null,
          isForecast: year >= currentYear,
        };
      });

    if (!series.length) throw new Error('Empty IMF response');

    recordSourceFreshness('imf', {
      label: 'IMF DataMapper API',
      updatedAt: gdpRes.updatedAt,
      status: 'live',
      url: IMF_SOURCE_URL,
    });

    return {
      series,
      updatedAt: gdpRes.updatedAt,
      sourceName: 'IMF DataMapper API',
      sourceUrl: IMF_SOURCE_URL,
      isSampleFallback: false,
    };
  } catch {
    recordSourceFreshness('imf', {
      label: 'IMF DataMapper (Sample Fallback)',
      updatedAt: new Date().toISOString(),
      status: 'sample',
      url: IMF_SOURCE_URL,
    });

    return {
      series: SAMPLE_IMF_SERIES,
      updatedAt: new Date().toISOString(),
      sourceName: 'Bundled Sample Data (IMF Offline Fallback)',
      sourceUrl: IMF_SOURCE_URL,
      isSampleFallback: true,
    };
  }
}
