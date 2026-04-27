import * as React from 'react';
import { fetchTopCoins, fetchGlobalCryptoMcap } from '@/lib/api/coingecko';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, StatCard } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Sparkline } from '@/components/charts/Sparkline';
import { changeClass, fmtPct, fmtCompact } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

export const revalidate = 60;

export default async function CryptoPage() {
  const [coins, mcap] = await Promise.all([fetchTopCoins(20), fetchGlobalCryptoMcap()]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Crypto"
        title="Top 20 cryptocurrencies"
        description="Market cap, 24-hour move and 7-day trend. Powered by CoinGecko (no key required), with a graceful fallback dataset if the API is unreachable."
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total market cap"
          value={mcap ? `$${fmtCompact(mcap.total_market_cap_usd, 'USD').replace('$', '')}` : '—'}
          delta={
            mcap ? (
              <span className={changeClass(mcap.market_cap_change_pct_24h)}>
                {fmtPct(mcap.market_cap_change_pct_24h)}
              </span>
            ) : null
          }
          accent="brand"
          hint="24h change · CoinGecko"
        />
        <StatCard
          label="BTC dominance"
          value={mcap ? `${mcap.btc_dominance.toFixed(1)}%` : '—'}
          accent="amber"
          hint="Share of total crypto market cap"
        />
        <StatCard
          label="Coins tracked"
          value={String(coins.length)}
          accent="cyan"
          hint="Top by market capitalisation"
        />
      </section>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase tracking-wider text-ink-mute">
                <th className="px-4 py-3 text-left font-medium">#</th>
                <th className="px-4 py-3 text-left font-medium">Asset</th>
                <th className="px-4 py-3 text-right font-medium">Price</th>
                <th className="px-4 py-3 text-right font-medium">24h</th>
                <th className="px-4 py-3 text-right font-medium">Mcap</th>
                <th className="px-4 py-3 text-right font-medium">7d</th>
              </tr>
            </thead>
            <tbody>
              {coins.map((c) => (
                <tr key={c.symbol} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                  <td className="px-4 py-3 text-ink-mute">{c.rank ?? '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {c.image && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={c.image} alt={c.name} className="h-7 w-7 rounded-full" />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-ink">{c.name}</span>
                          {c.isMock && <Badge variant="mock">Mock</Badge>}
                        </div>
                        <span className="text-[10px] uppercase tracking-wider text-ink-mute">
                          {c.symbol}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="num px-4 py-3 text-right font-medium">
                    ${c.price.toLocaleString('en-US', { maximumFractionDigits: c.price < 1 ? 4 : 2 })}
                  </td>
                  <td className={cn('num px-4 py-3 text-right font-medium', changeClass(c.changePct))}>
                    {fmtPct(c.changePct)}
                  </td>
                  <td className="num px-4 py-3 text-right text-ink-dim">
                    ${c.marketCap ? fmtCompact(c.marketCap, 'USD').replace('$', '') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="ml-auto w-24">
                      <Sparkline data={c.spark ?? []} positive={c.changePct >= 0} height={28} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
