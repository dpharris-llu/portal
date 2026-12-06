// Multi-currency. Every amount is stored with its currency; reports convert
// to the site's base (functional) currency at a dated rate, as IFRS (IAS 21)
// requires. Rates below are synthetic.

export type CurrencyCode = "PHP" | "USD" | "KES" | "XOF" | "EUR";

export interface Money {
  amount: number;
  currency: CurrencyCode;
}

/** Units of each currency per 1 USD (synthetic, dated 2026-12-01). */
export const USD_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  PHP: 57.8,
  KES: 129.4,
  XOF: 603.5,
  EUR: 0.92,
};

export const RATE_DATE = "2026-12-01";

export const CURRENCY_DECIMALS: Record<CurrencyCode, number> = {
  USD: 2, PHP: 2, KES: 2, XOF: 0, EUR: 2,
};

export function convert(m: Money, to: CurrencyCode): Money {
  if (m.currency === to) return m;
  const usd = m.amount / USD_RATES[m.currency];
  const raw = usd * USD_RATES[to];
  const d = CURRENCY_DECIMALS[to];
  return { amount: Math.round(raw * 10 ** d) / 10 ** d, currency: to };
}

export function rate(from: CurrencyCode, to: CurrencyCode): number {
  return USD_RATES[to] / USD_RATES[from];
}

export function formatMoney(m: Money, locale: string): string {
  const d = CURRENCY_DECIMALS[m.currency];
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: m.currency,
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }).format(m.amount);
}
