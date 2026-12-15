import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { useAccount, useTransactions } from "@/hooks/use-account";
import { useBrand, fullName } from "@/lib/useBrand";
import { Card, Empty, PageTitle, TX_LABELS, TxTable, displayName } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fmt } from "@/lib/currency";
import { pageMeta } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/statements")({
  head: () => pageMeta("Statements", "Monthly statements with print view and CSV export."),
  component: Statements,
});

const FILTERS = { all: "All accounts", current: "Current account", cards: "Virtual cards", deposits: "Term deposits" } as const;
type Filter = keyof typeof FILTERS;
const inFilter = (kind: string, f: Filter) => f === "all" || (f === "cards" ? kind.startsWith("card_") : f === "deposits" ? kind.startsWith("deposit_") : !kind.startsWith("card_") && !kind.startsWith("deposit_"));
const monthLabel = (key: string) => new Date(key + "-01T00:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });

function Statements() {
  const brand = useBrand();
  const { data: acct } = useAccount();
  const { data: tx = [] } = useTransactions();
  const [filter, setFilter] = useState<Filter>("all");
  const [month, setMonth] = useState<string | null>(null);
  const p = acct?.profile;

  const months = useMemo(() => {
    const map = new Map<string, { key: string; n: number; inflow: number; outflow: number }>();
    for (const t of tx) {
      if (!inFilter(t.kind, filter)) continue;
      const key = t.created_at.slice(0, 7), a = Number(t.amount);
      const m = map.get(key) ?? { key, n: 0, inflow: 0, outflow: 0 };
      m.n++; if (a >= 0) m.inflow += a; else m.outflow += a;
      map.set(key, m);
    }
    return [...map.values()].sort((a, b) => b.key.localeCompare(a.key));
  }, [tx, filter]);
  const selected = month && months.some((m) => m.key === month) ? month : months[0]?.key ?? null;
  const rows = tx.filter((t) => selected && t.created_at.startsWith(selected) && inFilter(t.kind, filter));
  const sum = months.find((m) => m.key === selected);

  function exportCsv() {
    const q = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [["date", "description", "reference", "amount", "currency"], ...rows.map((t) => [t.created_at, TX_LABELS[t.kind] ?? t.kind, t.note ?? "", t.amount, p?.base_currency ?? ""])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.map((l) => l.map(q).join(",")).join("\n")], { type: "text/csv" }));
    a.download = `statement-${selected ?? "all"}.csv`;
    a.click();
  }

  return (
    <div>
      <PageTitle title="Statements" sub="One statement per calendar month in which your accounts had movements."
        right={<>
          <Select value={filter} onValueChange={(v) => setFilter(v as Filter)}><SelectTrigger className="w-48" aria-label="Account filter"><SelectValue /></SelectTrigger><SelectContent>{(Object.keys(FILTERS) as Filter[]).map((f) => <SelectItem key={f} value={f}>{FILTERS[f]}</SelectItem>)}</SelectContent></Select>
          <Button variant="outline" disabled={!selected} onClick={() => window.print()}><Printer />Print</Button>
          <Button variant="outline" disabled={!selected} onClick={exportCsv}><Download />CSV</Button>
        </>} />
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Card title="Months" className="no-print self-start">
          {months.length === 0 ? <Empty>No statements yet.</Empty> : (
            <ul className="divide-y">
              {months.map((m) => (
                <li key={m.key}><button onClick={() => setMonth(m.key)} aria-current={m.key === selected} className={`flex w-full items-center justify-between gap-3 border-l-2 px-5 py-3 text-left text-sm ${m.key === selected ? "border-gold bg-accent font-medium" : "border-transparent hover:bg-muted"}`}><span>{monthLabel(m.key)}</span><span className="num text-xs text-muted-foreground">{m.n}</span></button></li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          {selected && sum ? (
            <>
              <div className="border-b p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div><div className="font-serif text-lg font-semibold">{fullName(brand)}</div><div className="eyebrow mt-1 text-muted-foreground">Statement of account</div></div>
                  <div className="text-right text-sm"><div className="font-serif text-xl font-semibold">{monthLabel(selected)}</div><div className="text-muted-foreground">{FILTERS[filter]}</div></div>
                </div>
                <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-4">
                  <div><dt className="text-xs text-muted-foreground">Account holder</dt><dd className="mt-1 font-medium">{displayName(p)}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">IBAN</dt><dd className="num mt-1 font-medium">{p?.iban ?? "—"}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Credits</dt><dd className="num mt-1 font-medium">{fmt(sum.inflow)}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Debits</dt><dd className="num mt-1 font-medium">{fmt(Math.abs(sum.outflow))}</dd></div>
                </dl>
              </div>
              <TxTable rows={rows} />
            </>
          ) : <Empty>Statements appear here after the first movement on your account.</Empty>}
        </Card>
      </div>
    </div>
  );
}
