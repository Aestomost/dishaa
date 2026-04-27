import * as React from 'react';
import { REAL_ESTATE } from '@/lib/data/real-estate';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge, DirectionBadge } from '@/components/ui/Badge';
import { changeClass, fmtPct, fmtCurrency } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { Building2 } from 'lucide-react';

export default function RealEstatePage() {
  // Sort by YoY change desc.
  const sorted = [...REAL_ESTATE].sort((a, b) => b.yoyChange - a.yoyChange);
  const avgYoY = REAL_ESTATE.reduce((s, c) => s + c.yoyChange, 0) / REAL_ESTATE.length;
  const avgYield =
    REAL_ESTATE.reduce((s, c) => s + c.rentalYield, 0) / REAL_ESTATE.length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Real Estate · India"
        title="The long-term asset class"
        description="City-level price and rental-yield indicators for major Indian metros. Real estate is illiquid and slow-moving — Disha treats it as a structural allocation, not a tactical trade."
        action={<Badge variant="mock">Static dataset</Badge>}
      />

      <Card className="border-accent-amber/20 bg-accent-amber/5">
        <p className="text-sm text-ink-dim">
          <strong className="text-accent-amber">Limitation.</strong> India does
          not have an open real-estate price API. This dataset is a curated,{' '}
          <em>illustrative</em> snapshot derived from publicly reported market
          commentary. Treat it as directional, not transactional. To upgrade,
          plug a paid feed (Magicbricks, 99acres, RBI Housing Price Index)
          into <code className="rounded bg-white/5 px-1 py-0.5 text-[11px]">lib/data/real-estate.ts</code>.
        </p>
      </Card>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-[11px] uppercase tracking-wider text-ink-mute">Cities tracked</p>
          <p className="num mt-1 text-2xl font-semibold">{REAL_ESTATE.length}</p>
          <p className="mt-1 text-xs text-ink-dim">Tier 1 + leading Tier 2</p>
        </Card>
        <Card>
          <p className="text-[11px] uppercase tracking-wider text-ink-mute">Avg YoY change</p>
          <p className={cn('num mt-1 text-2xl font-semibold', changeClass(avgYoY))}>
            {fmtPct(avgYoY)}
          </p>
          <p className="mt-1 text-xs text-ink-dim">Across listed metros</p>
        </Card>
        <Card>
          <p className="text-[11px] uppercase tracking-wider text-ink-mute">Avg rental yield</p>
          <p className="num mt-1 text-2xl font-semibold text-accent-mint">
            {avgYield.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-ink-dim">Annualised, gross</p>
        </Card>
      </section>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase tracking-wider text-ink-mute">
                <th className="px-4 py-3 text-left font-medium">City</th>
                <th className="px-4 py-3 text-right font-medium">₹ / sqft</th>
                <th className="px-4 py-3 text-right font-medium">YoY change</th>
                <th className="px-4 py-3 text-right font-medium">Rental yield</th>
                <th className="px-4 py-3 text-center font-medium">Outlook</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((m) => (
                <tr key={m.city} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5">
                        <Building2 className="h-4 w-4 text-ink-dim" />
                      </div>
                      <div>
                        <p className="font-medium text-ink">{m.city}</p>
                        <p className="text-[11px] text-ink-mute">{m.state}</p>
                      </div>
                    </div>
                  </td>
                  <td className="num px-4 py-3 text-right font-medium">
                    {fmtCurrency(m.pricePerSqft, 'INR')}
                  </td>
                  <td className={cn('num px-4 py-3 text-right font-medium', changeClass(m.yoyChange))}>
                    {fmtPct(m.yoyChange)}
                  </td>
                  <td className="num px-4 py-3 text-right text-accent-mint">
                    {m.rentalYield.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 text-center">
                    <DirectionBadge direction={m.outlook} size="sm" />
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
