# 🚀 How to Deploy Disha for FREE

This guide walks you through deploying **Disha** to production on the free tier of **Vercel** (recommended) or **Netlify** (alternative).

End result: a live `https://your-disha.vercel.app` URL that anyone in the world can visit.

---

## ✅ Prerequisites

Before you start, make sure you have:

- A **GitHub** account → https://github.com/signup
- **Node.js 18.17+** installed locally → https://nodejs.org
- **Git** installed → https://git-scm.com/downloads
- The Disha source code on your machine

That's it. **No credit card. No paid plan. Nothing.**

---

## 🅰️ Path A — Deploy to Vercel (recommended, ~3 minutes)

Vercel is the company behind Next.js. Their free tier is more than enough for Disha.

### Step 1 — Push Disha to GitHub

```bash
cd disha

# Initialise git (skip if already a repo)
git init
git add .
git commit -m "Initial commit: Disha — Markets with Direction"

# Create a new repo on GitHub (via gh CLI)…
gh repo create disha --public --source=. --push

# …or manually:
# 1. Go to https://github.com/new
# 2. Name it "disha", keep it public, don't add a README
# 3. Then run:
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/disha.git
git push -u origin main
```

### Step 2 — Sign in to Vercel

1. Go to **https://vercel.com/signup**
2. Click **"Continue with GitHub"** — this auto-links your repos.
3. Approve Vercel's GitHub permissions.

### Step 3 — Import the project

1. From the Vercel dashboard, click **"Add New… → Project"**.
2. Find **`disha`** in the repository list and click **Import**.
3. Vercel auto-detects it as a Next.js app — no config needed.
4. **(Optional)** Add environment variables (see Step 4).
5. Click **Deploy**.

⏱️ ~60 seconds later, you'll get a live URL like:
```
https://disha-abc123.vercel.app
```

### Step 4 — (Optional) Add API keys

Disha works **without any API keys** — it falls back to clearly-labelled mock data. But for live data, add these in Vercel:

1. Go to your project → **Settings → Environment Variables**.
2. Add any of:

| Key                         | Value                  | Where to get it                                                  |
| --------------------------- | ---------------------- | ---------------------------------------------------------------- |
| `ALPHA_VANTAGE_API_KEY`     | your key               | https://www.alphavantage.co/support/#api-key (free, instant)     |
| `TWELVE_DATA_API_KEY`       | your key               | https://twelvedata.com/pricing (free 800 req/day)                |
| `METALS_API_KEY`            | your key               | https://metals-api.com/ (free 50 req/month)                      |
| `COINGECKO_API_KEY`         | your key (optional)    | https://www.coingecko.com/en/api/pricing (free tier is keyless)  |

3. Save → click **Redeploy** to apply.

### Step 5 — (Optional) Custom domain

1. Buy a domain (Namecheap, Google Domains, etc.)
2. In Vercel → **Settings → Domains** → enter your domain.
3. Vercel shows the DNS records to add at your registrar.
4. ~5 minutes later your domain points to Disha with **automatic HTTPS**.

### ✅ You're live

Every `git push` to `main` from now on triggers an automatic redeploy. You're done.

---

## 🅱️ Path B — Deploy to Netlify (alternative)

Netlify also supports Next.js, with similar mechanics.

### Step 1 — Push to GitHub

(Same as Path A, Step 1.)

### Step 2 — Sign in to Netlify

1. Go to **https://app.netlify.com/signup**
2. Sign up with GitHub.

### Step 3 — Import the project

1. Click **"Add new site → Import an existing project"**.
2. Choose **GitHub**, authorise, pick `disha`.
3. Netlify auto-detects Next.js. Default settings work:
   - **Build command:** `npm run build`
   - **Publish directory:** `.next`
4. Add environment variables under **Site settings → Environment variables** (same keys as Path A, Step 4).
5. Click **Deploy site**.

### Step 4 — Done

You'll get a `https://your-disha.netlify.app` URL.

---

## 🅲 Path C — Vercel CLI (advanced, no GitHub)

If you don't want to use GitHub:

```bash
# Install the Vercel CLI globally
npm i -g vercel

# From inside the disha directory
cd disha
vercel login          # opens browser, login once
vercel                # follow prompts, it deploys

# To deploy a production version:
vercel --prod
```

CLI auto-creates the project on your Vercel account. No GitHub required.

---

## 🩺 Troubleshooting

### "Module not found" on build

```bash
rm -rf node_modules .next
npm install
npm run build
```

### Build succeeds locally but fails on Vercel

- Check Node version: Vercel defaults to 20.x. Ensure your local Node ≥ 18.17.
- Make sure `package-lock.json` is committed.
- Open **Vercel → Deployments → click the failed build → View logs** — the error will be at the bottom.

### API rate-limit errors in production

Disha has built-in fallbacks — every external call is wrapped in try/catch and degrades to mock data with a `Mock` badge. You'll see this if Alpha Vantage's 25/day cap is hit.

To avoid: upgrade to Twelve Data (800 req/day free) by setting `TWELVE_DATA_API_KEY` and switching the source in `lib/api/alphavantage.ts`.

### Crypto sparklines look broken

CoinGecko occasionally rate-limits unkeyed requests. Either:
- Add a CoinGecko API key (`COINGECKO_API_KEY` env var), or
- Wait ~60s — the next ISR revalidation will retry.

### `localStorage` errors on Vercel

The `/portfolio` page is a **client component** (`'use client'`) with a hydration guard — it only reads `localStorage` after mount. If you see hydration errors, do a hard refresh (Cmd/Ctrl + Shift + R).

---

## 📊 Free-tier limits — what you actually get

| Platform | Free tier                                              |
| -------- | ------------------------------------------------------ |
| Vercel   | 100 GB bandwidth/mo · unlimited deploys · auto-HTTPS   |
| Netlify  | 100 GB bandwidth/mo · 300 build minutes · auto-HTTPS   |

For Disha's expected traffic (a personal/portfolio app), you'll never hit these.

---

## 🔁 Updating your deployment

Once deployed:

```bash
# Make changes locally
git add .
git commit -m "feat: new direction signal"
git push origin main
```

Vercel/Netlify auto-rebuild and ship the update in ~60s.

---

## 🆘 Still stuck?

- **Vercel docs:** https://vercel.com/docs
- **Netlify docs:** https://docs.netlify.com
- **Next.js deployment guide:** https://nextjs.org/docs/app/building-your-application/deploying

---

*Built for Disha — Markets with Direction. Founder: Chetan Singh.*
