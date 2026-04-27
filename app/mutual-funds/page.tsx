import * as React from 'react';
import { MUTUAL_FUNDS, MF_CATEGORIES } from '@/lib/data/mutual-funds';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { changeClass, fmtPct, fmtCurrency, fmtCompact } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import type { MutualFund } from '@/lib/types';

export default function MutualFundsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Mutual Funds · India"
        title="Categorised fund explorer"
        description="A curated education-grade dataset across Large Cap, Mid Cap, Small Cap, ELSS, Index, Hybrid and Debt funds. Numbers are illustrative — there is no free real-time MF API in India."
        action={<Badge variant="mock">Simulated dataset</Badge>}
      />

      <Card className="border-accent-amber/20 bg-accent-amber/5">
        <p className="text-sm text-ink-dim">
          <strong className="text-accent-amber">Heads up.</strong> Disha ships a
          curated dataset of real, well-known funds with{' '}
          <em>illustrative</em> NAVs and trailing returns. To wire live AMFI/NAV
          data, swap{' '}
          <code className="rounded bg-white/5 px-1 py-0.5 text-[11px]">lib/data/mutual-funds.ts</code>{' '}
          for an API loader (e.g. AMFI's daily NAV file at{' '}
          <code className="rounded bg-white/5 px-1 py-0.5 text-[11px]">https://www.amfiindia.com/spages/NAVAll.txt</code>).
        </p>
      </Card>

      {MF_CATEGORIES.map((cat) => {
        const funds = MUTUAL_FUNDS.filter((f) => f.category === cat);
        if (!funds.length) return null;
        return (
          <section key={cat}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold tracking-tight">{cat}</h2>
              <span className="text-xs text-ink-mute">{funds.length} funds</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {funds.map((f) => (
                <FundCard key={f.id} fund={f} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function FundCard({ fund }: { fund: MutualFund }) {
  const riskCls: Record<MutualFund['riskGrade'], string> = {
    Low: 'bg-signal-bull/10 text-signal-bull border-signal-bull/30',
    Moderate: 'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/30',
    High: 'bg-accent-amber/10 text-accent-amber border-accent-amber/30',
    'Very High': 'bg-signal-bear/10 text-signal-bear border-signal-bear/30',
  };
  return (
    <div className="glass relative overflow-hidden rounded-2xl p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-sm font-semibold tracking-tight text-ink">
            {fund.name}
          </h3>
          <p className="mt-0.5 text-[11px] text-ink-mute">{fund.amc}</p>
        </div>
        <span className={cn('rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider', riskCls[fund.riskGrade])}>
          {fund.riskGrade}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
        <KV label="NAV" value={fmtCurrency(fund.nav, 'INR')} />
        <KV label="1Y" value={fmtPct(fund.return1Y)} valueCls={changeClass(fund.return1Y)} />
        <KV label="3Y" value={fmtPct(fund.return3Y)} valueCls={changeClass(fund.return3Y)} />
        <KV label="5Y" value={fmtPct(fund.return5Y)} valueCls={changeClass(fund.return5Y)} />
        <KV label="Expense" value={`${fund.expenseRatio.toFixed(2)}%`} />
        <KV label="AUM" value={`₹${fmtCompact(fund.aum * 1_00_00_000, 'INR').replace('₹', '')}`} />
      </div>
    </div>
  );
}

function KV({ label, value, valueCls }: { label: string; value: string; valueCls?: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-ink-mute">{label}</p>
      <p className={cn('num mt-0.5 text-sm font-medium', valueCls ?? 'text-ink')}>{value}</p>
    </div>
  );
}
