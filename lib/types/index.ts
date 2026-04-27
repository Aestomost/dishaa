// Disha — shared type definitions

export type Direction = 'bullish' | 'neutral' | 'bearish';

export type AssetClass =
  | 'global_equity'
  | 'india_equity'
  | 'mutual_fund'
  | 'gold'
  | 'crypto'
  | 'real_estate'
  | 'cash';

export interface PricePoint {
  t: number; // unix ms
  v: number;
}

export interface AssetSnapshot {
  symbol: string;
  name: string;
  price: number;
  changePct: number; // % change for the period
  currency: 'USD' | 'INR' | 'EUR' | 'GBP';
  assetClass: AssetClass;
  spark?: PricePoint[];
  lastUpdated: number; // unix ms
  source: string; // for transparency
  isMock?: boolean;
}

export interface IndexSnapshot extends AssetSnapshot {
  region: 'US' | 'IN' | 'EU' | 'ASIA' | 'GLOBAL';
}

export interface CryptoSnapshot extends AssetSnapshot {
  marketCap?: number;
  rank?: number;
  image?: string;
}

export interface MutualFund {
  id: string;
  name: string;
  category: 'Large Cap' | 'Mid Cap' | 'Small Cap' | 'ELSS' | 'Index' | 'Hybrid' | 'Debt';
  amc: string;
  nav: number;
  navDate: string; // ISO
  return1Y: number;
  return3Y: number;
  return5Y: number;
  expenseRatio: number;
  aum: number; // crore INR
  riskGrade: 'Low' | 'Moderate' | 'High' | 'Very High';
  isMock: true; // always true — no real MF API in this build
}

export interface RealEstateMarket {
  city: string;
  state: string;
  pricePerSqft: number; // INR
  yoyChange: number; // %
  rentalYield: number; // % annual
  outlook: Direction;
  isMock: true;
}

export interface Signal {
  id: string;
  label: string;
  detail: string;
  direction: Direction;
  weight: number; // 0..1
  source: string;
}

export interface DirectionVerdict {
  overall: Direction;
  score: number; // -100..+100
  confidence: 'low' | 'medium' | 'high';
  signals: Signal[];
  allocation: AllocationSuggestion;
  generatedAt: number;
}

export interface AllocationSuggestion {
  equity: number; // %
  debt: number;
  gold: number;
  crypto: number;
  cash: number;
  realEstate: number;
  rationale: string;
}

export interface PortfolioHolding {
  id: string;
  symbol: string;
  name: string;
  assetClass: AssetClass;
  units: number;
  avgPrice: number; // in display currency
  currentPrice: number;
  currency: 'INR' | 'USD';
  addedAt: number;
}
