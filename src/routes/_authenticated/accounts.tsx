import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { useAccount, useBalances, useCards, useTermDeposits } from "@/hooks/use-account";
import { Card, PageTitle, Stat, accountNo, dateLong, displayName } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fmt } from "@/lib/currency";
import { pageMeta } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/accounts")({
  head: () => pageMeta("Accounts", "Your accounts, identifiers and balances."),
  component: Accounts,
});

function Accounts() {
  const { data } = useAccount();
  const { data: cards = [] } = useCards();
  const { data: deposits = [] } = useTermDeposits();
  const b = useBalances();
  const [detail, setDetail] = useState(false);
  const p = data?.profile;
  const cur = p?.base_currency ?? "USD";
  const copy = (v: string) => { void navigator.clipboard.writeText(v); toast.success("Copied"); };
  const th = "py-3 pr-4 font-medium";

  return (
    <div>
      <PageTitle title="Accounts" sub="Every balance you hold with the bank." right={<Button asChild variant="gold"><Link to="/transfers" search={{ tab: "add" }}>Add funds</Link></Button>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat lead label="Total balance" value={fmt(b.total)} hint="All accounts, cards and deposits" />
        <Stat label="Available" value={fmt(b.available)} hint="Current account, net of pending transfers" />
        <Stat label="Ledger" value={fmt(b.ledger)} hint="Current account, booked balance" />
      </div>
      <Card title="Your accounts">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className={`px-5 ${th}`}>Account</th><th className={th}>IBAN / number</th><th className={th}>Currency</th><th className={`${th} text-right`}>Balance</th><th className="px-5 py-3 text-right font-medium">Actions</th></tr></thead>
            <tbody>
              <tr className="border-t">
                <td className="px-5 py-4"><div className="font-medium">{p?.product === "numbered" ? "Numbered Account" : "Multi-currency Current Account"}</div><div className="text-xs text-muted-foreground">{p?.account_type === "business" ? "Business" : "Personal"}</div></td>
                <td className="num py-4 pr-4">{p?.iban ?? "—"}</td><td className="py-4 pr-4">{cur}</td>
                <td className="num py-4 pr-4 text-right font-medium">{fmt(b.ledger)}</td>
                <td className="px-5 py-4 text-right"><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => setDetail(true)}>Detail</Button><Button asChild size="sm" variant="outline"><Link to="/statements">Statement</Link></Button></div></td>
              </tr>
              {cards.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="px-5 py-4"><div className="font-medium">{c.label}</div><div className="text-xs text-muted-foreground">Virtual card{c.frozen ? " · Frozen" : ""}</div></td>
                  <td className="num py-4 pr-4">•••• {c.pan.slice(-4)}</td><td className="py-4 pr-4">{cur}</td>
                  <td className="num py-4 pr-4 text-right font-medium">{fmt(Number(c.balance))}</td>
                  <td className="px-5 py-4 text-right"><Button asChild size="sm" variant="outline"><Link to="/cards">Manage</Link></Button></td>
                </tr>
              ))}
              {deposits.filter((d) => d.status === "active").map((d) => (
                <tr key={d.id} className="border-t">
                  <td className="px-5 py-4"><div className="font-medium">Term Deposit · {d.tenor_months} months</div><div className="text-xs text-muted-foreground">{Number(d.rate).toFixed(2)}% · matures {dateLong(d.matures_at)}</div></td>
                  <td className="num py-4 pr-4">TD-{d.id.slice(0, 8).toUpperCase()}</td><td className="py-4 pr-4">{cur}</td>
                  <td className="num py-4 pr-4 text-right font-medium">{fmt(Number(d.principal))}</td>
                  <td className="px-5 py-4 text-right"><Button asChild size="sm" variant="outline"><Link to="/deposits">Detail</Link></Button></td>
                </tr>
              ))}
              {b.promo > 0 && (
                <tr className="border-t"><td className="px-5 py-4"><div className="font-medium">Promotional credit</div><div className="text-xs text-muted-foreground">Granted by the bank</div></td><td className="py-4 pr-4">—</td><td className="py-4 pr-4">{cur}</td><td className="num py-4 pr-4 text-right font-medium">{fmt(b.promo)}</td><td /></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={detail} onOpenChange={setDetail}>
        <DialogContent>
          <DialogHeader><DialogTitle>Account detail</DialogTitle><DialogDescription>Quote these details when funds are sent to your account.</DialogDescription></DialogHeader>
          <dl className="divide-y text-sm">
            {[["Account holder", displayName(p)], ["IBAN", p?.iban ?? "—"], ["Client number", accountNo(data?.user.id)], ["Currency", cur], ["Opened", p ? dateLong(p.created_at) : "—"]].map(([l, v]) => (
              <div key={l} className="flex items-center justify-between gap-4 py-3"><dt className="text-muted-foreground">{l}</dt><dd className="num flex items-center gap-2 text-right font-medium">{v}<button onClick={() => copy(String(v))} aria-label={`Copy ${l}`} className="text-muted-foreground hover:text-primary"><Copy className="h-3.5 w-3.5" /></button></dd></div>
            ))}
          </dl>
        </DialogContent>
      </Dialog>
    </div>
  );
}
