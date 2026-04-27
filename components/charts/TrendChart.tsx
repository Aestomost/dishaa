'use client';

import * as React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PricePoint } from '@/lib/types';

export function TrendChart({
  data,
  positive,
  height = 280,
  yLabel,
  formatter,
}: {
  data: PricePoint[];
  positive?: boolean;
  height?: number;
  yLabel?: string;
  formatter?: (v: number) => string;
}) {
  if (!data?.length) {
    return (
      <div style={{ height }} className="flex items-center justify-center text-sm text-ink-mute">
        No data available
      </div>
    );
  }
  const first = data[0].v;
  const last = data[data.length - 1].v;
  const isPositive = positive ?? last >= first;
  const stroke = isPositive ? '#22c55e' : '#ef4444';

  const fmt = formatter ?? ((v: number) => v.toFixed(2));

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.35} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis
            dataKey="t"
            tickFormatter={(t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            stroke="#5b6485"
            tick={{ fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            stroke="#5b6485"
            tick={{ fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={fmt}
            width={60}
            label={
              yLabel
                ? { value: yLabel, angle: -90, position: 'insideLeft', fill: '#5b6485', fontSize: 10 }
                : undefined
            }
            domain={['auto', 'auto']}
          />
          <Tooltip
            contentStyle={{
              background: 'rgba(12,15,31,0.95)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12,
              color: '#e8ecf8',
              fontSize: 12,
            }}
            labelFormatter={(t) =>
              new Date(Number(t)).toLocaleString('en-IN', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })
            }
            formatter={(v: number) => [fmt(v), 'Price']}
          />
          <Area
            type="monotone"
            dataKey="v"
            stroke={stroke}
            strokeWidth={2}
            fill="url(#trendFill)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
