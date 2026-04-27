'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Compass,
  TrendingUp,
  Coins,
  Bitcoin,
  PiggyBank,
  Building2,
  Wallet,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const NAV = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/direction', label: 'Direction', icon: Compass, accent: true },
  { href: '/stocks', label: 'Stocks', icon: TrendingUp },
  { href: '/mutual-funds', label: 'Mutual Funds', icon: PiggyBank },
  { href: '/gold', label: 'Gold', icon: Coins },
  { href: '/crypto', label: 'Crypto', icon: Bitcoin },
  { href: '/real-estate', label: 'Real Estate', icon: Building2 },
  { href: '/portfolio', label: 'Portfolio', icon: Wallet },
];

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-line/60 bg-bg-elev/40 backdrop-blur-md">
      <div className="px-5 pt-6 pb-4">
        <Link href="/" className="flex items-center gap-2 group">
          <Logo />
          <div className="flex flex-col leading-none">
            <span className="text-lg font-display font-semibold tracking-tight text-gradient">
              Disha
            </span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-ink-mute">
              Markets with Direction
            </span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-3">
        {NAV.map((item) => {
          const active = path === item.href || (item.href !== '/' && path.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all',
                active
                  ? 'bg-white/[0.06] text-ink shadow-card'
                  : 'text-ink-dim hover:bg-white/[0.03] hover:text-ink',
                item.accent && !active && 'text-brand-glow',
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-r bg-brand" />
              )}
              <Icon className={cn('h-4 w-4', item.accent && 'text-brand-glow')} />
              <span className="font-medium">{item.label}</span>
              {item.accent && (
                <span className="ml-auto text-[9px] uppercase tracking-wider text-brand-glow/80">
                  Engine
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line/50 p-4">
        <p className="text-[11px] leading-relaxed text-ink-mute">
          Built by <span className="text-ink-dim">Chetan Singh</span>. Educational
          tooling — not financial advice.
        </p>
      </div>
    </aside>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative h-9 w-9 rounded-xl bg-gradient-to-br from-brand to-accent-cyan shadow-glow',
        'flex items-center justify-center',
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" strokeWidth="2.5" stroke="currentColor">
        <path d="M5 17 L11 11 L14 14 L19 7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="19" cy="7" r="1.5" fill="currentColor" />
      </svg>
    </div>
  );
}
