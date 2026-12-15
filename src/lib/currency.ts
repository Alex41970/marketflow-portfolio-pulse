export const CURRENCIES = ["USD", "PAB", "EUR"] as const;
export type Currency = (typeof CURRENCIES)[number];
export const CURRENCY_NAMES: Record<Currency, string> = { USD: "US dollar", PAB: "Panamanian balboa", EUR: "Euro" };

const isCurrency = (c: unknown): c is Currency => CURRENCIES.includes(c as Currency);

// The signed-in client's base currency; set by the client area shell once the profile loads.
let active: Currency = "USD";
export function setActiveCurrency(c: unknown) { if (isCurrency(c)) active = c; }
export const activeCurrency = () => active;

/** Amounts are shown with the ISO code and are never converted between currencies. */
export function fmt(n: number, currency?: string | null) {
  const cur = isCurrency(currency) ? currency : active;
  const body = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${n < 0 ? "-" : ""}${cur} ${body}`;
}
export const compactMoney = (n: number) => (Math.abs(n) >= 1000 ? `${(n / 1000).toFixed(0)}k` : n.toFixed(0));
