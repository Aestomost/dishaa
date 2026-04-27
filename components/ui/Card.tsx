import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export function Card({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'glass rounded-2xl p-5 transition-all duration-200',
        'hover:border-white/10',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  right,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start justify-between gap-3', className)}>
      <div>
        <h3 className="text-sm font-semibold tracking-tight text-ink">{title}</h3>
        {subtitle ? (
          <p className="mt-0.5 text-xs text-ink-dim">{subtitle}</p>
        ) : null}
      </div>
      {right}
    </div>
  );
}

export function StatCard({
  label,
  value,
  delta,
  hint,
  accent = 'brand',
}: {
  label: string;
  value: React.ReactNode;
  delta?: React.ReactNode;
  hint?: React.ReactNode;
  accent?: 'brand' | 'cyan' | 'mint' | 'amber';
}) {
  const accentColor: Record<string, string> = {
    brand: 'from-brand/30 to-brand/0',
    cyan: 'from-accent-cyan/30 to-accent-cyan/0',
    mint: 'from-accent-mint/30 to-accent-mint/0',
    amber: 'from-accent-amber/30 to-accent-amber/0',
  };
  return (
    <Card className="relative overflow-hidden">
      <div
        className={cn(
          'pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-radial blur-2xl',
          'bg-gradient-to-br',
          accentColor[accent],
        )}
        aria-hidden
      />
      <p className="text-xs uppercase tracking-wider text-ink-mute">{label}</p>
      <div className="mt-2 flex items-baseline gap-3">
        <div className="num text-2xl font-semibold tracking-tight">{value}</div>
        {delta ? <div className="num text-xs">{delta}</div> : null}
      </div>
      {hint ? <p className="mt-2 text-xs text-ink-dim">{hint}</p> : null}
    </Card>
  );
}
