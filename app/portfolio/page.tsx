'use client';

import * as React from 'react';
import { Plus, Trash2, Wallet } from 'lucide-react';
import { usePortfolio } from '@/lib/store/portfolio';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { fmtCurrency, fmtPct, changeClass } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import type { AssetClass, PortfolioHolding } from '@/lib/types';

const ASSET_CLASS_OPTIONS: { value: AssetClass; label: string }[] = [
  { value: 'global_equity', label: 'Global Equity' },
  { value: 'india_equity', label: 'Indian Equity' },
  { value: 'mutual_fund', label: 'Mutual Fund' },
  { value: 'gold', label: 'Gold' },
  { value: 'crypto', label: 'Crypto' },
  { value: 'real_estate', label: 'Real Estate' },
  { value: 'cash', label: 'Cash' },
];

export default function PortfolioPage() {
  // We hydrate after mount to avoid SSR mismatch with localStorage.
  const [hydrated, setHydrated] = React.useState(false);
  const holdings = usePortfolio((s) => s.holdings);
  const add = usePortfolio((s) => s.add);
  const remove = usePortfolio((s) => s.remove);
  const clear = usePortfolio((s) => s.clear);

  React.useEffect(() => setHydrated(true), []);

  const [showForm, setShowForm] = React.useState(false);

  const stats = React.useMemo(() => computeStats(holdings), [holdings]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Portfolio"
        title="Track your holdings"
        description="A privacy-first tracker — your data never leaves your device. Add holdings manually across asset classes; the app stores them in localStorage."
        action={
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" /> {showForm ? 'Hide form' : 'Add holding'}
          </Button>
        }
      />

      {showForm && (
        <Card>
          <AddHoldingForm
            onSubmit={(h) => {
              add(h);
              setShowForm(false);
            }}
          />
        </Card>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Holdings"
          value={hydrated ? String(holdings.length) : '—'}
          accent="brand"
          hint="Across all asset classes"
        />
        <StatCard
          label="Cost basis"
          value={hydrated ? fmtCurrency(stats.cost, 'INR') : '—'}
          accent="cyan"
          hint="Sum of (units × avg price), normalised"
        />
        <StatCard
          label="Current value"
          value={hydrated ? fmtCurrency(stats.value, 'INR') : '—'}
          delta={
            hydrated && stats.cost > 0 ? (
              <span className={changeClass(stats.pnlPct)}>{fmtPct(stats.pnlPct)}</span>
            ) : null
          }
          accent={stats.pnlPct >= 0 ? 'mint' : 'amber'}
          hint={
            hydrated && stats.cost > 0
              ? `${fmtCurrency(stats.pnl, 'INR')} unrealised`
              : 'Add holdings to compute'
          }
        />
      </section>

      {hydrated && holdings.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5">
            <Wallet className="h-5 w-5 text-ink-dim" />
          </div>
          <h3 className="text-base font-semibold tracking-tight">No holdings yet</h3>
          <p className="max-w-md text-sm text-ink-dim">
            Add your first holding to start tracking. We store everything in your
            browser's localStorage — nothing is sent to any server.
          </p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" /> Add your first holding
          </Button>
        </Card>
      ) : null}

      {hydrated && holdings.length > 0 ? (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/5 text-[10px] uppercase tracking-wider text-ink-mute">
                  <th className="px-4 py-3 text-left font-medium">Asset</th>
                  <th className="px-4 py-3 text-left font-medium">Class</th>
                  <th className="px-4 py-3 text-right font-medium">Units</th>
                  <th className="px-4 py-3 text-right font-medium">Avg price</th>
                  <th className="px-4 py-3 text-right font-medium">Current</th>
                  <th className="px-4 py-3 text-right font-medium">P&L</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => {
                  const cur = h.currentPrice * h.units;
                  const cost = h.avgPrice * h.units;
                  const pnl = cur - cost;
                  const pnlPct = cost > 0 ? (pnl / cost) * 100 : 0;
                  return (
                    <tr key={h.id} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <div className="font-medium text-ink">{h.name}</div>
                        <div className="text-[11px] text-ink-mute">{h.symbol}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="muted">
                          {ASSET_CLASS_OPTIONS.find((a) => a.value === h.assetClass)?.label ?? h.assetClass}
                        </Badge>
                      </td>
                      <td className="num px-4 py-3 text-right">{h.units}</td>
                      <td className="num px-4 py-3 text-right">
                        {fmtCurrency(h.avgPrice, h.currency)}
                      </td>
                      <td className="num px-4 py-3 text-right">
                        {fmtCurrency(h.currentPrice, h.currency)}
                      </td>
                      <td className={cn('num px-4 py-3 text-right font-medium', changeClass(pnlPct))}>
                        {fmtPct(pnlPct)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => remove(h.id)}
                          className="rounded-lg p-1.5 text-ink-mute hover:bg-signal-bear/10 hover:text-signal-bear"
                          aria-label="Remove"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-white/5 bg-white/[0.01] px-4 py-3 text-right">
            <Button variant="danger" size="sm" onClick={() => confirm('Clear all holdings?') && clear()}>
              <Trash2 className="h-3.5 w-3.5" /> Clear all
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
function AddHoldingForm({ onSubmit }: { onSubmit: (h: Omit<PortfolioHolding, 'id' | 'addedAt'>) => void }) {
  const [form, setForm] = React.useState({
    symbol: '',
    name: '',
    assetClass: 'india_equity' as AssetClass,
    units: '',
    avgPrice: '',
    currentPrice: '',
    currency: 'INR' as 'INR' | 'USD',
  });

  const canSubmit =
    form.symbol.trim() &&
    form.name.trim() &&
    Number(form.units) > 0 &&
    Number(form.avgPrice) > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!canSubmit) return;
        const cur = Number(form.currentPrice) > 0 ? Number(form.currentPrice) : Number(form.avgPrice);
        onSubmit({
          symbol: form.symbol.trim().toUpperCase(),
          name: form.name.trim(),
          assetClass: form.assetClass,
          units: Number(form.units),
          avgPrice: Number(form.avgPrice),
          currentPrice: cur,
          currency: form.currency,
        });
        setForm((f) => ({ ...f, symbol: '', name: '', units: '', avgPrice: '', currentPrice: '' }));
      }}
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      <Field label="Symbol">
        <input
          value={form.symbol}
          onChange={(e) => setForm((f) => ({ ...f, symbol: e.target.value }))}
          placeholder="e.g. RELIANCE"
          className={inputCls}
        />
      </Field>
      <Field label="Name">
        <input
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder="Reliance Industries"
          className={inputCls}
        />
      </Field>
      <Field label="Asset class">
        <select
          value={form.assetClass}
          onChange={(e) => setForm((f) => ({ ...f, assetClass: e.target.value as AssetClass }))}
          className={inputCls}
        >
          {ASSET_CLASS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Currency">
        <select
          value={form.currency}
          onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value as 'INR' | 'USD' }))}
          className={inputCls}
        >
          <option value="INR">INR</option>
          <option value="USD">USD</option>
        </select>
      </Field>
      <Field label="Units">
        <input
          type="number"
          step="0.0001"
          value={form.units}
          onChange={(e) => setForm((f) => ({ ...f, units: e.target.value }))}
          placeholder="10"
          className={inputCls}
        />
      </Field>
      <Field label="Avg buy price">
        <input
          type="number"
          step="0.01"
          value={form.avgPrice}
          onChange={(e) => setForm((f) => ({ ...f, avgPrice: e.target.value }))}
          placeholder="2400"
          className={inputCls}
        />
      </Field>
      <Field label="Current price (opt.)">
        <input
          type="number"
          step="0.01"
          value={form.currentPrice}
          onChange={(e) => setForm((f) => ({ ...f, currentPrice: e.target.value }))}
          placeholder="defaults to avg"
          className={inputCls}
        />
      </Field>
      <div className="flex items-end">
        <Button type="submit" disabled={!canSubmit} className="w-full">
          <Plus className="h-4 w-4" /> Add to portfolio
        </Button>
      </div>
    </form>
  );
}

const inputCls =
  'w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-ink placeholder:text-ink-mute focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/30';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] uppercase tracking-wider text-ink-mute">
        {label}
      </span>
      {children}
    </label>
  );
}

// ────────────────────────────────────────────────────────────────────
function computeStats(holdings: PortfolioHolding[]) {
  // FX-normalise USD holdings using the same fallback rate as the gold module
  // so totals are coherent on a single chart. This is intentionally simple.
  const USD_INR = 83.4;
  let cost = 0;
  let value = 0;
  for (const h of holdings) {
    const fx = h.currency === 'USD' ? USD_INR : 1;
    cost += h.avgPrice * h.units * fx;
    value += h.currentPrice * h.units * fx;
  }
  const pnl = value - cost;
  const pnlPct = cost > 0 ? (pnl / cost) * 100 : 0;
  return { cost, value, pnl, pnlPct };
}
