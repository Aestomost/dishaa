import { AlertTriangle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-12 border-t border-line/60 bg-bg-elev/30">
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-8 md:px-6">
        <div className="flex items-start gap-3 rounded-xl border border-accent-amber/20 bg-accent-amber/5 p-4">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent-amber" />
          <div className="text-xs leading-relaxed text-ink-dim">
            <strong className="text-accent-amber">Disclaimer.</strong> Disha is a
            decision-support and research tool for educational purposes only. It is{' '}
            <strong>not</strong> investment advice. Market data may be delayed,
            cached, or simulated where free real-time sources are unavailable —
            this is always disclosed at the source. The "Direction" verdict and
            allocation suggestions are produced by transparent rule-based logic,
            not predictive AI, and must not be relied on as recommendations.
            Investments are subject to market risk; please consult a SEBI
            registered investment adviser before acting.
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 text-[11px] text-ink-mute md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} Disha · Built by Chetan Singh.</p>
          <p>
            Data: CoinGecko · Alpha Vantage · Metals API · Curated educational
            datasets.
          </p>
        </div>
      </div>
    </footer>
  );
}
