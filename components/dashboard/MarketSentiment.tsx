import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Compass } from 'lucide-react';
import { DirectionBadge } from '@/components/ui/Badge';
import type { DirectionVerdict } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

export function MarketSentiment({ verdict }: { verdict: DirectionVerdict }) {
  // gauge value: -100..100 -> 0..100 percentage along bar
  const gaugePos = Math.max(0, Math.min(100, ((verdict.score + 100) / 200) * 100));

  return (
    <div className="glass relative overflow-hidden rounded-2xl p-6">
      {/* Decorative glow */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-50 blur-3xl"
        style={{
          background:
            'radial-gradient(closest-side, rgba(124,92,255,0.4), rgba(34,211,238,0.15), transparent)',
        }}
        aria-hidden
      />

      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-brand-glow" />
            <p className="text-[11px] uppercase tracking-[0.2em] text-brand-glow">
              Disha Engine
            </p>
          </div>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight md:text-3xl">
            Market Direction
          </h2>
          <p className="mt-1 max-w-md text-sm text-ink-dim">
            A rule-based read across global equities, India, crypto and gold.
            Transparent — every signal is visible.
          </p>
        </div>
        <DirectionBadge direction={verdict.overall} size="lg" />
      </div>

      {/* Gauge bar */}
      <div className="mt-6">
        <div className="relative h-2 rounded-full bg-white/5">
          <div className="absolute inset-y-0 left-0 right-0 rounded-full bg-gradient-to-r from-signal-bear/40 via-signal-flat/30 to-signal-bull/40" />
          <div
            className="absolute -top-1 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-bg bg-white shadow-glow transition-all duration-500"
            style={{ left: `${gaugePos}%` }}
            aria-hidden
          />
        </div>
        <div className="mt-2 flex justify-between text-[10px] uppercase tracking-wider text-ink-mute">
          <span>Bearish</span>
          <span>Neutral</span>
          <span>Bullish</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <Stat label="Score" value={`${verdict.score > 0 ? '+' : ''}${verdict.score}`} />
        <Stat label="Confidence" value={cap(verdict.confidence)} />
        <Stat label="Signals" value={String(verdict.signals.length)} />
      </div>

      <div className="mt-5 rounded-xl border border-white/5 bg-white/[0.02] p-4">
        <p className="text-xs uppercase tracking-wider text-ink-mute">
          Allocation suggestion
        </p>
        <p className="mt-1 text-sm text-ink">{verdict.allocation.rationale}</p>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          <Allocation label="Equity" value={verdict.allocation.equity} accent="brand" />
          <Allocation label="Debt" value={verdict.allocation.debt} accent="cyan" />
          <Allocation label="Gold" value={verdict.allocation.gold} accent="amber" />
          <Allocation label="Crypto" value={verdict.allocation.crypto} accent="brand" />
          <Allocation label="RealEst." value={verdict.allocation.realEstate} accent="mint" />
          <Allocation label="Cash" value={verdict.allocation.cash} accent="muted" />
        </div>
      </div>

      <Link
        href="/direction"
        className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-brand-glow hover:text-brand"
      >
        View signal breakdown <ArrowRight className="h-3 w-3" />
      </Link>
    </div>
  );
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
      <p className="text-[10px] uppercase tracking-wider text-ink-mute">{label}</p>
      <p className="num mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}

function Allocation({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: 'brand' | 'cyan' | 'mint' | 'amber' | 'muted';
}) {
  const colors: Record<string, string> = {
    brand: 'bg-brand',
    cyan: 'bg-accent-cyan',
    mint: 'bg-accent-mint',
    amber: 'bg-accent-amber',
    muted: 'bg-white/30',
  };
  return (
    <div className="flex flex-col items-start">
      <div className="flex w-full items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-ink-mute">
          {label}
        </span>
        <span className="num text-xs font-semibold text-ink">{value.toFixed(0)}%</span>
      </div>
      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/[0.04]">
        <div
          className={cn('h-full rounded-full transition-all duration-500', colors[accent])}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
    </div>
  );
}
