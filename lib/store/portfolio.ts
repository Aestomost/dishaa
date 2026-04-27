// Disha — client-side portfolio store. Persists to localStorage.
// Note: SSR-safe — we only touch localStorage inside guarded callbacks.

'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { PortfolioHolding } from '@/lib/types';

interface PortfolioState {
  holdings: PortfolioHolding[];
  add: (h: Omit<PortfolioHolding, 'id' | 'addedAt'>) => void;
  remove: (id: string) => void;
  updatePrice: (id: string, price: number) => void;
  clear: () => void;
}

export const usePortfolio = create<PortfolioState>()(
  persist(
    (set) => ({
      holdings: [],
      add: (h) =>
        set((s) => ({
          holdings: [
            ...s.holdings,
            { ...h, id: crypto.randomUUID(), addedAt: Date.now() },
          ],
        })),
      remove: (id) =>
        set((s) => ({ holdings: s.holdings.filter((x) => x.id !== id) })),
      updatePrice: (id, price) =>
        set((s) => ({
          holdings: s.holdings.map((x) =>
            x.id === id ? { ...x, currentPrice: price } : x,
          ),
        })),
      clear: () => set({ holdings: [] }),
    }),
    {
      name: 'disha-portfolio-v1',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
