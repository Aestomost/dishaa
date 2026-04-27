# ⚠️ Known Limitations

Disha is built around **transparency** — including transparency about what it *cannot* do well. Below is the honest list.

---

## 1. Indian indices use a deterministic mock model

**Why:** No reliable, free, real-time API exists for NSE / BSE intraday data that we can ship without legal/licensing concerns. Yahoo Finance scraping breaks frequently and violates their ToS.

**What Disha does instead:**
- Synthesises Nifty 50, Sensex, Nifty Bank, Nifty IT levels from a fixed base (anchored to recent market levels) plus a **deterministic per-hour drift** so values feel alive across reloads but are clearly not real-time.
- The `Mock` badge is rendered on every Indian index card.

**Roadmap:**
- Integrate a delayed (15-min) feed via a paid provider once the project monetises.
- AMFI publishes daily NSE indices in CSV — a nightly cron could populate a real EOD dataset.

---

## 2. Mutual fund data is illustrative

**Why:** AMFI provides a free, official, machine-readable NAV feed (`https://www.amfiindia.com/spages/NAVAll.txt`) but it's a giant flat file (40,000+ schemes, ~2 MB) refreshed once daily after 11 PM IST. Parsing and serving this at the right granularity needs a backend cron + DB — out of scope for v1.

**What Disha ships:**
- 12 representative funds across 7 categories (Large Cap, Mid Cap, Small Cap, ELSS, Index, Hybrid, Debt) with **illustrative NAVs and 1Y/3Y returns** as of `2025-08-01`.
- Every fund card carries `isMock: true` and a clear `Simulated` badge.

**Roadmap:**
- Nightly cron (Vercel Cron or a tiny Supabase function) parses AMFI's NAVAll.txt, writes to a Postgres table, exposes via `/api/funds`.

---

## 3. Real estate is a curated static dataset

**Why:** No public API for Indian residential prices exists. Magicbricks, 99acres, and Housing.com publish reports but don't offer an API. Government data (NHB Residex) is quarterly and aggregated.

**What Disha ships:**
- 10 major Indian metros (Mumbai, Bengaluru, Delhi NCR, Hyderabad, Pune, Chennai, Kolkata, Ahmedabad, Jaipur, Lucknow) with `pricePerSqft`, `yoyChange`, `rentalYield`, and a qualitative `outlook`.
- Numbers are anchored to **public reports from Q4 2024 / Q1 2025** but should be treated as **directional, not authoritative**.
- Page carries a clear "static dataset" disclaimer.

**Roadmap:**
- Subscribe to NHB Residex quarterly updates → auto-ingest.
- Potential partnership with a proptech data provider.

---

## 4. Alpha Vantage free tier is *very* limited

The free Alpha Vantage tier permits **25 requests/day**, *not* per minute. After that, the API returns a "Note: thank you for using Alpha Vantage..." rate-limit message instead of data.

**What Disha does:**
- Wraps every Alpha Vantage call in `try/catch` and falls back to mock data with a `Mock` badge.
- Caches successful responses with a 5-minute TTL (`lib/utils/cache.ts`) to stretch the daily budget.

**Mitigation for production:**
- Sign up for a free **Twelve Data** key (800 req/day) and set `TWELVE_DATA_API_KEY`. The codebase has a clear extension point in `lib/api/alphavantage.ts`.
- Or use Polygon.io's free tier (5 calls/min, no daily cap on aggregates).

---

## 5. Gold price uses a proxy when no Metals API key

**Why:** Metals API's free tier is 50 req/month — usable, but easy to exhaust.

**Fallback chain (in `lib/api/metals.ts`):**
1. **Metals API** if `METALS_API_KEY` is set.
2. **CoinGecko PAX Gold (PAXG)** as a proxy — PAXG is a token backed 1:1 by physical gold and tracks spot closely.
3. **Hardcoded fallback** of $2,410/oz with a synthesised 30-day series.

The PAXG proxy is accurate to within ~0.5% of spot in normal conditions and is **completely free**.

---

## 6. Crypto is the most "real" data source

**No major caveats.** CoinGecko's free tier is generous (10–30 calls/min keyless), and the Disha frontend uses the `/coins/markets` endpoint with `sparkline_in_7d=true` to get rich data in a single call. ISR caches it for 60 seconds.

This is the asset class Disha is most confident about.

---

## 7. The Disha Engine is a heuristic, not a forecast

Read this carefully:

> The Disha Engine is a **rule-based scoring system** that aggregates current-state signals across asset classes. It does **not** forecast future prices, simulate scenarios, or learn from historical data.

Specifically:
- Weights are **hand-tuned**, not learned.
- Thresholds (`BULL_THRESHOLD = +25`, `BEAR_THRESHOLD = −25`) are **chosen, not derived**.
- The "agreement meta-signal" rewards consistency across assets — useful but unproven on long-term backtests.
- The allocation suggestion is **a starting point for thinking**, not a portfolio mandate.

**Roadmap:**
- Backtesting harness with 10+ years of historical data per asset class.
- A/B comparison between current weights and learned weights from a regression on 60/40 vs Disha-suggested allocations.

---

## 8. Portfolio is client-side only

**By design** — no auth, no backend, no PII collected.

**Implications:**
- Holdings live in `localStorage` (key: `disha-portfolio-v1`). Clearing browser data wipes them.
- Holdings don't sync across devices.
- Live prices for arbitrary tickers are **not** auto-fetched (the user enters a price manually). The `updatePrice` action exists in the store but isn't wired to a quote API in v1.

**Roadmap:**
- Optional Supabase auth + cloud sync.
- Auto-quote refresh for crypto (CoinGecko) and stocks (whichever provider key is set).

---

## 9. No backtesting or historical comparison

The dashboard is **point-in-time**. There's no "Disha verdict over the last 6 months" chart yet — you can't see how the engine would have called the last correction.

This is the single highest-priority post-v1 feature.

---

## 10. Mobile experience is good but not a PWA

Layout is fully responsive (mobile drawer in `Navbar.tsx`), but Disha doesn't yet have:
- Service worker for offline access
- App icons / install prompt
- Native-feeling chart interactions (pinch-zoom etc.)

Planned for v1.1.

---

## 11. No internationalisation

UI is English-only. Currency switching is partial (USD/INR). Hindi UI is on the roadmap given the founder's audience.

---

## 12. Accessibility is a 7/10

Solid baseline — semantic HTML, keyboard-navigable, focus rings, alt text — but **not yet WCAG AA audited**. Color contrast on some accent gradients is borderline.

---

## ⚖️ Legal posture

Disha is **educational software**. It is **not** financial advice. Data may be:
- **Delayed** (ISR cache 60–300s)
- **Simulated** (mock data, clearly labelled)
- **Inaccurate** (free APIs occasionally return bad ticks)

The user is solely responsible for their investment decisions.

---

## How to verify what's mock vs real, at a glance

Look for one of these UI affordances:

| Indicator                              | Meaning                                            |
| -------------------------------------- | -------------------------------------------------- |
| `Mock` badge (amber)                   | This data point is simulated                        |
| `Simulated dataset` page banner        | The whole page uses a curated static dataset        |
| No badge                               | Live (within ISR cache window)                      |
| Confidence: `low` on /direction        | Engine knows its inputs are mostly mock             |

Transparency is a feature, not an apology.

---

*Last updated: 2026-04-27. Found a limitation we missed? File an issue.*
