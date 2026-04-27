import * as React from 'react';
import { cn } from '@/lib/utils/cn';
import type { Direction } from '@/lib/types';

export function Badge({
  children,
  className,
  variant = 'default',
}: {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'mock' | 'brand' | 'success' | 'danger' | 'muted';
}) {
  const variants = {
    default: 'bg-white/5 text-ink-dim border-white/10',
    mock: 'bg-accent-amber/10 text-accent-amber border-accent-amber/30',
    brand: 'bg-brand/10 text-brand-glow border-brand/30',
    success: 'bg-signal-bull/10 text-signal-bull border-signal-bull/30',
    danger: 'bg-signal-bear/10 text-signal-bear border-signal-bear/30',
    muted: 'bg-white/[0.03] text-ink-mute border-white/5',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function DirectionBadge({ direction, size = 'md' }: { direction: Direction; size?: 'sm' | 'md' | 'lg' }) {
  const map: Record<Direction, { label: string; cls: string }> = {
    bullish: {
      label: 'Bullish',
      cls: 'bg-signal-bull/10 text-signal-bull border-signal-bull/40',
    },
    neutral: {
      label: 'Neutral',
      cls: 'bg-signal-flat/10 text-signal-flat border-signal-flat/40',
    },
    bearish: {
      label: 'Bearish',
      cls: 'bg-signal-bear/10 text-signal-bear border-signal-bear/40',
    },
  };
  const sizeCls =
    size === 'lg'
      ? 'px-3 py-1 text-xs'
      : size === 'sm'
        ? 'px-1.5 py-0.5 text-[10px]'
        : 'px-2 py-0.5 text-[11px]';
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium uppercase tracking-wider',
        sizeCls,
        map[direction].cls,
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-50" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
      </span>
      {map[direction].label}
    </span>
  );
}
