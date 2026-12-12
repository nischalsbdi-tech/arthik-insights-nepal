/**
 * Vercel Serverless Function: /api/news
 * Fetches Nepal business & economy headlines from NewsData.io using server-side NEWSDATA_API_KEY,
 * normalizes articles to { title, source, url, publishedAt, summary, image },
 * and sets a 15-minute Cache-Control header.
 */

function sanitizeHttpUrl(rawUrl) {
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

function truncateSnippet(text, maxLen = 175) {
  if (!text || typeof text !== 'string') return '';
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1)}…`;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.NEWSDATA_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'NEWSDATA_API_KEY is not configured on the server.',
      fallbackRecommended: true,
    });
    return;
  }

  try {
    const endpoint = new URL('https://newsdata.io/api/1/latest');
    endpoint.searchParams.set('apikey', apiKey);
    endpoint.searchParams.set('country', 'np');
    endpoint.searchParams.set('category', 'business');

    const upstream = await fetch(endpoint.toString(), {
      headers: { Accept: 'application/json' },
    });

    if (!upstream.ok) {
      res.status(upstream.status).json({
        error: `NewsData upstream responded with HTTP ${upstream.status}`,
        fallbackRecommended: true,
      });
      return;
    }

    const payload = await upstream.json();
    const rawItems = Array.isArray(payload?.results) ? payload.results : [];

    const articles = rawItems
      .map((item) => {
        const safeUrl = sanitizeHttpUrl(item?.link);
        if (!safeUrl || !item?.title) return null;
        return {
          title: String(item.title).trim(),
          source: String(item.source_name || item.source_id || 'NewsData').trim(),
          url: safeUrl,
          publishedAt: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
          summary: truncateSnippet(item.description || ''),
          image: sanitizeHttpUrl(item.image_url),
        };
      })
      .filter(Boolean);

    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=300');
    res.status(200).json({
      sourceUsed: 'newsdata',
      fetchedAt: new Date().toISOString(),
      articles,
    });
  } catch {
    res.status(502).json({
      error: 'Failed to reach NewsData.io API',
      fallbackRecommended: true,
    });
  }
}
