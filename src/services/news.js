/**
 * News service with primary serverless endpoint (/api/news -> NewsData.io)
 * and automatic no-key fallback to GDELT DOC API, plus offline sample fallback.
 * Caches in localStorage for 15 minutes.
 */

import { CACHE_TTLS, readCache, writeCache, recordSourceFreshness, sanitizeHttpUrl } from './cacheUtils.js';
import { SAMPLE_NEWS_ARTICLES } from '../data/extendedData';

const GDELT_ENDPOINT =
  'https://api.gdeltproject.org/api/v2/doc/doc?query=Nepal%20economy&mode=artlist&format=json&maxrecords=50&sort=datedesc';

function parseGdeltDate(seendate) {
  if (!seendate || typeof seendate !== 'string') return new Date().toISOString();
  // GDELT format: YYYYMMDDTHHMMSSZ
  const match = seendate.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  if (match) {
    const [, y, m, d, hh, mm, ss] = match;
    return `${y}-${m}-${d}T${hh}:${mm}:${ss}Z`;
  }
  const parsed = new Date(seendate);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function normalizeArticles(items) {
  return items
    .map((item) => {
      const safeUrl = sanitizeHttpUrl(item.url);
      if (!safeUrl || !item.title) return null;
      return {
        title: String(item.title).trim(),
        source: String(item.source || 'News').trim(),
        url: safeUrl,
        publishedAt: item.publishedAt || new Date().toISOString(),
        summary: String(item.summary || '').slice(0, 180),
        image: sanitizeHttpUrl(item.image),
      };
    })
    .filter(Boolean);
}

export async function fetchNepalEconomyNews(forceRefresh = false) {
  const cacheKey = 'nepal_economy_news';
  if (!forceRefresh) {
    const cached = readCache(cacheKey, CACHE_TTLS.MIN_15M);
    if (cached?.data?.articles?.length) {
      return cached.data;
    }
  }

  // 1. Try Primary Serverless Endpoint (/api/news -> NewsData.io)
  try {
    const res = await fetch('/api/news');
    if (res.ok) {
      const json = await res.json();
      const articles = normalizeArticles(json.articles || []);
      if (articles.length > 0) {
        const result = {
          articles,
          sourceUsed: 'newsdata',
          sourceLabel: 'NewsData.io (via /api/news)',
          sourceUrl: 'https://newsdata.io',
          updatedAt: json.fetchedAt || new Date().toISOString(),
          isSampleFallback: false,
        };
        writeCache(cacheKey, result);
        recordSourceFreshness('news', {
          label: 'NewsData.io (/api/news)',
          updatedAt: result.updatedAt,
          status: 'live',
          url: 'https://newsdata.io',
        });
        return result;
      }
    }
  } catch {
    // Fall through to GDELT
  }

  // 2. Fallback to no-key GDELT DOC API
  try {
    const gdeltRes = await fetch(GDELT_ENDPOINT);
    if (gdeltRes.ok) {
      const gdeltJson = await gdeltRes.json();
      const rawArticles = Array.isArray(gdeltJson?.articles) ? gdeltJson.articles : [];
      const articles = normalizeArticles(
        rawArticles.map((art) => ({
          title: art.title,
          source: art.domain || art.sourcecountry || 'GDELT Source',
          url: art.url,
          publishedAt: parseGdeltDate(art.seendate),
          summary: '',
          image: art.socialimage || null,
        }))
      );

      if (articles.length > 0) {
        const updatedAt = new Date().toISOString();
        const result = {
          articles,
          sourceUsed: 'gdelt',
          sourceLabel: 'GDELT DOC API (Automatic Fallback)',
          sourceUrl: 'https://www.gdeltproject.org',
          updatedAt,
          isSampleFallback: false,
        };
        writeCache(cacheKey, result);
        recordSourceFreshness('news', {
          label: 'GDELT DOC API (Fallback)',
          updatedAt,
          status: 'live',
          url: 'https://www.gdeltproject.org',
        });
        return result;
      }
    }
  } catch {
    // Fall through to cached or sample data
  }

  // 3. Stale cache or bundled sample articles
  const stale = readCache(cacheKey, CACHE_TTLS.MIN_15M, true);
  if (stale?.data?.articles?.length) {
    return stale.data;
  }

  const updatedAt = new Date().toISOString();
  recordSourceFreshness('news', {
    label: 'News Feed (Sample Fallback)',
    updatedAt,
    status: 'sample',
    url: 'https://www.nrb.org.np',
  });

  return {
    articles: SAMPLE_NEWS_ARTICLES,
    sourceUsed: 'sample',
    sourceLabel: 'Sample Economic Headlines (Offline Fallback)',
    sourceUrl: 'https://www.nrb.org.np',
    updatedAt,
    isSampleFallback: true,
  };
}
