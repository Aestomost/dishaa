// Disha Engine — rule-based market direction & allocation.
//
// Design principles:
//   1. Transparent: every signal contributes a numeric weight that the user
//      can see. No black box, no fake AI.
//   2. Composable: signals are pure functions of an input snapshot.
//   3. Conservative: confidence is downgraded when inputs disagree.
//
// The output is a verdict (bullish / neutral / bearish) plus an allocation
// suggestion, and the full list of contributing signals so the UI can show
// the reasoning to the user.

import type {
  AllocationSuggestion,
  Direction,
  DirectionVerdict,
  IndexSnapshot,
  CryptoSnapshot,
  Signal,
} from '@/lib/types';
import type { GoldQuote } from '@/lib/api/metals';

interface EngineInputs {
  usIndices: IndexSnapshot[];
  inIndices: IndexSnapshot[];
  topCoins: CryptoSnapshot[];
  gold: GoldQuote;
  cryptoMcapChangePct?: number | null;
}

const BULL_THRESHOLD = 25;
const BEAR_THRESHOLD = -25;

export function runDishaEngine(inputs: EngineInputs): DirectionVerdict {
  const signals: Signal[] = [];

  // ── 1. Global equity breadth ──────────────────────────────────────
  if (inputs.usIndices.length) {
    const avg =
      inputs.usIndices.reduce((s, i) => s + i.changePct, 0) / inputs.usIndices.length;
    signals.push({
      id: 'us-breadth',
      label: 'US equity breadth',
      detail: `Average daily move across major US indices: ${avg.toFixed(2)}%`,
      direction: dirFromPct(avg, 0.3, -0.3),
      weight: clampWeight(Math.abs(avg) / 1.5),
      source: 'Alpha Vantage / fallback',
    });
  }

  // ── 2. India equity breadth ──────────────────────────────────────
  if (inputs.inIndices.length) {
    const avg =
      inputs.inIndices.reduce((s, i) => s + i.changePct, 0) / inputs.inIndices.length;
    signals.push({
      id: 'in-breadth',
      label: 'India equity breadth',
      detail: `Average daily move across NIFTY/Sensex baskets: ${avg.toFixed(2)}%`,
      direction: dirFromPct(avg, 0.3, -0.3),
      weight: clampWeight(Math.abs(avg) / 1.5),
      source: 'Disha simulated dataset',
    });
  }

  // ── 3. Crypto momentum (BTC + market cap) ────────────────────────
  const btc = inputs.topCoins.find((c) => c.symbol === 'BTC');
  if (btc) {
    signals.push({
      id: 'btc-momentum',
      label: 'Bitcoin 24h momentum',
      detail: `BTC ${btc.changePct >= 0 ? 'up' : 'down'} ${btc.changePct.toFixed(2)}% in last 24h`,
      direction: dirFromPct(btc.changePct, 1.0, -1.0),
      weight: clampWeight(Math.abs(btc.changePct) / 5),
      source: btc.source,
    });
  }
  if (typeof inputs.cryptoMcapChangePct === 'number') {
    signals.push({
      id: 'crypto-mcap',
      label: 'Crypto market cap change',
      detail: `Total crypto market cap moved ${inputs.cryptoMcapChangePct.toFixed(2)}% in 24h`,
      direction: dirFromPct(inputs.cryptoMcapChangePct, 1.0, -1.0),
      weight: clampWeight(Math.abs(inputs.cryptoMcapChangePct) / 5),
      source: 'CoinGecko global',
    });
  }

  // ── 4. Gold trend (risk-off proxy) ───────────────────────────────
  // Strong gold rally tends to coincide with risk-off — invert sign for
  // overall risk direction, but keep gold itself as a positive allocation
  // hint when bullish.
  signals.push({
    id: 'gold-trend',
    label: 'Gold trend (risk-off proxy)',
    detail: `Gold trailing trend: ${inputs.gold.changePct.toFixed(2)}%. Strong gold often signals risk-off positioning.`,
    direction: dirFromPct(-inputs.gold.changePct, 0.5, -0.5),
    weight: clampWeight(Math.abs(inputs.gold.changePct) / 4),
    source: inputs.gold.source,
  });

  // ── 5. Cross-asset agreement (meta signal) ───────────────────────
  // When equity, crypto and gold-as-risk-off agree, confidence boost.
  const directions = signals.map((s) => signCode(s.direction));
  const agreeScore = directions.reduce((a: number, b: number) => a + b, 0);
  signals.push({
    id: 'agreement',
    label: 'Cross-asset agreement',
    detail:
      agreeScore > 1
        ? 'Multiple asset classes leaning the same way — signal corroborated.'
        : agreeScore < -1
          ? 'Multiple asset classes leaning bearish — signal corroborated.'
          : 'Asset classes are mixed — treat the verdict with caution.',
    direction: agreeScore > 1 ? 'bullish' : agreeScore < -1 ? 'bearish' : 'neutral',
    weight: 0.2,
    source: 'Disha Engine',
  });

  // ── Score & verdict ──────────────────────────────────────────────
  const score = scoreSignals(signals);
  const overall: Direction =
    score >= BULL_THRESHOLD ? 'bullish' : score <= BEAR_THRESHOLD ? 'bearish' : 'neutral';
  const confidence = computeConfidence(signals, score);
  const allocation = suggestAllocation(overall, score);

  return {
    overall,
    score,
    confidence,
    signals,
    allocation,
    generatedAt: Date.now(),
  };
}

// ---------- helpers ----------

function dirFromPct(value: number, bullAt: number, bearAt: number): Direction {
  if (value >= bullAt) return 'bullish';
  if (value <= bearAt) return 'bearish';
  return 'neutral';
}

function signCode(d: Direction) {
  return d === 'bullish' ? 1 : d === 'bearish' ? -1 : 0;
}

function clampWeight(w: number) {
  return Math.max(0.1, Math.min(1, w));
}

function scoreSignals(signals: Signal[]): number {
  // Weighted sum: each signal contributes (sign * weight * 100) / Σweights.
  const totalW = signals.reduce((a, s) => a + s.weight, 0) || 1;
  const raw = signals.reduce((acc, s) => acc + signCode(s.direction) * s.weight, 0);
  return Math.round((raw / totalW) * 100);
}

function computeConfidence(signals: Signal[], score: number): 'low' | 'medium' | 'high' {
  const hasMock = signals.some((s) => /simulated/i.test(s.source));
  const magnitude = Math.abs(score);
  if (hasMock && magnitude < 40) return 'low';
  if (magnitude >= 55) return 'high';
  if (magnitude >= 30) return 'medium';
  return 'low';
}

function suggestAllocation(direction: Direction, score: number): AllocationSuggestion {
  // Baseline diversified allocation (in %), then tilt by direction.
  // These tilts are illustrative defaults — they are NOT advice.
  let equity = 50;
  let debt = 20;
  let gold = 10;
  let crypto = 5;
  let realEstate = 10;
  let cash = 5;

  const tilt = Math.min(20, Math.abs(score) / 5);
  if (direction === 'bullish') {
    equity += tilt;
    crypto += tilt / 4;
    debt -= tilt / 2;
    cash -= tilt / 4;
    gold -= tilt / 4;
  } else if (direction === 'bearish') {
    equity -= tilt;
    crypto -= tilt / 3;
    debt += tilt / 2;
    cash += tilt / 3;
    gold += tilt / 3;
  }

  const total = equity + debt + gold + crypto + realEstate + cash;
  const norm = (x: number) => Math.max(0, +(x * (100 / total)).toFixed(1));

  const rationale =
    direction === 'bullish'
      ? 'Equity overweight with a measured crypto tilt; trim cash and gold but keep them as ballast.'
      : direction === 'bearish'
        ? 'Defensive posture: lift debt, gold and cash; trim equity & crypto exposure.'
        : 'Balanced posture: maintain diversified exposure, no strong tactical tilt warranted.';

  return {
    equity: norm(equity),
    debt: norm(debt),
    gold: norm(gold),
    crypto: norm(crypto),
    realEstate: norm(realEstate),
    cash: norm(cash),
    rationale,
  };
}
