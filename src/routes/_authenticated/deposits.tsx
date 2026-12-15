import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useBalances, useTermDeposits } from "@/hooks/use-account";
import { Card, Empty, PageTitle, Pill, Stat, dateLong } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { fmt } from "@/lib/currency";
import { accruedInterest, maturityInterest } from "@/lib/deposits";
import { pageMeta } from "@/lib/head";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/deposits")({
  head: () => pageMeta("Term Deposits", "Rates by tenor, subscription and accrued interest."),
  component: Deposits,
});

function Deposits() {
  const qc = useQueryClient();
  const b = useBalances();
  const { data: deposits = [] } = useTermDeposits();
  const { data: rates = [] } = useQuery({ queryKey: ["deposit-rates"], queryFn: async () => (await supabase.from("deposit_rates").select("*").eq("active", true).order("tenor_months")).data ?? [] });
  const [tenor, setTenor] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [close, setClose] = useState<Tables<"term_deposits"> | null>(null);
  const rate = rates.find((r) => r.tenor_months === tenor) ?? rates[0];
  const amt = Number(amount);
  const active = deposits.filter((d) => d.status === "active");
  const accrued = active.reduce((s, d) => s + accruedInterest(Number(d.principal), Number(d.rate), d.tenor_months, d.opened_at, d.matures_at), 0);

  async function open(e: React.FormEvent) {
    e.preventDefault();
    if (!rate) return;
    if (!(amt > 0)) return void toast.error("Enter a valid amount");
    if (amt > b.available) return void toast.error("Amount exceeds available balance");
    setBusy(true);
    const { error } = await supabase.rpc("open_term_deposit", { _amount: amt, _tenor: rate.tenor_months });
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success("Term deposit opened"); setAmount(""); qc.invalidateQueries();
  }
  async function redeem() {
    if (!close) return;
    const { error } = await supabase.rpc("redeem_term_deposit", { _id: close.id });
    if (error) return void toast.error(error.message);
    toast.success("Funds returned to your current account"); setClose(null); qc.invalidateQueries();
  }

  return (
    <div>
      <PageTitle title="Term Deposits" sub="Fixed-rate deposits funded from your current account. Interest is paid at maturity." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat lead label="On deposit" value={fmt(b.inDeposits)} hint={`${active.length} active`} />
        <Stat label="Accrued interest" value={fmt(accrued)} hint="Earned to date, paid at maturity" />
        <Stat label="Available to place" value={fmt(b.available)} hint="Current account" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Rates by tenor">
          {rates.length === 0 ? <Empty>Rates are not published at present.</Empty> : (
            <table className="w-full text-sm">
              <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Tenor</th><th className="py-3 text-right font-medium">Annual rate</th><th className="px-5 py-3 text-right font-medium" /></tr></thead>
              <tbody>
                {rates.map((r) => (
                  <tr key={r.tenor_months} className={`border-t ${rate?.tenor_months === r.tenor_months ? "bg-accent" : ""}`}>
                    <td className="px-5 py-3.5">{r.tenor_months} months</td>
                    <td className="figure-serif py-3.5 text-right text-lg font-semibold">{Number(r.rate).toFixed(2)}%</td>
                    <td className="px-5 py-3.5 text-right"><Button size="sm" variant="outline" onClick={() => setTenor(r.tenor_months)}>Select</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <Card title="Subscribe">
          <form onSubmit={open} className="space-y-4 p-5">
            <div className="space-y-1.5"><Label htmlFor="td-amount">Amount to place</Label><Input id="td-amount" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" /></div>
            <dl className="divide-y rounded border text-sm">
              {[["Tenor", rate ? `${rate.tenor_months} months` : "—"], ["Annual rate", rate ? `${Number(rate.rate).toFixed(2)}%` : "—"], ["Interest at maturity", rate && amt > 0 ? fmt(maturityInterest(amt, Number(rate.rate), rate.tenor_months)) : "—"]].map(([l, v]) => (
                <div key={l} className="flex justify-between gap-4 px-4 py-2.5"><dt className="text-muted-foreground">{l}</dt><dd className="num font-medium">{v}</dd></div>
              ))}
            </dl>
            <p className="text-xs text-muted-foreground">The rate is fixed for the term. Closing a deposit before maturity returns the principal without interest.</p>
            <Button type="submit" variant="gold" disabled={busy || !rate}>Open deposit</Button>
          </form>
        </Card>
      </div>

      <Card title="Your deposits" className="mt-6">
        {deposits.length === 0 ? <Empty>You have not opened a term deposit.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Opened</th><th className="py-3 pr-4 font-medium">Term</th><th className="py-3 pr-4 text-right font-medium">Principal</th><th className="py-3 pr-4 text-right font-medium">Accrued</th><th className="py-3 pr-4 font-medium">Maturity</th><th className="py-3 pr-4 font-medium">Status</th><th className="px-5 py-3" /></tr></thead>
              <tbody>
                {deposits.map((d) => {
                  const matured = Date.now() >= new Date(d.matures_at).getTime();
                  return (
                    <tr key={d.id} className="border-t">
                      <td className="num whitespace-nowrap px-5 py-3.5 text-muted-foreground">{dateLong(d.opened_at)}</td>
                      <td className="whitespace-nowrap py-3.5 pr-4">{d.tenor_months} months · {Number(d.rate).toFixed(2)}%</td>
                      <td className="num py-3.5 pr-4 text-right font-medium">{fmt(Number(d.principal))}</td>
                      <td className="num py-3.5 pr-4 text-right">{d.status === "active" ? fmt(accruedInterest(Number(d.principal), Number(d.rate), d.tenor_months, d.opened_at, d.matures_at)) : d.payout != null ? fmt(Number(d.payout) - Number(d.principal)) : "—"}</td>
                      <td className="num whitespace-nowrap py-3.5 pr-4">{dateLong(d.matures_at)}</td>
                      <td className="py-3.5 pr-4"><Pill tone={d.status === "active" ? (matured ? "good" : "wait") : "neutral"}>{d.status === "active" ? (matured ? "Matured" : "Active") : d.status === "redeemed" ? "Redeemed" : "Closed early"}</Pill></td>
                      <td className="px-5 py-3.5 text-right">{d.status === "active" && <Button size="sm" variant={matured ? "gold" : "outline"} onClick={() => setClose(d)}>{matured ? "Redeem" : "Close early"}</Button>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AlertDialog open={!!close} onOpenChange={(o) => !o && setClose(null)}>
        <AlertDialogContent>
          {close && (() => {
            const matured = Date.now() >= new Date(close.matures_at).getTime();
            const interest = maturityInterest(Number(close.principal), Number(close.rate), close.tenor_months);
            return (
              <>
                <AlertDialogHeader><AlertDialogTitle>{matured ? "Redeem deposit" : "Close deposit early"}</AlertDialogTitle>
                  <AlertDialogDescription>{matured ? `${fmt(Number(close.principal) + interest)} (principal plus ${fmt(interest)} interest) will be credited to your current account.` : `Only the principal of ${fmt(Number(close.principal))} will be returned. The ${fmt(interest)} interest due at maturity on ${dateLong(close.matures_at)} is forfeited.`}</AlertDialogDescription></AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={redeem}>{matured ? "Redeem" : "Close early"}</AlertDialogAction></AlertDialogFooter>
              </>
            );
          })()}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
