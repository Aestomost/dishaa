// Disha — Alpha Vantage client (stocks + indices).
// Free tier is 25 requests/day, so we cache aggressively and fall back to a
// static mock dataset clearly labeled. We expose the same interface either way.

import type { AssetSnapshot, IndexSnapshot, PricePoint } from '@/lib/types';
import { cached } from '@/lib/utils/cache';

const BASE = 'https://www.alphavantage.co/query';
const KEY = process.env.ALPHA_VANTAGE_API_KEY;

interface AVQuote {
  'Global Quote'?: {
    '01. symbol'?: string;
    '05. price'?: string;
    '09. change'?: string;
    '10. change percent'?: string;
  };
  Note?: string;
  Information?: string;
}

async function quote(symbol: string): Promise<AssetSnapshot | null> {
  if (!KEY) return null;
  try {
    const url = `${BASE}?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(symbol)}&apikey=${KEY}`;
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) throw new Error(`AV HTTP ${res.status}`);
    const j: AVQuote = await res.json();
    if (j.Note || j.Information) {
      console.warn('[alpha-vantage] rate-limited:', j.Note ?? j.Information);
      return null;
    }
    const q = j['Global Quote'];
    if (!q || !q['05. price']) return null;
    const price = parseFloat(q['05. price']);
    const changePct = parseFloat((q['10. change percent'] ?? '0').replace('%', ''));
    return {
      symbol,
      name: symbol,
      price,
      changePct,
      currency: 'USD',
      assetClass: 'global_equity',
      lastUpdated: Date.now(),
      source: 'Alpha Vantage',
    };
  } catch (err) {
    console.warn(`[alpha-vantage] quote(${symbol}) failed`, err);
    return null;
  }
}

// ---------- Public, safe API ----------

export async function fetchUSIndices(): Promise<IndexSnapshot[]> {
  return cached('av:us-indices', 5 * 60_000, async () => {
    const symbols = [
      { sym: 'SPY', name: 'S&P 500', display: 'SPY (S&P 500 ETF)' },
      { sym: 'QQQ', name: 'Nasdaq 100', display: 'QQQ (Nasdaq 100 ETF)' },
      { sym: 'DIA', name: 'Dow Jones', display: 'DIA (Dow Jones ETF)' },
    ];
    const fetched = await Promise.all(symbols.map((s) => quote(s.sym)));
    const result: IndexSnapshot[] = symbols.map((s, i) => {
      const real = fetched[i];
      if (real) {
        return {
          ...real,
          name: s.display,
          assetClass: 'global_equity',
          region: 'US',
        };
      }
      return mockIndex(s.sym, s.display, 'US');
    });
    return result;
  });
}

export async function fetchIndianIndices(): Promise<IndexSnapshot[]> {
  // Alpha Vantage coverage of Indian indices is limited on free tier.
  // We expose them as labeled placeholders backed by a deterministic mock so
  // the dashboard remains useful without a paid data subscription.
  return cached('mock:in-indices', 5 * 60_000, async () => {
    const items: Array<{ sym: string; name: string }> = [
      { sym: 'NIFTY50', name: 'NIFTY 50' },
      { sym: 'SENSEX', name: 'BSE Sensex' },
      { sym: 'NIFTYBANK', name: 'NIFTY Bank' },
      { sym: 'NIFTYIT', name: 'NIFTY IT' },
    ];
    return items.map((it) => mockIndex(it.sym, it.name, 'IN'));
  });
}

// ---------- Mock helpers ----------

function mockIndex(symbol: string, name: string, region: IndexSnapshot['region']): IndexSnapshot {
  // Deterministic per symbol so values feel stable across renders.
  const seedBase = [...symbol].reduce((a, c) => a + c.charCodeAt(0), 0);
  const baseLevels: Record<string, { price: number; currency: 'USD' | 'INR' }> = {
    SPY: { price: 5478.2, currency: 'USD' },
    QQQ: { price: 19342.1, currency: 'USD' },
    DIA: { price: 39450.4, currency: 'USD' },
    NIFTY50: { price: 24587.5, currency: 'INR' },
    SENSEX: { price: 80784.4, currency: 'INR' },
    NIFTYBANK: { price: 51820.6, currency: 'INR' },
    NIFTYIT: { price: 38940.2, currency: 'INR' },
  };
  const base = baseLevels[symbol] ?? { price: 1000, currency: 'USD' };
  const dayBucket = Math.floor(Date.now() / (1000 * 60 * 60));
  const drift = Math.sin((seedBase + dayBucket) / 7) * 1.4;
  const changePct = parseFloat(drift.toFixed(2));
  const price = +(base.price * (1 + changePct / 100)).toFixed(2);
  const now = Date.now();
  const spark: PricePoint[] = Array.from({ length: 30 }, (_, i) => {
    const noise = Math.sin((seedBase + i) / 3) * 0.004;
    const trend = (i / 30) * (changePct / 100);
    return { t: now - (30 - i) * 60 * 60 * 1000, v: base.price * (1 + noise + trend) };
  });
  return {
    symbol,
    name,
    price,
    changePct,
    currency: base.currency,
    assetClass: region === 'IN' ? 'india_equity' : 'global_equity',
    spark,
    lastUpdated: now,
    source: 'Disha simulated dataset',
    isMock: true,
    region,
  };
}

export async function fetchStockQuote(symbol: string): Promise<AssetSnapshot> {
  return cached(`av:quote:${symbol}`, 60_000, async () => {
    const real = await quote(symbol);
    if (real) return real;
    return mockIndex(symbol, symbol, 'US');
  });
}
