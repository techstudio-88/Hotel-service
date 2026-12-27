import { CurrencyCode } from '../types';

const RATES: Record<CurrencyCode, { symbol: string; rate: number; label: string }> = {
  INR: { symbol: '₹', rate: 1, label: 'INR (₹)' },
  USD: { symbol: '$', rate: 0.012, label: 'USD ($)' },
  EUR: { symbol: '€', rate: 0.011, label: 'EUR (€)' },
};

export function formatMoney(amountINR: number, currency: CurrencyCode): string {
  if (amountINR === 0) return 'Complimentary';
  const cfg = RATES[currency];
  const converted = amountINR * cfg.rate;
  if (currency === 'INR') {
    return `${cfg.symbol}${Math.round(converted).toLocaleString('en-IN')}`;
  }
  return `${cfg.symbol}${converted.toFixed(converted < 10 ? 2 : 0)}`;
}

export function formatRawMoney(amountINR: number, currency: CurrencyCode): string {
  const cfg = RATES[currency];
  const converted = amountINR * cfg.rate;
  if (currency === 'INR') {
    return `${cfg.symbol}${Math.round(converted).toLocaleString('en-IN')}`;
  }
  return `${cfg.symbol}${converted.toFixed(2)}`;
}

export const CURRENCY_OPTIONS: { code: CurrencyCode; label: string }[] = [
  { code: 'INR', label: '₹ INR' },
  { code: 'USD', label: '$ USD' },
  { code: 'EUR', label: '€ EUR' },
];
