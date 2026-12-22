import type { ReactNode } from "react";
import { fmt } from "@/lib/currency";

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-6">
      <div className="min-w-0">
        <h1 className="headline text-[2.25rem] md:text-[2.5rem]">{title}</h1>
        {sub && <p className="mt-2 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {right && <div className="no-print flex flex-wrap gap-2">{right}</div>}
    </div>
  );
}

export function Card({ title, right, children, className = "" }: { title?: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded border bg-card ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5">
          <h2 className="eyebrow text-muted-foreground" style={{ fontFamily: "var(--font-sans)" }}>{title}</h2>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

/** A labelled figure. `lead` renders it on navy for the page's main number. */
export function Stat({ label, value, hint, lead }: { label: string; value: string; hint?: string; lead?: boolean }) {
  return (
    <div className={`rounded border p-5 ${lead ? "border-navy bg-navy text-navy-foreground" : "bg-card"}`}>
      <div className={`eyebrow ${lead ? "text-gold" : "text-muted-foreground"}`}>{label}</div>
      <div className="figure-serif mt-3 break-words text-[1.7rem] font-normal">{value}</div>
      {hint && <div className={`mt-1.5 text-xs ${lead ? "text-navy-muted" : "text-muted-foreground"}`}>{hint}</div>}
    </div>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "bad" | "wait" | "gold" }) {
  const c = { neutral: "border-border text-muted-foreground", good: "border-gain/30 bg-gain-soft text-gain", bad: "border-loss/30 bg-loss-soft text-loss", wait: "border-gold/50 bg-warning/40 text-warning-foreground", gold: "border-gold text-gold" }[tone];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-sm border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider ${c}`}>{children}</span>;
}

export const Empty = ({ children }: { children: ReactNode }) => <div className="px-5 py-12 text-center text-sm text-muted-foreground">{children}</div>;

export const TX_LABELS: Record<string, string> = {
  deposit: "Opening balance",
  topup: "Incoming transfer",
  withdrawal: "Outgoing transfer",
  admin_balance: "Balance adjustment",
  admin_bonus: "Promotional credit",
  card_load: "Transfer to card",
  card_unload: "Transfer from card",
  deposit_open: "Term deposit opened",
  deposit_redeem: "Term deposit redeemed",
  buy: "Legacy entry",
  sell: "Legacy entry",
};

export const TIER_LABEL: Record<string, string> = { silver: "Silver", gold: "Gold", platinum: "Platinum", private: "Private" };

export const accountNo = (id?: string) => "IPB-" + (id ?? "").replace(/-/g, "").slice(0, 8).toUpperCase();
export const maskIban = (iban?: string | null) => (iban ? iban.replace(/^(PA\d\d)-\d{4}-\d{4}-(\d{4})$/, "$1-••••-••••-$2") : "—");
export const dateLong = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
/** A client's real name; falls back to their email, never the internal username. */
export const fullName = (p?: { first_name?: string | null; last_name?: string | null } | null) =>
  [p?.first_name, p?.last_name].map((v) => v?.trim()).filter(Boolean).join(" ");
export const displayName = (p?: { first_name?: string | null; last_name?: string | null; email?: string | null } | null) =>
  fullName(p) || p?.email || "";

export type TxRow = { id: string; created_at: string; kind: string; note: string | null; amount: number | string };

export function TxTable({ rows, currency }: { rows: TxRow[]; currency?: string | null }) {
  if (rows.length === 0) return <Empty>No movements to show.</Empty>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
          <tr><th className="px-5 py-3 font-medium">Date</th><th className="py-3 pr-4 font-medium">Description</th><th className="py-3 pr-4 font-medium">Reference</th><th className="px-5 py-3 text-right font-medium">Amount</th></tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id} className="border-t">
              <td className="num whitespace-nowrap px-5 py-3 text-muted-foreground">{dateLong(t.created_at)}</td>
              <td className="py-3 pr-4">{TX_LABELS[t.kind] ?? t.kind}</td>
              <td className="max-w-xs truncate py-3 pr-4 text-muted-foreground">{t.note ?? "—"}</td>
              <td className={`num whitespace-nowrap px-5 py-3 text-right font-medium ${Number(t.amount) >= 0 ? "text-gain" : ""}`}>{Number(t.amount) >= 0 ? "+" : ""}{fmt(Number(t.amount), currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
