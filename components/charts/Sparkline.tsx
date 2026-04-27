'use client';

import * as React from 'react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import type { PricePoint } from '@/lib/types';

export function Sparkline({
  data,
  positive,
  height = 40,
}: {
  data: PricePoint[];
  positive?: boolean;
  height?: number;
}) {
  if (!data?.length) return <div style={{ height }} className="text-ink-mute" />;
  const first = data[0].v;
  const last = data[data.length - 1].v;
  const isPositive = positive ?? last >= first;
  const stroke = isPositive ? '#22c55e' : '#ef4444';
  const fill = isPositive ? 'url(#sparkPos)' : 'url(#sparkNeg)';

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <defs>
            <linearGradient id="sparkPos" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity={0.32} />
              <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="sparkNeg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.32} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={stroke}
            strokeWidth={1.5}
            fill={fill}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
