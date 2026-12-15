import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useAccount, useBalances, useKycDocs, useTermDeposits, useTransactions } from "@/hooks/use-account";
import { BalanceHistory } from "@/components/portal/OverviewCharts";
import { Card, PageTitle, Pill, TxTable, dateLong } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { fmt, CURRENCY_NAMES, type Currency } from "@/lib/currency";
import { kycStatus } from "@/lib/kyc";
import { maturityInterest } from "@/lib/deposits";
import { pageMeta } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => pageMeta("Overview", "Balances, recent movements and account status."),
  component: Overview,
});

function Overview() {
  const { data } = useAccount();
  const { data: tx = [] } = useTransactions();
  const { data: docs = [] } = useKycDocs();
  const { data: deposits = [] } = useTermDeposits();
  const b = useBalances();
  const p = data?.profile;
  const cur = (p?.base_currency ?? "USD") as Currency;
  const kyc = kycStatus(docs);
  const next = deposits.filter((d) => d.status === "active").sort((x, y) => x.matures_at.localeCompare(y.matures_at))[0];
  const parts = [["Current account", b.ledger], ["Virtual cards", b.onCards], ["Term deposits", b.inDeposits], ...(b.promo > 0 ? [["Promotional credit", b.promo] as const] : [])] as const;

  return (
    <div>
      <PageTitle title={p?.first_name ? `Good day, ${p.first_name}` : "Overview"} sub={`${p?.product === "numbered" ? "Numbered account" : "Current account"} · ${cur} (${CURRENCY_NAMES[cur]})`}
        right={<><Button asChild variant="outline"><Link to="/transfers" search={{ tab: "add" }}>Add funds</Link></Button><Button asChild variant="gold"><Link to="/transfers" search={{ tab: "send" }}>New transfer</Link></Button></>} />

      <section className="grid gap-px overflow-hidden rounded border bg-border lg:grid-cols-[1.4fr_1fr]">
        <div className="bg-navy p-8 text-navy-foreground">
          <div className="eyebrow text-gold">Total balance</div>
          <div className="figure-serif mt-4 break-words text-4xl font-semibold md:text-5xl">{fmt(b.total)}</div>
          <div className="hairline-gold mt-6 w-24" />
          <dl className="mt-6 grid gap-6 sm:grid-cols-2">
            <div><dt className="text-xs text-navy-muted">Available balance</dt><dd className="num mt-1 text-lg">{fmt(b.available)}</dd></div>
            <div><dt className="text-xs text-navy-muted">Ledger balance</dt><dd className="num mt-1 text-lg">{fmt(b.ledger)}</dd></div>
          </dl>
          {b.pendingOut > 0 && <p className="mt-4 text-xs text-navy-muted">{fmt(b.pendingOut)} is reserved for outgoing transfers awaiting release.</p>}
        </div>
        <div className="bg-card p-8">
          <div className="eyebrow text-muted-foreground">Where your funds are held</div>
          <ul className="mt-4 divide-y">
            {parts.map(([l, v]) => (
              <li key={l} className="flex items-baseline justify-between gap-4 py-3 text-sm"><span className="text-muted-foreground">{l}</span><span className="num font-medium">{fmt(v)}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <BalanceHistory tx={tx} />
        <div className="grid content-start gap-6">
          <Card title="KYC status" right={<Pill tone={kyc.key === "verified" ? "good" : kyc.key === "action" ? "bad" : "wait"}>{kyc.label}</Pill>}>
            <div className="p-5 text-sm text-muted-foreground">
              {kyc.key === "verified" ? "Your identity and residence documents are approved." : "A passport, a utility bill and proof of residence are required to complete verification."}
              <div className="mt-3"><Link to="/documents" className="inline-flex items-center gap-1 text-primary hover:underline">{kyc.key === "verified" ? "View documents" : "Go to documents"} <ArrowRight className="h-3.5 w-3.5" /></Link></div>
            </div>
          </Card>
          <Card title="Next deposit maturity">
            <div className="p-5 text-sm">
              {next ? (
                <>
                  <div className="figure-serif text-2xl font-semibold">{dateLong(next.matures_at)}</div>
                  <p className="mt-2 text-muted-foreground">{fmt(Number(next.principal))} at {Number(next.rate).toFixed(2)}% · interest at maturity {fmt(maturityInterest(Number(next.principal), Number(next.rate), next.tenor_months))}</p>
                </>
              ) : <p className="text-muted-foreground">You have no active term deposits.</p>}
              <div className="mt-3"><Link to="/deposits" className="inline-flex items-center gap-1 text-primary hover:underline">Term deposits <ArrowRight className="h-3.5 w-3.5" /></Link></div>
            </div>
          </Card>
        </div>
      </div>

      <Card title="Latest movements" className="mt-6" right={<Link to="/statements" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">All statements <ArrowRight className="h-3.5 w-3.5" /></Link>}>
        <TxTable rows={tx.slice(0, 5)} />
      </Card>
    </div>
  );
}
