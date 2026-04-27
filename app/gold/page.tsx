import * as React from 'react';
import { fetchGold } from '@/lib/api/metals';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, StatCard } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { TrendChart } from '@/components/charts/TrendChart';
import { fmtPct, fmtCurrency, changeClass } from '@/lib/utils/format';

export const revalidate = 300;

export default async function GoldPage() {
  const gold = await fetchGold();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Gold"
        title="The classic hedge"
        description="Gold is shown in INR per 10 grams (the Indian retail convention) alongside USD per troy ounce. Pricing comes from Metals API when configured, with a CoinGecko PAXG proxy fallback."
        action={
          <Badge variant={gold.isMock ? 'mock' : 'brand'}>
            {gold.isMock ? 'Simulated dataset' : `Source: ${gold.source}`}
          </Badge>
        }
      />

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="₹ per 10 g"
          value={fmtCurrency(gold.spotINRper10g, 'INR')}
          delta={
            <span className={changeClass(gold.changePct)}>{fmtPct(gold.changePct)}</span>
          }
          hint="Indian retail benchmark"
          accent="amber"
        />
        <StatCard
          label="$ per troy oz"
          value={fmtCurrency(gold.spotUSDperOz, 'USD')}
          hint="Global spot reference"
          accent="brand"
        />
        <StatCard
          label="$ per gram"
          value={fmtCurrency(gold.spotUSDperGram, 'USD')}
          hint="Derived: 1 oz = 31.1035 g"
          accent="cyan"
        />
      </section>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight">30-day trend</h2>
            <p className="mt-0.5 text-xs text-ink-dim">
              USD per troy ounce · {gold.isMock ? 'Disha simulated' : 'CoinGecko PAXG/Metals API'}
            </p>
          </div>
          <Badge variant="muted">USD / oz</Badge>
        </div>
        <TrendChart
          data={gold.spark}
          positive={gold.changePct >= 0}
          formatter={(v) => `$${v.toFixed(0)}`}
          yLabel="USD"
        />
      </Card>

      <Card className="border-accent-amber/20 bg-accent-amber/5">
        <h3 className="text-sm font-semibold tracking-tight text-accent-amber">
          Why gold matters in an Indian portfolio
        </h3>
        <p className="mt-2 text-sm text-ink-dim">
          Gold has historically acted as a hedge against equity drawdowns and INR
          depreciation. The Disha Engine uses gold's trend as a proxy for risk-off
          positioning — a strong gold rally typically coincides with weaker risk
          appetite in equities. A 5–15% allocation is common in Indian
          balanced portfolios, depending on your view.
        </p>
      </Card>
    </div>
  );
}
