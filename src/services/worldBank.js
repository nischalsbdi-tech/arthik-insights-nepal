/**
 * World Bank API v2 service (no key required)
 * Base: https://api.worldbank.org/v2/country/NPL/indicator/{INDICATOR}?format=json&per_page=100
 * Caches responses in localStorage for 24h and skips null values (never plots nulls as zero).
 */

import { CACHE_TTLS, readCache, writeCache, recordSourceFreshness } from './cacheUtils.js';
import { YEARLY_INDICATORS } from '../data/economyData';
import {
  SAMPLE_EMPLOYMENT_BY_SECTOR,
  SAMPLE_LABOR_SERIES,
  SAMPLE_POVERTY_SERIES,
  SAMPLE_EDUCATION_SERIES,
  SAMPLE_REGIONAL_COMPARISON,
} from '../data/extendedData';

export const WB_INDICATORS = {
  gdpGrowth: 'NY.GDP.MKTP.KD.ZG',
  inflation: 'FP.CPI.TOTL.ZG',
  remittancesPctGdp: 'BX.TRF.PWKR.DT.GD.ZS',
  population: 'SP.POP.TOTL',
  laborForce: 'SL.TLF.TOTL.IN',
  unemployment: 'SL.UEM.TOTL.ZS',
  empAgriculture: 'SL.AGR.EMPL.ZS',
  empIndustry: 'SL.IND.EMPL.ZS',
  empServices: 'SL.SRV.EMPL.ZS',
  povertyNational: 'SI.POV.NAHC',
  adultLiteracy: 'SE.ADT.LITR.ZS',
  primaryEnrollment: 'SE.PRM.ENRR',
  secondaryEnrollment: 'SE.SEC.ENRR',
  tertiaryEnrollment: 'SE.TER.ENRR',
  educationSpendingGdp: 'SE.XPD.TOTL.GD.ZS',
};

const WB_SOURCE_URL = 'https://data.worldbank.org/country/nepal';

async function fetchWorldBankRaw(countryCodes, indicatorCode, perPage = 100) {
  const cacheKey = `wb_${countryCodes}_${indicatorCode}`;
  const cached = readCache(cacheKey, CACHE_TTLS.DAY_24H);
  if (cached) {
    return { ...cached, fromCache: true };
  }

  const url = `https://api.worldbank.org/v2/country/${countryCodes}/indicator/${indicatorCode}?format=json&per_page=${perPage}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`World Bank HTTP ${res.status}`);
  }
  const json = await res.json();
  const rows = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];

  // Skip null or missing values completely
  const cleaned = rows
    .filter((r) => r && r.value !== null && r.value !== undefined && !Number.isNaN(Number(r.value)))
    .map((r) => ({
      iso3: r.countryiso3code || r.country?.id || countryCodes,
      countryName: r.country?.value || countryCodes,
      year: Number(r.date),
      value: Number(r.value),
    }))
    .filter((r) => Number.isFinite(r.year) && r.year >= 1995)
    .sort((a, b) => a.year - b.year);

  const updatedAt = writeCache(cacheKey, cleaned);
  recordSourceFreshness('worldBank', {
    label: 'World Bank Open Data API',
    updatedAt,
    status: 'live',
    url: WB_SOURCE_URL,
  });

  return { data: cleaned, updatedAt, fromCache: false };
}

export async function fetchNepalIndicator(indicatorCode, fallbackPoints = []) {
  try {
    const result = await fetchWorldBankRaw('NPL', indicatorCode, 100);
    const series = result.data;
    if (!series.length) throw new Error('Empty series');
    const latest = series[series.length - 1];
    return {
      series,
      latestYear: latest.year,
      latestValue: latest.value,
      updatedAt: result.updatedAt,
      sourceName: 'World Bank API',
      sourceUrl: WB_SOURCE_URL,
      isSampleFallback: false,
    };
  } catch {
    const stale = readCache(`wb_NPL_${indicatorCode}`, CACHE_TTLS.DAY_24H, true);
    if (stale?.data?.length) {
      const latest = stale.data[stale.data.length - 1];
      return {
        series: stale.data,
        latestYear: latest.year,
        latestValue: latest.value,
        updatedAt: stale.updatedAt,
        sourceName: 'World Bank API (Cached)',
        sourceUrl: WB_SOURCE_URL,
        isSampleFallback: false,
      };
    }

    recordSourceFreshness('worldBank', {
      label: 'World Bank Open Data (Sample Fallback)',
      updatedAt: new Date().toISOString(),
      status: 'sample',
      url: WB_SOURCE_URL,
    });

    const latestSample = fallbackPoints[fallbackPoints.length - 1] || { year: 2023, value: null };
    return {
      series: fallbackPoints,
      latestYear: latestSample.year,
      latestValue: latestSample.value,
      updatedAt: new Date().toISOString(),
      sourceName: 'Bundled Sample Data (World Bank Offline Fallback)',
      sourceUrl: WB_SOURCE_URL,
      isSampleFallback: true,
    };
  }
}

export async function fetchPeopleAndEconomyBundle() {
  const [pop, labor, unemp, rem, agr, ind, srv, pov] = await Promise.all([
    fetchNepalIndicator(
      WB_INDICATORS.population,
      SAMPLE_LABOR_SERIES.map((d) => ({ year: d.year, value: d.populationM * 1_000_000 }))
    ),
    fetchNepalIndicator(
      WB_INDICATORS.laborForce,
      SAMPLE_LABOR_SERIES.map((d) => ({ year: d.year, value: d.laborForceM * 1_000_000 }))
    ),
    fetchNepalIndicator(
      WB_INDICATORS.unemployment,
      SAMPLE_LABOR_SERIES.map((d) => ({ year: d.year, value: d.unemploymentPct }))
    ),
    fetchNepalIndicator(
      WB_INDICATORS.remittancesPctGdp,
      YEARLY_INDICATORS.map((d) => ({ year: d.year, value: d.remittancesPctGdp }))
    ),
    fetchNepalIndicator(
      WB_INDICATORS.empAgriculture,
      SAMPLE_EMPLOYMENT_BY_SECTOR.map((d) => ({ year: d.year, value: d.agriculture }))
    ),
    fetchNepalIndicator(
      WB_INDICATORS.empIndustry,
      SAMPLE_EMPLOYMENT_BY_SECTOR.map((d) => ({ year: d.year, value: d.industry }))
    ),
    fetchNepalIndicator(
      WB_INDICATORS.empServices,
      SAMPLE_EMPLOYMENT_BY_SECTOR.map((d) => ({ year: d.year, value: d.services }))
    ),
    fetchNepalIndicator(
      WB_INDICATORS.povertyNational,
      SAMPLE_POVERTY_SERIES.map((d) => ({ year: d.year, value: d.povertyPct }))
    ),
  ]);

  return { pop, labor, unemp, rem, agr, ind, srv, pov };
}

export async function fetchEducationBundle() {
  const [lit, prm, sec, ter, spend, gdp] = await Promise.all([
    fetchNepalIndicator(
      WB_INDICATORS.adultLiteracy,
      SAMPLE_EDUCATION_SERIES.filter((d) => d.literacyPct !== null).map((d) => ({
        year: d.year,
        value: d.literacyPct,
      }))
    ),
    fetchNepalIndicator(
      WB_INDICATORS.primaryEnrollment,
      SAMPLE_EDUCATION_SERIES.filter((d) => d.primaryEnr !== null).map((d) => ({
        year: d.year,
        value: d.primaryEnr,
      }))
    ),
    fetchNepalIndicator(
      WB_INDICATORS.secondaryEnrollment,
      SAMPLE_EDUCATION_SERIES.filter((d) => d.secondaryEnr !== null).map((d) => ({
        year: d.year,
        value: d.secondaryEnr,
      }))
    ),
    fetchNepalIndicator(
      WB_INDICATORS.tertiaryEnrollment,
      SAMPLE_EDUCATION_SERIES.filter((d) => d.tertiaryEnr !== null).map((d) => ({
        year: d.year,
        value: d.tertiaryEnr,
      }))
    ),
    fetchNepalIndicator(
      WB_INDICATORS.educationSpendingGdp,
      SAMPLE_EDUCATION_SERIES.filter((d) => d.eduSpendingGdp !== null).map((d) => ({
        year: d.year,
        value: d.eduSpendingGdp,
      }))
    ),
    fetchNepalIndicator(
      WB_INDICATORS.gdpGrowth,
      YEARLY_INDICATORS.map((d) => ({ year: d.year, value: d.gdpGrowth }))
    ),
  ]);

  return { lit, prm, sec, ter, spend, gdp };
}

export async function fetchRegionalEducationComparison() {
  const countries = 'NPL;IND;BGD;BTN;LKA;PAK';
  try {
    const [spendRes, litRes, secRes, gdpRes] = await Promise.all([
      fetchWorldBankRaw(countries, WB_INDICATORS.educationSpendingGdp, 300),
      fetchWorldBankRaw(countries, WB_INDICATORS.adultLiteracy, 300),
      fetchWorldBankRaw(countries, WB_INDICATORS.secondaryEnrollment, 300),
      fetchWorldBankRaw(countries, WB_INDICATORS.gdpGrowth, 300),
    ]);

    const getLatestByCountry = (rows, iso) => {
      const filtered = rows.filter((r) => r.iso3 === iso);
      return filtered.length ? filtered[filtered.length - 1] : null;
    };

    const items = SAMPLE_REGIONAL_COMPARISON.map((base) => {
      const s = getLatestByCountry(spendRes.data, base.iso3);
      const l = getLatestByCountry(litRes.data, base.iso3);
      const e = getLatestByCountry(secRes.data, base.iso3);
      const g = getLatestByCountry(gdpRes.data, base.iso3);
      return {
        iso3: base.iso3,
        country: base.country,
        eduSpendingPctGdp: s ? Number(s.value.toFixed(1)) : null,
        literacyPct: l ? Number(l.value.toFixed(1)) : null,
        secondaryEnrPct: e ? Number(e.value.toFixed(1)) : null,
        gdpGrowthPct: g ? Number(g.value.toFixed(1)) : null,
        latestYear: s?.year || l?.year || e?.year || g?.year || base.latestYear,
      };
    });

    return {
      items,
      updatedAt: spendRes.updatedAt,
      sourceName: 'World Bank Regional API',
      sourceUrl: WB_SOURCE_URL,
      isSampleFallback: false,
    };
  } catch {
    return {
      items: SAMPLE_REGIONAL_COMPARISON,
      updatedAt: new Date().toISOString(),
      sourceName: 'Bundled Sample Data (Regional Offline Fallback)',
      sourceUrl: WB_SOURCE_URL,
      isSampleFallback: true,
    };
  }
}
