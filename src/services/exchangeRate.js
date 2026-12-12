/**
 * Live Exchange Rate service (no key required)
 * Endpoint: https://open.er-api.com/v6/latest/USD
 * Caches in localStorage for 1 hour.
 */

import { CACHE_TTLS, readCache, writeCache, recordSourceFreshness } from './cacheUtils.js';

const ER_SOURCE_URL = 'https://www.exchangerate-api.com';

const SAMPLE_RATES = {
  USD: 1,
  NPR: 134.5,
  EUR: 0.92,
  GBP: 0.79,
  INR: 84.0,
  AUD: 1.53,
  JPY: 151.2,
  AED: 3.67,
};

export async function fetchExchangeRates() {
  const cacheKey = 'er_usd_latest';
  const cached = readCache(cacheKey, CACHE_TTLS.HOUR_1H);
  if (cached) {
    return { ...cached.data, updatedAt: cached.updatedAt, isSampleFallback: false };
  }

  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD');
    if (!res.ok) throw new Error(`ExchangeRate HTTP ${res.status}`);
    const json = await res.json();
    const rawRates = json?.rates || {};

    if (!rawRates.NPR) throw new Error('NPR rate missing');

    const picked = {
      USD: 1,
      NPR: Number(rawRates.NPR),
      EUR: rawRates.EUR ? Number(rawRates.EUR) : null,
      GBP: rawRates.GBP ? Number(rawRates.GBP) : null,
      INR: rawRates.INR ? Number(rawRates.INR) : null,
      AUD: rawRates.AUD ? Number(rawRates.AUD) : null,
      JPY: rawRates.JPY ? Number(rawRates.JPY) : null,
      AED: rawRates.AED ? Number(rawRates.AED) : null,
    };

    const payload = {
      rates: picked,
      timeLastUpdateUtc: json.time_last_update_utc || new Date().toUTCString(),
      sourceName: 'ExchangeRate-API (open.er-api.com)',
      sourceUrl: ER_SOURCE_URL,
    };

    const updatedAt = writeCache(cacheKey, payload);
    recordSourceFreshness('exchangeRate', {
      label: 'ExchangeRate-API',
      updatedAt,
      status: 'live',
      url: ER_SOURCE_URL,
    });

    return { ...payload, updatedAt, isSampleFallback: false };
  } catch {
    const stale = readCache(cacheKey, CACHE_TTLS.HOUR_1H, true);
    if (stale?.data) {
      return { ...stale.data, updatedAt: stale.updatedAt, isSampleFallback: false };
    }

    recordSourceFreshness('exchangeRate', {
      label: 'ExchangeRate-API (Sample Fallback)',
      updatedAt: new Date().toISOString(),
      status: 'sample',
      url: ER_SOURCE_URL,
    });

    return {
      rates: SAMPLE_RATES,
      timeLastUpdateUtc: 'Sample baseline rate (offline)',
      sourceName: 'Bundled Sample Data (ExchangeRate Offline Fallback)',
      sourceUrl: ER_SOURCE_URL,
      updatedAt: new Date().toISOString(),
      isSampleFallback: true,
    };
  }
}
