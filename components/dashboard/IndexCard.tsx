import * as React from 'react';
import { Sparkline } from '@/components/charts/Sparkline';
import { Badge } from '@/components/ui/Badge';
import { changeClass, fmtCurrency, fmtPct, fmtNumber } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import type { AssetSnapshot } from '@/lib/types';

export function IndexCard({ asset }: { asset: AssetSnapshot }) {
  const positive = asset.changePct >= 0;
  return (
    <div className="glass group relative overflow-hidden rounded-2xl p-4 transition-all duration-200 hover:border-white/10">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[13px] font-medium tracking-tight text-ink">
            {asset.name}
          </h3>
          <p className="mt-0.5 text-[10px] uppercase tracking-wider text-ink-mute">
            {asset.symbol}
          </p>
        </div>
        {asset.isMock && <Badge variant="mock">Simulated</Badge>}
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div>
          <div className="num text-xl font-semibold tracking-tight">
            {asset.currency === 'USD' || asset.currency === 'INR'
              ? fmtCurrency(asset.price, asset.currency)
              : fmtNumber(asset.price)}
          </div>
          <div className={cn('num mt-0.5 text-xs font-medium', changeClass(asset.changePct))}>
            {fmtPct(asset.changePct)}
          </div>
        </div>
        <div className="w-24">
          <Sparkline data={asset.spark ?? []} positive={positive} height={36} />
        </div>
      </div>
    </div>
  );
}
