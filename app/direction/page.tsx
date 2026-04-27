import * as React from 'react';
import { Compass, Info } from 'lucide-react';
import { fetchUSIndices, fetchIndianIndices } from '@/lib/api/alphavantage';
import { fetchTopCoins, fetchGlobalCryptoMcap } from '@/lib/api/coingecko';
import { fetchGold } from '@/lib/api/metals';
import { runDishaEngine } from '@/lib/engine/direction';
import { PageHeader } from '@/components/layout/PageHeader';
import { DirectionBadge, Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils/cn';
import type { Direction } from '@/lib/types';

export const revalidate = 300;

export default async function DirectionPage() {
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

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Disha Engine"
        title={
          <>
            Market <span className="text-brand-gradient">Direction</span>
          </>
        }
        description="A rule-based read of where capital is leaning right now. Every signal is exposed — no black box, no hidden AI. Use it as a starting point for your own thinking."
      />

      {/* Verdict hero */}
      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 relative overflow-hidden">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-50 blur-3xl"
            style={{
              background:
                'radial-gradient(closest-side, rgba(124,92,255,0.4), rgba(34,211,238,0.15), transparent)',
            }}
          />
          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-brand-glow" />
                  <p className="text-[11px] uppercase tracking-[0.2em] text-brand-glow">
                    Verdict
                  </p>
                </div>
                <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight">
                  {verdict.overall === 'bullish'
                    ? 'Risk-on'
                    : verdict.overall === 'bearish'
                      ? 'Risk-off'
                      : 'Sit tight'}
                </h2>
                <p className="mt-2 max-w-md text-sm text-ink-dim">
                  Score {verdict.score >= 0 ? '+' : ''}
                  {verdict.score} on a −100/+100 scale. Confidence:{' '}
                  <span className="text-ink">{verdict.confidence}</span>.
                </p>
              </div>
              <DirectionBadge direction={verdict.overall} size="lg" />
            </div>

            {/* Allocation grid */}
            <div className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <AllocPill label="Equity" value={verdict.allocation.equity} />
              <AllocPill label="Debt" value={verdict.allocation.debt} />
              <AllocPill label="Gold" value={verdict.allocation.gold} />
              <AllocPill label="Crypto" value={verdict.allocation.crypto} />
              <AllocPill label="Real Est." value={verdict.allocation.realEstate} />
              <AllocPill label="Cash" value={verdict.allocation.cash} />
            </div>

            <p className="mt-5 rounded-xl border border-white/5 bg-white/[0.02] p-4 text-sm text-ink-dim">
              <strong className="text-ink">Suggested posture:</strong>{' '}
              {verdict.allocation.rationale}
            </p>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-accent-cyan" />
            <p className="text-[11px] uppercase tracking-[0.2em] text-accent-cyan">
              How to read this
            </p>
          </div>
          <ul className="mt-3 space-y-3 text-sm text-ink-dim">
            <li>
              <strong className="text-ink">Signals are pure functions</strong> of
              live prices. No predictions, no AI forecasts.
            </li>
            <li>
              Each signal contributes a <em>direction</em> and a <em>weight</em>{' '}
              between 0.1 and 1. The score is a weight-normalised sum.
            </li>
            <li>
              <strong className="text-ink">Confidence is downgraded</strong> when
              signals disagree, or when underlying data is simulated.
            </li>
            <li>
              The allocation is a tilt around a diversified baseline. Treat it
              as a thinking aid — not a recommendation.
            </li>
          </ul>
        </Card>
      </section>

      {/* Signals breakdown */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold tracking-tight">Signal breakdown</h2>
          <p className="text-xs text-ink-mute">
            {verdict.signals.length} signals · generated{' '}
            {new Date(verdict.generatedAt).toLocaleTimeString('en-IN')}
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {verdict.signals.map((s) => (
            <SignalRow key={s.id} signal={s} />
          ))}
        </div>
      </section>
    </div>
  );
}

function AllocPill({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
      <p className="text-[10px] uppercase tracking-wider text-ink-mute">{label}</p>
      <p className="num mt-1 text-2xl font-semibold tracking-tight">{value.toFixed(0)}%</p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand to-accent-cyan transition-all"
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
    </div>
  );
}

function SignalRow({ signal }: { signal: { id: string; label: string; detail: string; direction: Direction; weight: number; source: string } }) {
  const dirStyles: Record<Direction, string> = {
    bullish: 'border-signal-bull/25 bg-signal-bull/[0.04]',
    bearish: 'border-signal-bear/25 bg-signal-bear/[0.04]',
    neutral: 'border-white/5 bg-white/[0.02]',
  };
  const isMock = /simulated/i.test(signal.source);
  return (
    <div className={cn('relative rounded-2xl border p-4', dirStyles[signal.direction])}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-ink">{signal.label}</h3>
          <p className="mt-1 text-xs text-ink-dim">{signal.detail}</p>
        </div>
        <DirectionBadge direction={signal.direction} size="sm" />
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex-1 mr-3">
          <div className="mb-1 flex justify-between text-[10px] uppercase tracking-wider text-ink-mute">
            <span>Weight</span>
            <span className="num text-ink-dim">{(signal.weight * 100).toFixed(0)}%</span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-white/[0.05]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand to-accent-cyan"
              style={{ width: `${signal.weight * 100}%` }}
            />
          </div>
        </div>
        {isMock ? (
          <Badge variant="mock">Mock</Badge>
        ) : (
          <span className="text-[10px] uppercase tracking-wider text-ink-mute">
            {signal.source}
          </span>
        )}
      </div>
    </div>
  );
}
