// Disha — formatting utilities

const inrNF = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

const usdNF = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

const compactINR = new Intl.NumberFormat('en-IN', {
  notation: 'compact',
  maximumFractionDigits: 2,
});

const compactUSD = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 2,
});

export function fmtCurrency(value: number, currency: 'INR' | 'USD' | 'EUR' | 'GBP' = 'INR') {
  if (!Number.isFinite(value)) return '—';
  if (currency === 'INR') return inrNF.format(value);
  if (currency === 'USD') return usdNF.format(value);
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
}

export function fmtCompact(value: number, currency: 'INR' | 'USD' = 'INR') {
  if (!Number.isFinite(value)) return '—';
  return (currency === 'INR' ? compactINR : compactUSD).format(value);
}

export function fmtPct(value: number, digits = 2) {
  if (!Number.isFinite(value)) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(digits)}%`;
}

export function fmtNumber(value: number, digits = 2) {
  if (!Number.isFinite(value)) return '—';
  return value.toLocaleString('en-IN', {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
}

export function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function changeClass(value: number) {
  if (value > 0.01) return 'text-signal-bull';
  if (value < -0.01) return 'text-signal-bear';
  return 'text-signal-flat';
}

export function changeBg(value: number) {
  if (value > 0.01) return 'bg-signal-bull/10 text-signal-bull border-signal-bull/30';
  if (value < -0.01) return 'bg-signal-bear/10 text-signal-bear border-signal-bear/30';
  return 'bg-signal-flat/10 text-signal-flat border-signal-flat/30';
}
