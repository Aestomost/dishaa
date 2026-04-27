// Disha — CoinGecko client.
// Public endpoints, no key required. We respect rate limits via Next.js fetch revalidation.

import type { CryptoSnapshot, PricePoint } from '@/lib/types';
import { cached } from '@/lib/utils/cache';

const BASE = 'https://api.coingecko.com/api/v3';

interface CGCoin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  sparkline_in_7d?: { price: number[] };
}

export async function fetchTopCoins(limit = 20): Promise<CryptoSnapshot[]> {
  return cached(`cg:top:${limit}`, 60_000, async () => {
    try {
      const url = `${BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=true&price_change_percentage=24h`;
      const res = await fetch(url, {
        headers: { accept: 'application/json' },
        next: { revalidate: 60 },
      });
      if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status}`);
      const data: CGCoin[] = await res.json();
      const now = Date.now();
      return data.map((c) => {
        const spark: PricePoint[] | undefined = c.sparkline_in_7d?.price.map((v, i, arr) => ({
          t: now - (arr.length - i) * 60 * 60 * 1000,
          v,
        }));
        return {
          symbol: c.symbol.toUpperCase(),
          name: c.name,
          price: c.current_price,
          changePct: c.price_change_percentage_24h ?? 0,
          currency: 'USD',
          assetClass: 'crypto',
          marketCap: c.market_cap,
          rank: c.market_cap_rank,
          image: c.image,
          spark,
          lastUpdated: now,
          source: 'CoinGecko',
        } satisfies CryptoSnapshot;
      });
    } catch (err) {
      console.warn('[coingecko] falling back to mock', err);
      return mockCoins(limit);
    }
  });
}

export async function fetchGlobalCryptoMcap(): Promise<{
  total_market_cap_usd: number;
  market_cap_change_pct_24h: number;
  btc_dominance: number;
  source: string;
} | null> {
  return cached('cg:global', 5 * 60_000, async () => {
    try {
      const res = await fetch(`${BASE}/global`, { next: { revalidate: 300 } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json();
      return {
        total_market_cap_usd: j.data.total_market_cap.usd,
        market_cap_change_pct_24h: j.data.market_cap_change_percentage_24h_usd,
        btc_dominance: j.data.market_cap_percentage.btc,
        source: 'CoinGecko',
      };
    } catch {
      return null;
    }
  });
}

// ---------- mock fallback ----------
function mockCoins(limit: number): CryptoSnapshot[] {
  const seeds: Array<Partial<CryptoSnapshot> & { name: string; symbol: string; price: number }> = [
    { symbol: 'BTC', name: 'Bitcoin', price: 67234, marketCap: 1_320_000_000_000, rank: 1 },
    { symbol: 'ETH', name: 'Ethereum', price: 3520, marketCap: 423_000_000_000, rank: 2 },
    { symbol: 'USDT', name: 'Tether', price: 1.0, marketCap: 112_000_000_000, rank: 3 },
    { symbol: 'BNB', name: 'BNB', price: 612, marketCap: 89_000_000_000, rank: 4 },
    { symbol: 'SOL', name: 'Solana', price: 168, marketCap: 78_000_000_000, rank: 5 },
    { symbol: 'XRP', name: 'XRP', price: 0.58, marketCap: 32_000_000_000, rank: 6 },
    { symbol: 'USDC', name: 'USD Coin', price: 1.0, marketCap: 33_000_000_000, rank: 7 },
    { symbol: 'ADA', name: 'Cardano', price: 0.41, marketCap: 14_500_000_000, rank: 8 },
    { symbol: 'DOGE', name: 'Dogecoin', price: 0.13, marketCap: 19_000_000_000, rank: 9 },
    { symbol: 'AVAX', name: 'Avalanche', price: 28.4, marketCap: 11_200_000_000, rank: 10 },
    { symbol: 'TRX', name: 'TRON', price: 0.13, marketCap: 11_400_000_000, rank: 11 },
    { symbol: 'DOT', name: 'Polkadot', price: 6.4, marketCap: 9_100_000_000, rank: 12 },
    { symbol: 'LINK', name: 'Chainlink', price: 14.2, marketCap: 8_700_000_000, rank: 13 },
    { symbol: 'MATIC', name: 'Polygon', price: 0.58, marketCap: 5_700_000_000, rank: 14 },
    { symbol: 'TON', name: 'Toncoin', price: 7.1, marketCap: 24_000_000_000, rank: 15 },
    { symbol: 'SHIB', name: 'Shiba Inu', price: 0.0000182, marketCap: 10_700_000_000, rank: 16 },
    { symbol: 'LTC', name: 'Litecoin', price: 72, marketCap: 5_300_000_000, rank: 17 },
    { symbol: 'BCH', name: 'Bitcoin Cash', price: 412, marketCap: 8_100_000_000, rank: 18 },
    { symbol: 'NEAR', name: 'NEAR Protocol', price: 5.6, marketCap: 6_100_000_000, rank: 19 },
    { symbol: 'UNI', name: 'Uniswap', price: 8.4, marketCap: 5_000_000_000, rank: 20 },
  ];
  const now = Date.now();
  return seeds.slice(0, limit).map((c) => {
    const seed = (c.symbol.charCodeAt(0) + (c.symbol.charCodeAt(1) ?? 0)) % 12;
    const changePct = (seed - 6) / 1.5;
    const spark: PricePoint[] = Array.from({ length: 24 }, (_, i) => {
      const drift = Math.sin(i / 3 + seed) * 0.02 + (i / 24) * (changePct / 100);
      return { t: now - (24 - i) * 60 * 60 * 1000, v: c.price * (1 + drift) };
    });
    return {
      symbol: c.symbol,
      name: c.name,
      price: c.price,
      changePct,
      currency: 'USD',
      assetClass: 'crypto',
      marketCap: c.marketCap,
      rank: c.rank,
      spark,
      lastUpdated: now,
      source: 'Fallback dataset',
      isMock: true,
    } as CryptoSnapshot;
  });
}
