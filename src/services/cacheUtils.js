/**
 * Shared localStorage caching, timestamp tracking, and safe URL sanitization helpers.
 */

export const CACHE_TTLS = {
  DAY_24H: 24 * 60 * 60 * 1000,
  HOUR_1H: 60 * 60 * 1000,
  MIN_15M: 15 * 60 * 1000,
};

const CACHE_PREFIX = 'nepal_econ_cache_v1:';
const FRESHNESS_KEY = 'nepal_econ_freshness_v1';

export function readCache(key, ttlMs, allowExpired = false) {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.timestamp !== 'number') return null;
    const age = Date.now() - parsed.timestamp;
    if (!allowExpired && age > ttlMs) return null;
    return {
      data: parsed.data,
      updatedAt: new Date(parsed.timestamp).toISOString(),
      isExpired: age > ttlMs,
    };
  } catch {
    return null;
  }
}

export function writeCache(key, data) {
  const now = Date.now();
  try {
    localStorage.setItem(
      `${CACHE_PREFIX}${key}`,
      JSON.stringify({ timestamp: now, data })
    );
  } catch {
    // Ignore quota errors
  }
  return new Date(now).toISOString();
}

export function recordSourceFreshness(sourceId, info) {
  try {
    const existingRaw = localStorage.getItem(FRESHNESS_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : {};
    existing[sourceId] = {
      label: info.label,
      updatedAt: info.updatedAt || new Date().toISOString(),
      status: info.status || 'live',
      url: info.url || '',
    };
    localStorage.setItem(FRESHNESS_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage issues
  }
}

export function getAllSourceFreshness() {
  try {
    const raw = localStorage.getItem(FRESHNESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function sanitizeHttpUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
