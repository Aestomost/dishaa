import * as React from 'react';
import Link from 'next/link';
import { fetchUSIndices, fetchIndianIndices } from '@/lib/api/alphavantage';
import { PageHeader } from '@/components/layout/PageHeader';
import { IndexCard } from '@/components/dashboard/IndexCard';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Info } from 'lucide-react';

export const revalidate = 300;

export default async function StocksPage() {
  const [us, india] = await Promise.all([fetchUSIndices(), fetchIndianIndices()]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Stocks"
        title="Equity markets"
        description="Live snapshots of major US ETF benchmarks and Indian indices. The Indian indices use a curated simulated dataset where free real-time APIs are not available — clearly labeled below."
      />

      <Card className="flex items-start gap-3 border-accent-cyan/20 bg-accent-cyan/5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" />
        <div className="text-sm text-ink-dim">
          To upgrade Indian-market data to live values, plug in a Twelve Data or
          NSE-licensed feed via the API layer in <code className="rounded bg-white/5 px-1 py-0.5 text-[11px]">lib/api/</code>.
          Disha is built so swapping data sources is a single-file change.
        </div>
      </Card>

      <section>
        <h2 className="mb-3 text-base font-semibold tracking-tight">Indian indices</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {india.map((idx) => (
            <IndexCard key={idx.symbol} asset={idx} />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold tracking-tight">US benchmarks</h2>
          <Badge variant="muted">via Alpha Vantage</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {us.map((idx) => (
            <IndexCard key={idx.symbol} asset={idx} />
          ))}
        </div>
      </section>

      <Card>
        <h3 className="text-sm font-semibold tracking-tight">Want a specific stock?</h3>
        <p className="mt-1 text-sm text-ink-dim">
          Stock-symbol search is a one-line addition once you wire your preferred
          data source. Use the snapshot fetcher in{' '}
          <code className="rounded bg-white/5 px-1 py-0.5 text-[11px]">lib/api/alphavantage.ts</code>{' '}
          (see <code className="rounded bg-white/5 px-1 py-0.5 text-[11px]">fetchStockQuote(symbol)</code>).
        </p>
        <Link href="/portfolio" className="mt-3 inline-flex text-xs font-medium text-brand-glow">
          → Track holdings in your Portfolio
        </Link>
      </Card>
    </div>
  );
}
