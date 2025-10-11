// Simple FX normalization utilities for demo purposes
// In real usage, pull rates from a reliable source and date them

export type FxRates = Record<string, number>; // amount of base currency per 1 unit

// Base currency here is XAF for demo
export const DEMO_RATES: FxRates = {
  XAF: 1,
  EUR: 655, // approx peg
  USD: 620, // illustrative
};

export function convert(amount: number, from: string, to: string, rates: FxRates = DEMO_RATES): number {
  if (from === to) return amount;
  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate) return amount; // fallback: no conversion
  // Convert from 'from' to base (XAF) then to 'to'
  const inBase = amount * fromRate;
  const converted = inBase / toRate;
  return Math.round((converted + Number.EPSILON) * 100) / 100;
}
