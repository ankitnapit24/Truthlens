'use strict';

require('dotenv').config();

const { tavily } = require('@tavily/core');

const DEFAULT_TIMEOUT_MS = 18000; 
                 
let cachedClient = null;
let cachedKey = null;
     
function getApiKey() {
  const key = (process.env.TAVILY_API_KEY || '').trim();
  if (!key || key === 'your_tavily_api_key_here' || key.length < 10) return null;
  return key;
}

function isConfigured() {
  return Boolean(getApiKey());
}

function getClient() {
  const apiKey = getApiKey();
  if (!apiKey) {
    const err = new Error('Tavily API key is not configured.');
    err.code = 'MISSING_TAVILY_KEY';
    throw err;
  }
  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = tavily({ apiKey });
    cachedKey = apiKey;
  }
  return cachedClient;
}

function withTimeout(promise, ms, label = 'Tavily search') {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(`${label} timed out after ${Math.round(ms / 1000)} seconds.`);
      err.code = 'TAVILY_TIMEOUT';
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

function safeParseDomain(urlString) {
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return null;
  }
}

function deriveWebsiteName(domain) {
  if (!domain) return 'Web Source';
  const known = {
    'isro.gov.in': 'ISRO',
    'pib.gov.in': 'PIB',
    'pmkisan.gov.in': 'PM-KISAN Portal',
    'rbi.org.in': 'RBI',
    'who.int': 'WHO',
    'nasa.gov': 'NASA',
    'icmr.gov.in': 'ICMR',
    'ndma.gov.in': 'NDMA',
    'eci.gov.in': 'Election Commission',
    'rgpv.ac.in': 'RGPV',
    'en.wikipedia.org': 'Wikipedia',
    'hi.wikipedia.org': 'Wikipedia Hindi',
    'reuters.com': 'Reuters',
    'apnews.com': 'AP News',
    'bbc.com': 'BBC',
    'bbc.co.uk': 'BBC',
    'thehindu.com': 'The Hindu',
    'indianexpress.com': 'Indian Express',
    'hindustantimes.com': 'Hindustan Times',
    'timesofindia.indiatimes.com': 'Times of India',
    'ndtv.com': 'NDTV',
    'altnews.in': 'Alt News',
    'boomlive.in': 'BOOM Fact Check',
    'vishvasnews.com': 'Vishvas News',
    'factly.in': 'Factly',
    'snopes.com': 'Snopes',
    'politifact.com': 'PolitiFact',
  };
  if (known[domain]) return known[domain];
  const base = domain.split('.')[0] || 'Source';
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function classifyTavilyError(error) {
  const code = error?.code || '';
  const status = error?.status || error?.response?.status || null;
  const msg = String(error?.message || 'Tavily search error');
  const lower = msg.toLowerCase();

  if (code === 'MISSING_TAVILY_KEY') {
    return { code: 'MISSING_TAVILY_KEY', message: 'Tavily API key is not configured.' };
  }
  if (code === 'TAVILY_TIMEOUT') {
    return { code: 'TAVILY_TIMEOUT', message: 'Internet search timed out.' };
  }
  if (status === 401 || status === 403 || lower.includes('unauthorized') || lower.includes('invalid api key')) {
    return { code: 'INVALID_TAVILY_KEY', message: 'Tavily API key is invalid or unauthorized.' };
  }
  if (status === 429 || status === 432 || lower.includes('usage limit') || lower.includes('quota') || lower.includes('rate limit')) {
    return { code: 'TAVILY_QUOTA_EXCEEDED', message: 'Tavily API quota or rate limit was exceeded.' };
  }
  if (lower.includes('fetch') || lower.includes('network') || lower.includes('enotfound') || lower.includes('econn')) {
    return { code: 'TAVILY_NETWORK_ERROR', message: 'Unable to reach Tavily Search API.' };
  }
  return { code: 'TAVILY_ERROR', message: 'Internet search failed temporarily.' };
}

function getSourceRank(domain) {
  if (!domain) return 4;
  if (/\.(gov|gov\.in|nic\.in|ac\.in|edu|org)$/i.test(domain) && !/facebook|scribd|reddit/i.test(domain)) return 1;
  if (/(reuters|apnews|bbc|thehindu|indianexpress|hindustantimes|timesofindia|ndtv|icc-cricket|pib\.gov|isro\.gov|who\.int|nasa\.gov|rbi\.org|altnews|boomlive|vishvasnews|factly|snopes|politifact)/i.test(domain)) return 1;
  if (/(wikipedia\.org|britannica\.com|nature\.com|science\.org|jagran|bhaskar|amarujala)/i.test(domain)) return 2;
  if (/(facebook\.com|instagram\.com|x\.com|twitter\.com|scribd\.com|pinterest\.|quora\.com)/i.test(domain)) return 5;
  return 3;
}

function normalizeResults(rawResults, seenUrls, startIndex = 1) {
  const candidates = [];
  for (const item of rawResults || []) {
    const rawUrl = typeof item?.url === 'string' ? item.url.trim() : '';
    if (!rawUrl || seenUrls.has(rawUrl)) continue;
    const domain = safeParseDomain(rawUrl);
    if (!domain) continue;
    seenUrls.add(rawUrl);

    const title = typeof item?.title === 'string' ? item.title.trim().slice(0, 220) : domain;
    const content = typeof item?.content === 'string' ? item.content.replace(/\s+/g, ' ').trim().slice(0, 680) : '';
    const publishedDate = typeof item?.publishedDate === 'string' && item.publishedDate.trim()
      ? item.publishedDate.trim().slice(0, 40)
      : null;

    candidates.push({
      name: deriveWebsiteName(domain),
      domain,
      title,
      url: rawUrl,
      content,
      publishedDate,
      relationship: 'context',
      _rank: getSourceRank(domain),
    });
  }

  // Sort official portals, fact-checkers & news agencies ahead of social media posts
  candidates.sort((a, b) => a._rank - b._rank);

  return candidates.map(({ _rank, ...rest }, i) => ({
    id: `S${startIndex + i}`,
    ...rest,
  }));
}

async function runSingleSearch(query, topic = 'general') {
  const client = getClient();
  const safeTopic = topic === 'news' ? 'news' : 'general';
  const cleanQuery = String(query || '').trim().slice(0, 380);
  if (!cleanQuery) return [];

  const timeoutMs = Math.min(DEFAULT_TIMEOUT_MS, Number.parseInt(process.env.API_TIMEOUT_MS, 10) || DEFAULT_TIMEOUT_MS);

  const response = await withTimeout(
    client.search(cleanQuery, {
      searchDepth: 'basic',
      maxResults: 5,
      topic: safeTopic,
      includeAnswer: false,
      autoParameters: false,
    }),
    timeoutMs,
    'Tavily search'
  );

  return Array.isArray(response?.results) ? response.results : [];
}

/**
 * Quota-optimized Tavily research:
 * - Always runs 1 focused basic search first (1 credit).
 * - Only runs the optional secondary query if the first search returned < 2 results.
 * - Never retries quota/auth errors.
 */
async function searchEvidence({ primaryQuery, secondaryQuery = '', topic = 'general' }) {
  if (!isConfigured()) {
    return {
      status: 'unavailable',
      errorCode: 'MISSING_TAVILY_KEY',
      errorMessage: 'Tavily API key is not configured.',
      sources: [],
      queriesRun: [],
      requestsUsed: 0,
      creditsUsed: 0,
    };
  }

  const seenUrls = new Set();
  const queriesRun = [];
  let sources = [];
  let requestsUsed = 0;

  try {
    if (primaryQuery && primaryQuery.trim()) {
      const q1 = primaryQuery.trim();
      queriesRun.push(q1);
      requestsUsed += 1;
      const raw1 = await runSingleSearch(q1, topic);
      sources = normalizeResults(raw1, seenUrls, 1);
    }

    // Perform a second search ONLY when the first search did not return enough results
    if (sources.length < 2 && secondaryQuery && secondaryQuery.trim()) {
      const q2 = secondaryQuery.trim();
      if (q2.toLowerCase() !== (queriesRun[0] || '').toLowerCase()) {
        queriesRun.push(q2);
        requestsUsed += 1;
        // If first query used 'news' and returned scarce results, widen second query to 'general'
        const fallbackTopic = topic === 'news' ? 'general' : topic;
        const raw2 = await runSingleSearch(q2, fallbackTopic);
        const extra = normalizeResults(raw2, seenUrls, sources.length + 1);
        sources = sources.concat(extra);
      }
    }

    return {
      status: sources.length > 0 ? 'ok' : 'no_results',
      errorCode: null,
      errorMessage: null,
      sources: sources.slice(0, 8),
      queriesRun,
      requestsUsed,
      creditsUsed: requestsUsed, // searchDepth: 'basic' costs 1 credit per search
    };
  } catch (error) {
    const classified = classifyTavilyError(error);
    console.warn('[TruthLens] Tavily search unavailable:', classified.code, classified.message);

    // If first search already returned some sources before second failed, keep them honestly
    if (sources.length > 0) {
      return {
        status: 'ok',
        errorCode: classified.code,
        errorMessage: classified.message,
        sources: sources.slice(0, 8),
        queriesRun,
        requestsUsed,
        creditsUsed: requestsUsed,
      };
    }

    return {
      status: 'unavailable',
      errorCode: classified.code,
      errorMessage: classified.message,
      sources: [],
      queriesRun,
      requestsUsed,
      creditsUsed: requestsUsed,
    };
  }
}

module.exports = {
  isConfigured,
  searchEvidence,
  classifyTavilyError,
};
