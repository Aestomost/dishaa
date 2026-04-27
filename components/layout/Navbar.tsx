'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Compass } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Logo } from './Sidebar';

const NAV = [
  { href: '/', label: 'Dashboard' },
  { href: '/direction', label: 'Direction' },
  { href: '/stocks', label: 'Stocks' },
  { href: '/mutual-funds', label: 'Mutual Funds' },
  { href: '/gold', label: 'Gold' },
  { href: '/crypto', label: 'Crypto' },
  { href: '/real-estate', label: 'Real Estate' },
  { href: '/portfolio', label: 'Portfolio' },
];

export function Navbar() {
  const path = usePathname();
  const [open, setOpen] = React.useState(false);
  const [now, setNow] = React.useState<string>('');

  React.useEffect(() => {
    const tick = () =>
      setNow(
        new Date().toLocaleString('en-IN', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
      );
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/70 backdrop-blur-xl">
        <div className="flex h-14 items-center gap-3 px-4 md:px-6">
          {/* Mobile logo */}
          <Link href="/" className="flex items-center gap-2 lg:hidden">
            <Logo className="h-8 w-8" />
            <span className="text-base font-display font-semibold text-gradient">
              Disha
            </span>
          </Link>

          {/* Desktop quick action */}
          <Link
            href="/direction"
            className="hidden lg:inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[11px] uppercase tracking-wider text-brand-glow transition hover:bg-brand/20"
          >
            <Compass className="h-3 w-3" /> Run the Disha Engine
          </Link>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-[11px] text-ink-mute">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal-bull opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-signal-bull" />
              </span>
              Live · {now}
            </div>
            <button
              className="lg:hidden rounded-lg p-2 text-ink-dim hover:bg-white/5"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {open && (
          <div className="lg:hidden border-t border-line/60 bg-bg-elev/95 backdrop-blur-xl">
            <nav className="grid grid-cols-2 gap-1 p-3">
              {NAV.map((item) => {
                const active = path === item.href || (item.href !== '/' && path.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'rounded-lg px-3 py-2 text-sm',
                      active ? 'bg-white/10 text-ink' : 'text-ink-dim hover:bg-white/5',
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
