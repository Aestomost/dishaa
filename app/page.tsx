import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { fetchUSIndices, fetchIndianIndices } from '@/lib/api/alphavantage';
import { fetchTopCoins, fetchGlobalCryptoMcap } from '@/lib/api/coingecko';
import { fetchGold, goldAsAssetSnapshot } from '@/lib/api/metals';
import { runDishaEngine } from '@/lib/engine/direction';
import { MarketSentiment } from '@/components/dashboard/MarketSentiment';
import { IndexCard } from '@/components/dashboard/IndexCard';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { PageHeader } from '@/components/layout/PageHeader';
import { fmtCompact, fmtPct, changeClass } from '@/lib/utils/format';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils/cn';

// Revalidate the dashboard every 5 minutes — caches API responses, keeps
// free-tier rate limits safe.
export const revalidate = 300;

export default async function DashboardPage() {
  // Parallelise everything — slowest call gates the page.
  const [usIndices, inIndices, topCoins, gold, mcap] = await Promise.all([
    fetchUSIndices(),
    fetchIndianIndices(),
    fetchTopCoins(20),
    fetchGold(),
    fetchGlobalCryptoMcap(),
  ]);

  const verdict = runDishaEngine({
    usIndices,
    inIndices,
    topCoins,
    gold,
    cryptoMcapChangePct: mcap?.market_cap_change_pct_24h ?? null,
  });

  const goldAsset = goldAsAssetSnapshot(gold, 'INR');
  const btc = topCoins.find((c) => c.symbol === 'BTC');
  const eth = topCoins.find((c) => c.symbol === 'ETH');
  const sol = topCoins.find((c) => c.symbol === 'SOL');

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="animate-fade-up">
        <PageHeader
          eyebrow="Disha · Dashboard"
          title={
            <>
              Markets with <span className="text-brand-gradient">Direction</span>
            </>
          }
          description="A unified read on global equities, India, mutual funds, gold, crypto and real estate — built to help you decide where capital should go, not just to display data."
          action={
            <Link
              href="/direction"
              className="group inline-flex items-center gap-2 rounded-xl bg-brand/15 px-4 py-2 text-sm font-medium text-brand-glow ring-1 ring-brand/30 transition hover:bg-brand/25"
            >
              <Sparkles className="h-4 w-4" />
              Run Direction Engine
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          }
        />
      </section>

      {/* Sentiment hero card + crypto market cap */}
      <section className="grid gap-4 lg:grid-cols-3 animate-fade-up">
        <div className="lg:col-span-2">
          <MarketSentiment verdict={verdict} />
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
          <SnapshotCard
            label="Total crypto mcap"
            value={mcap ? `$${fmtCompact(mcap.total_market_cap_usd, 'USD').replace('$', '')}` : '—'}
            change={mcap?.market_cap_change_pct_24h}
            hint={mcap ? `BTC dominance: ${mcap.btc_dominance.toFixed(1)}%` : 'Source unavailable'}
          />
          <SnapshotCard
            label="Gold (₹/10g)"
            value={`₹${(gold.spotINRper10g).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
            change={gold.changePct}
            hint={gold.isMock ? 'Simulated dataset' : `Source: ${gold.source}`}
            mock={gold.isMock}
          />
          <SnapshotCard
            label="Bitcoin"
            value={btc ? `$${btc.price.toLocaleString('en-US', { maximumFractionDigits: 0 })}` : '—'}
            change={btc?.changePct}
            hint={btc?.isMock ? 'Fallback dataset' : 'Source: CoinGecko'}
            mock={btc?.isMock}
          />
          <SnapshotCard
            label="Ethereum"
            value={eth ? `$${eth.price.toLocaleString('en-US', { maximumFractionDigits: 0 })}` : '—'}
            change={eth?.changePct}
            hint={eth?.isMock ? 'Fallback dataset' : 'Source: CoinGecko'}
            mock={eth?.isMock}
          />
        </div>
      </section>

      {/* Indian indices */}
      <section className="animate-fade-up">
        <SectionHeader
          title="Indian markets"
          subtitle="NIFTY, Sensex, Bank & IT — daily move snapshot"
          href="/stocks"
          cta="Stocks"
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {inIndices.map((idx) => (
            <IndexCard key={idx.symbol} asset={idx} />
          ))}
        </div>
      </section>

      {/* Global indices */}
      <section className="animate-fade-up">
        <SectionHeader
          title="Global markets"
          subtitle="US benchmark ETFs as a proxy for index levels"
          href="/stocks"
          cta="Stocks"
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {usIndices.map((idx) => (
            <IndexCard key={idx.symbol} asset={idx} />
          ))}
        </div>
      </section>

      {/* Crypto + Gold + Real estate snippet */}
      <section className="grid gap-4 lg:grid-cols-3 animate-fade-up">
        <div className="lg:col-span-2 glass rounded-2xl p-5">
          <SectionHeader
            title="Top crypto"
            subtitle="Live from CoinGecko · 24h"
            href="/crypto"
            cta="See all 20"
          />
          <div className="grid gap-2 sm:grid-cols-2">
            {[btc, eth, sol].filter(Boolean).slice(0, 3).map((c) => c && (
              <div
                key={c.symbol}
                className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] px-3 py-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {c.image && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={c.image} alt={c.name} className="h-7 w-7 rounded-full" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{c.name}</p>
                    <p className="text-[10px] uppercase tracking-wider text-ink-mute">
                      {c.symbol}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="num text-sm font-semibold">
                    ${c.price.toLocaleString('en-US', { maximumFractionDigits: c.price < 1 ? 4 : 2 })}
                  </p>
                  <p className={cn('num text-[11px]', changeClass(c.changePct))}>
                    {fmtPct(c.changePct)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <SectionHeader
            title="Gold trend"
            subtitle="A classic hedge in the allocation mix"
            href="/gold"
            cta="Gold"
          />
          <IndexCard asset={goldAsset} />
        </div>
      </section>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
function SnapshotCard({
  label,
  value,
  change,
  hint,
  mock,
}: {
  label: string;
  value: string;
  change?: number;
  hint?: string;
  mock?: boolean;
}) {
  return (
    <div className="glass relative overflow-hidden rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] uppercase tracking-wider text-ink-mute">{label}</p>
        {mock && <Badge variant="mock">Mock</Badge>}
      </div>
      <p className="num mt-2 text-xl font-semibold tracking-tight">{value}</p>
      {typeof change === 'number' && (
        <p className={cn('num mt-1 text-xs', changeClass(change))}>{fmtPct(change)}</p>
      )}
      {hint && <p className="mt-2 text-[10px] text-ink-mute">{hint}</p>}
    </div>
  );
}
