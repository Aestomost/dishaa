// Disha — Indian residential real estate dataset.
// IMPORTANT: This dataset is a static, illustrative snapshot derived from
// publicly reported market commentary. There is no free real-time real estate
// API for India that we can ship. Numbers are directional and educational.
// The UI surfaces this clearly with a "Static dataset" badge.

import type { RealEstateMarket } from '@/lib/types';

export const REAL_ESTATE: RealEstateMarket[] = [
  {
    city: 'Mumbai',
    state: 'Maharashtra',
    pricePerSqft: 28500,
    yoyChange: 8.2,
    rentalYield: 2.6,
    outlook: 'neutral',
    isMock: true,
  },
  {
    city: 'Bengaluru',
    state: 'Karnataka',
    pricePerSqft: 11200,
    yoyChange: 11.4,
    rentalYield: 3.4,
    outlook: 'bullish',
    isMock: true,
  },
  {
    city: 'Delhi NCR',
    state: 'Delhi',
    pricePerSqft: 13800,
    yoyChange: 9.1,
    rentalYield: 2.8,
    outlook: 'bullish',
    isMock: true,
  },
  {
    city: 'Hyderabad',
    state: 'Telangana',
    pricePerSqft: 9650,
    yoyChange: 6.8,
    rentalYield: 3.6,
    outlook: 'neutral',
    isMock: true,
  },
  {
    city: 'Pune',
    state: 'Maharashtra',
    pricePerSqft: 9800,
    yoyChange: 7.5,
    rentalYield: 3.5,
    outlook: 'bullish',
    isMock: true,
  },
  {
    city: 'Chennai',
    state: 'Tamil Nadu',
    pricePerSqft: 8400,
    yoyChange: 5.4,
    rentalYield: 3.2,
    outlook: 'neutral',
    isMock: true,
  },
  {
    city: 'Kolkata',
    state: 'West Bengal',
    pricePerSqft: 7200,
    yoyChange: 4.1,
    rentalYield: 3.8,
    outlook: 'neutral',
    isMock: true,
  },
  {
    city: 'Ahmedabad',
    state: 'Gujarat',
    pricePerSqft: 6900,
    yoyChange: 6.2,
    rentalYield: 3.9,
    outlook: 'bullish',
    isMock: true,
  },
  {
    city: 'Jaipur',
    state: 'Rajasthan',
    pricePerSqft: 5800,
    yoyChange: 5.0,
    rentalYield: 3.7,
    outlook: 'neutral',
    isMock: true,
  },
  {
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    pricePerSqft: 5200,
    yoyChange: 4.8,
    rentalYield: 3.6,
    outlook: 'neutral',
    isMock: true,
  },
];
