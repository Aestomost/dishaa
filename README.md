# 🧭 Disha — Markets with Direction

> A decision-support platform for investors. Not just "what's happening" — **what should you do?**

**Founder:** Chetan Singh
**Tagline:** Markets with Direction
**Status:** Production-ready prototype, deployable to Vercel for free

---

## ✨ What is Disha?

Disha (दिशा — Hindi for *direction*) is a **financial intelligence platform** that combines signals across global markets, Indian markets, mutual funds, gold, crypto, and real estate — and distills them into a single, transparent **direction verdict** with a suggested allocation.

It is built around one question:

> **"Where should I put my money right now?"**

Most dashboards show you data. Disha gives you **direction**.

---

## 🧠 The Disha Engine

The heart of the product is a **rule-based, fully transparent direction engine** (`lib/engine/direction.ts`).

It ingests live signals from:

- **US equities** (SPY, QQQ, DIA breadth)
- **Indian equities** (Nifty 50, Sensex, Nifty Bank, Nifty IT breadth)
- **Bitcoin momentum** (24h % change)
- **Crypto market cap delta** (24h global)
- **Gold trend** (used as a risk-off proxy — inverted)

Each signal carries a weight (0.1–1.0) and produces a contribution to a master score in the range **−100 to +100**.

| Score range | Verdict   |
| ----------- | --------- |
| ≥ +25       | Bullish   |
| −25 to +25  | Neutral   |
| ≤ −25       | Bearish   |

The engine then **suggests an allocation** across Equity / Debt / Gold / Crypto / Real Estate / Cash, tilted by the verdict.

> ⚠️ **No black boxes. No fake AI.** Every signal, weight, and threshold is visible in the code and surfaced in the `/direction` page UI.

---

## 🚀 Features

### 1. Unified Dashboard (`/`)
Live snapshot of global indices, Indian indices, top crypto, and gold — all in one glance, with the Disha verdict pinned to the top.

### 2. Market Direction (`/direction`)
The full Disha Engine UI: verdict, confidence, score gauge, every individual signal with its weight and contribution, and the suggested allocation breakdown.

### 3. Stocks (`/stocks`)
Indian + US indices with sparklines and key changes.

### 4. Mutual Funds (`/mutual-funds`) — *India-first*
Categorised view: Large Cap, Mid Cap, Small Cap, ELSS, Index Funds, Hybrid, Debt. NAV + 1Y/3Y returns.

### 5. Gold (`/gold`)
INR/10g + USD/oz pricing, 30-day trend chart, "why gold matters" macro context.

### 6. Crypto (`/crypto`)
Top 20 coins from CoinGecko with 7-day sparklines, market cap, and 24h change.

### 7. Real Estate (`/real-estate`) — *Differentiator*
City-level price/sqft, YoY change, rental yield, and outlook for 10 major Indian metros.

### 8. Portfolio Tracker (`/portfolio`)
Add holdings manually, persisted in `localStorage`. Multi-currency support (USD normalises to INR for unified totals).

---

## 🏗️ Architecture

```
disha/
├── app/                    # Next.js 14 App Router pages
│   ├── page.tsx            # Dashboard
│   ├── direction/          # Disha Engine UI
│   ├── stocks/
│   ├── crypto/
│   ├── gold/
│   ├── mutual-funds/
│   ├── real-estate/
│   ├── portfolio/          # Client-side, Zustand-backed
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── charts/             # Sparkline, TrendChart (Recharts)
│   ├── dashboard/          # IndexCard, MarketSentiment hero
│   ├── layout/             # Sidebar, Navbar, Footer, headers
│   └── ui/                 # Card, Badge, Button (design system)
│
├── lib/
│   ├── api/                # CoinGecko, Alpha Vantage, Metals API clients
│   ├── data/               # Curated datasets (mutual funds, real estate)
│   ├── engine/direction.ts # 🧠 The Disha Engine
│   ├── store/              # Zustand stores (portfolio)
│   ├── types/              # Shared TypeScript types
│   └── utils/              # cn, format, cache
│
├── tailwind.config.ts      # Custom design tokens
├── next.config.js
└── package.json
```

### Data flow

```
       free public APIs                    fallback mocks (clearly labeled)
              │                                       │
              ▼                                       ▼
    ┌───────────────────────────────────────────────────────┐
    │                 lib/api/*  +  lib/data/*              │
    └───────────────────────────────────────────────────────┘
                              │
                              ▼
                  Server Components (ISR, revalidate=60-300s)
                              │
                              ▼
        ┌─────────────────┐       ┌──────────────────────┐
        │  Page UI cards  │  ◄──  │  lib/engine/direction │
        └─────────────────┘       └──────────────────────┘
```

---

## 🎨 Design system

- **Dark mode** by default
- **Glassmorphism** + subtle grid backdrop
- **Neon accents** (brand purple `#7c5cff`, cyan, mint, amber, rose)
- Tabular nums (`.num`) on every price for clean alignment
- Smooth fade-up entrances and pulse-soft signals
- Built with `Inter` (UI) + `Space Grotesk` (display)

---

## ⚙️ Tech stack

| Layer       | Choice                                |
| ----------- | ------------------------------------- |
| Framework   | Next.js 14 (App Router)               |
| Language    | TypeScript (strict)                   |
| Styling     | Tailwind CSS + custom tokens          |
| Charts      | Recharts                              |
| State       | Zustand (with `persist` middleware)   |
| Icons       | lucide-react                          |
| Deployment  | Vercel (free tier)                    |

---

## 🏁 Getting started

### Prerequisites
- Node.js 18.17+ (or 20+)
- npm or pnpm

### Install & run

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Configure API keys
cp .env.example .env.local
# Edit .env.local — all keys are OPTIONAL. Without them, the app falls back to clearly-labelled mock data.

# 3. Run dev server
npm run dev

# 4. Open
# → http://localhost:3000
```

### Production build

```bash
npm run build
npm start
```

---

## 🔑 API keys (all optional)

| Provider       | Used for                  | Free tier         | Sign up                                         |
| -------------- | ------------------------- | ----------------- | ----------------------------------------------- |
| Alpha Vantage  | US equities (SPY/QQQ/DIA) | 25 req/day        | https://www.alphavantage.co/support/#api-key    |
| Twelve Data    | Optional alt. for stocks  | 800 req/day       | https://twelvedata.com/pricing                  |
| Metals API     | Gold spot price           | 50 req/month      | https://metals-api.com/                         |
| CoinGecko      | Crypto (works keyless)    | Generous keyless  | https://www.coingecko.com/en/api/pricing        |

> 💡 **Without keys, Disha still works end-to-end.** Mock data is used and clearly badged with a `Mock` pill in the UI.

---

## 🚢 Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full step-by-step guide (Vercel + Netlify + GitHub).

TL;DR for Vercel:

```bash
npm i -g vercel
vercel
```

That's it. Disha will be live on a free `*.vercel.app` URL within a minute.

---

## ⚠️ Known limitations

See **[KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md)** for the full list. Highlights:

- **Indian indices use a deterministic mock model** — no free real-time intraday API exists for NSE/BSE that we can rely on
- **Mutual fund NAVs are illustrative** (real AMFI feed integration is roadmap)
- **Real estate is a curated static dataset** for 10 metros
- **Alpha Vantage free tier = 25 req/day** — hit the limit and US data falls back to mocks for the rest of the day

All mock data is **clearly labelled** in the UI with a `Mock` badge.

---

## 📜 Legal

Disha is **educational software**. It is **not** financial advice, not a recommendation to buy or sell any security, and carries **no warranty** of any kind.

- Data may be **delayed** or **simulated**
- Past performance does not predict future returns
- The Disha Engine is a **rule-based heuristic**, not a forecast
- Always consult a SEBI-registered investment advisor before allocating capital

By using Disha you accept these terms and assume full responsibility for your investment decisions.

---

## 🛣️ Roadmap

- [ ] Real AMFI mutual fund NAV feed (daily refresh)
- [ ] NSE/BSE delayed-data integration
- [ ] User authentication + cloud-synced portfolios
- [ ] Email alerts when verdict flips
- [ ] Backtesting harness for the Disha Engine
- [ ] Multi-language support (Hindi first)
- [ ] Mobile PWA polish

---

## 🤝 Contributing

This is currently a closed prototype. Open-sourcing under MIT is planned post-launch.

---

## 👤 Author

**Chetan Singh** — [GitHub](https://github.com/) · founder & builder

Built with the conviction that retail investors deserve **clarity**, not just data.

---

*Disha — Markets with Direction*
