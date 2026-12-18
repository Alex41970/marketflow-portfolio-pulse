import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { Copy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAccount, useBalances, useBeneficiaries, useCards, useRequests } from "@/hooks/use-account";
import { Card, Empty, PageTitle, Pill, Stat, accountNo, dateLong } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fmt } from "@/lib/currency";
import { canWithdraw, requestProblem, requestStatusLabel, WIRE_APPROVAL_THRESHOLD, type Det } from "@/lib/funding";
import { pageMeta } from "@/lib/head";

const TABS = { send: "Outgoing transfer", internal: "Between my accounts", add: "Add funds" } as const;
type Tab = keyof typeof TABS;

export const Route = createFileRoute("/_authenticated/transfers")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => (s["tab"] === "add" || s["tab"] === "internal" || s["tab"] === "send" ? { tab: s["tab"] } : {}),
  head: () => pageMeta("Transfers", "Send a wire, move money between your accounts or add funds."),
  component: Transfers,
});

type Method = "wire" | "crypto";
type PM = { id: string; kind: string; label: string; network: string | null; details: Det };

function F({ label, v, on, type = "text", ...rest }: { label: string; v?: string | undefined; on: (v: string) => void; type?: string; min?: string; placeholder?: string; maxLength?: number }) {
  const id = "f-" + label.toLowerCase().replace(/[^a-z]+/g, "-");
  return <div className="space-y-1.5"><Label htmlFor={id}>{label}</Label><Input id={id} type={type} value={v ?? ""} onChange={(e) => on(e.target.value)} {...rest} /></div>;
}

function MethodPick({ value, on }: { value: Method; on: (m: Method) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Method">
      {(["wire", "crypto"] as const).map((m) => <button key={m} type="button" aria-pressed={value === m} onClick={() => on(m)} className={`rounded border px-4 py-2.5 text-sm font-medium ${value === m ? "border-primary bg-accent text-accent-foreground" : "hover:bg-muted"}`}>{m === "wire" ? "Bank wire" : "Digital asset"}</button>)}
    </div>
  );
}

function Transfers() {
  const { tab = "send" } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const qc = useQueryClient();
  const { data: acct } = useAccount();
  const { data: reqs = [] } = useRequests();
  const b = useBalances();
  const cur = acct?.profile?.base_currency ?? "USD";
  const done = () => qc.invalidateQueries();

  return (
    <div>
      <PageTitle title="Transfers" sub="Outgoing wires are released by the bank before your balance is debited." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat lead label="Available balance" value={fmt(b.available)} hint="Current account" />
        <Stat label="Awaiting release" value={fmt(b.pendingOut)} hint="Outgoing transfers not yet executed" />
        <Stat label="Open requests" value={String(reqs.filter((r) => r.status === "pending").length)} hint="Incoming and outgoing" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Card>
          <div className="flex flex-wrap border-b" role="tablist">
            {(Object.keys(TABS) as Tab[]).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => navigate({ to: ".", search: { tab: t } })} className={`-mb-px border-b-2 px-5 py-3.5 text-sm font-medium ${tab === t ? "border-gold text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{TABS[t]}</button>)}
          </div>
          <div className="p-5">
            {tab === "send" && <SendForm currency={cur} balance={b.ledger} pending={b.pendingOut} onDone={done} />}
            {tab === "internal" && <InternalForm available={b.available} onDone={done} />}
            {tab === "add" && <AddForm currency={cur} reference={accountNo(acct?.user.id)} onDone={done} />}
          </div>
        </Card>
        <Card title="Your requests">
          {reqs.length === 0 ? <Empty>No transfer requests yet.</Empty> : (
            <ul className="divide-y">
              {reqs.slice(0, 12).map((r) => {
                const d = (r.details ?? {}) as Det;
                const label = requestStatusLabel(r);
                return (
                  <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 px-5 py-3.5 text-sm">
                    <div className="min-w-0">
                      <div className="truncate font-medium">{r.kind === "deposit" ? "Incoming funds" : d.holder ? `Wire to ${d.holder}` : "Outgoing transfer"}</div>
                      <div className="truncate text-xs text-muted-foreground">{dateLong(r.created_at)} · {r.method === "wire" ? "Bank wire" : "Digital asset"}{r.admin_note ? ` · ${r.admin_note}` : ""}</div>
                    </div>
                    <div className="text-right"><div className="num font-medium">{r.kind === "deposit" ? "+" : "-"}{fmt(Number(r.amount))}</div><div className="mt-1"><Pill tone={r.status === "approved" ? "good" : r.status === "declined" ? "bad" : "wait"}>{label}</Pill></div></div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function SendForm({ currency, balance, pending, onDone }: { currency: string; balance: number; pending: number; onDone: () => void }) {
  const { data: bens = [] } = useBeneficiaries();
  const today = new Date().toISOString().slice(0, 10);
  const [method, setMethod] = useState<Method>("wire");
  const [d, setD] = useState<Det>({ execution_date: today });
  const [amount, setAmount] = useState("");
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const amt = Number(amount);

  function pick(id: string) {
    const x = bens.find((y) => y.id === id);
    if (x) setD({ ...d, holder: x.name, iban: x.iban, bank: x.bank ?? "", swift: x.swift ?? "", country: x.country ?? "" });
  }
  const openCount = (useRequests().data ?? []).filter((r) => r.status === "pending").length;
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const problem = requestProblem(amt, openCount);
    if (problem) return void toast.error(problem);
    if (!canWithdraw(balance, pending, amt)) return void toast.error("Amount exceeds available balance");
    if (method === "wire" && (!d.holder?.trim() || !d.iban?.trim())) return void toast.error("Enter the beneficiary name and IBAN");
    if (method === "crypto" && !d.address?.trim()) return void toast.error("Enter the destination wallet address");
    setBusy(true);
    const { error } = await supabase.rpc("create_funding_request", { _kind: "withdrawal", _method: method, _amount: amt, _network: method === "crypto" ? (d.network ?? "") : "", _details: d, _reference: ref });
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success(method === "wire" && amt > WIRE_APPROVAL_THRESHOLD ? "Transfer submitted and awaiting approval" : "Transfer submitted for processing");
    setAmount(""); setRef(""); setD({ execution_date: today }); onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <MethodPick value={method} on={(m) => { setMethod(m); setD({ execution_date: today }); }} />
      {method === "wire" ? (
        <>
          {bens.length > 0 && (
            <div className="space-y-1.5"><Label>Saved beneficiary</Label>
              <Select onValueChange={pick}><SelectTrigger aria-label="Saved beneficiary"><SelectValue placeholder="Choose a beneficiary" /></SelectTrigger><SelectContent>{bens.map((x) => <SelectItem key={x.id} value={x.id}>{x.name} · {x.iban}</SelectItem>)}</SelectContent></Select>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <F label="Beneficiary name" v={d.holder} on={(v) => setD({ ...d, holder: v })} maxLength={120} />
            <F label="IBAN" v={d.iban} on={(v) => setD({ ...d, iban: v })} maxLength={42} />
            <F label="Bank" v={d.bank} on={(v) => setD({ ...d, bank: v })} maxLength={120} />
            <F label="SWIFT / BIC" v={d.swift} on={(v) => setD({ ...d, swift: v })} maxLength={11} />
          </div>
        </>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Asset and network" v={d.network} on={(v) => setD({ ...d, network: v })} placeholder="USDT TRC20" maxLength={40} />
          <F label="Wallet address" v={d.address} on={(v) => setD({ ...d, address: v })} maxLength={120} />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <F label={`Amount (${currency})`} type="number" min="0" v={amount} on={setAmount} placeholder="0.00" />
        <F label="Execution date" type="date" min={today} v={d.execution_date} on={(v) => setD({ ...d, execution_date: v })} />
      </div>
      <F label="Reference" v={ref} on={setRef} maxLength={140} />
      <p className="text-xs text-muted-foreground">
        Available: {fmt(Math.max(0, balance - pending))}. {method === "wire" && amt > WIRE_APPROVAL_THRESHOLD ? <span className="font-medium text-warning-foreground">Wires above {fmt(WIRE_APPROVAL_THRESHOLD)} are held as "Awaiting approval".</span> : "Your balance is debited when the bank releases the transfer."}
      </p>
      <Button type="submit" variant="gold" disabled={busy}>Submit transfer</Button>
    </form>
  );
}

function InternalForm({ available, onDone }: { available: number; onDone: () => void }) {
  const { data: cards = [] } = useCards();
  const [cardId, setCardId] = useState("");
  const [load, setLoad] = useState(true);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const card = cards.find((c) => c.id === cardId) ?? cards[0];
  if (cards.length === 0) return <p className="text-sm text-muted-foreground">Internal transfers move money between your current account and your virtual cards. Create a card under Cards to begin.</p>;
  const max = load ? available : Number(card?.balance ?? 0);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    if (!card) return;
    if (!(amt > 0)) return void toast.error("Enter a valid amount");
    if (amt > max) return void toast.error("Amount exceeds the balance of the source account");
    setBusy(true);
    const { error } = await supabase.rpc("card_transfer", { _card: card.id, _amount: amt, _load: load });
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success("Internal transfer completed"); setAmount(""); onDone();
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Direction">
        {([[true, "Account to card"], [false, "Card to account"]] as const).map(([v, l]) => <button key={l} type="button" aria-pressed={load === v} onClick={() => setLoad(v)} className={`rounded border px-4 py-2.5 text-sm font-medium ${load === v ? "border-primary bg-accent text-accent-foreground" : "hover:bg-muted"}`}>{l}</button>)}
      </div>
      <div className="space-y-1.5"><Label>Card</Label>
        <Select value={card?.id ?? ""} onValueChange={setCardId}><SelectTrigger aria-label="Card"><SelectValue /></SelectTrigger><SelectContent>{cards.map((c) => <SelectItem key={c.id} value={c.id}>{c.label} ending {c.pan.slice(-4)} · {fmt(Number(c.balance))}{c.frozen ? " · Frozen" : ""}</SelectItem>)}</SelectContent></Select>
      </div>
      <F label="Amount" type="number" min="0" v={amount} on={setAmount} placeholder="0.00" />
      <p className="text-xs text-muted-foreground">Source balance: {fmt(max)}. Internal transfers are immediate.</p>
      <Button type="submit" variant="gold" disabled={busy || !!card?.frozen}>Transfer</Button>
    </form>
  );
}

function AddForm({ currency, reference, onDone }: { currency: string; reference: string; onDone: () => void }) {
  const [method, setMethod] = useState<Method>("wire");
  const [pmId, setPmId] = useState("");
  const [amount, setAmount] = useState("");
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const { data: pms = [] } = useQuery({
    queryKey: ["payment-methods-active"],
    queryFn: async () => ((await supabase.from("payment_methods").select("*").eq("active", true).order("sort")).data ?? []) as unknown as PM[],
  });
  const options = pms.filter((p) => p.kind === method);
  const pm = options.find((p) => p.id === pmId) ?? options[0];
  const copy = (v: string) => { void navigator.clipboard.writeText(v); toast.success("Copied"); };
  const Row = ({ k, v }: { k: string; v?: string | null | undefined }) => v ? (
    <div className="flex items-center justify-between gap-3 border-t py-2.5 text-sm first:border-t-0"><span className="text-muted-foreground">{k}</span><button type="button" onClick={() => copy(v)} className="num flex items-center gap-1.5 break-all text-right font-medium hover:text-primary">{v}<Copy className="h-3 w-3 shrink-0" /></button></div>
  ) : null;

  const openCount = (useRequests().data ?? []).filter((r) => r.status === "pending").length;
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    const problem = requestProblem(amt, openCount);
    if (problem) return void toast.error(problem);
    setBusy(true);
    const { error } = await supabase.rpc("create_funding_request", { _kind: "deposit", _method: method, _amount: amt, _network: pm ? `${pm.label}${pm.network ? " " + pm.network : ""}` : "", _details: {}, _reference: ref });
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success("Notification received. Your account is credited once the funds are confirmed.");
    setAmount(""); setRef(""); onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <MethodPick value={method} on={(m) => { setMethod(m); setPmId(""); }} />
      {options.length === 0 ? <p className="rounded border bg-muted p-4 text-sm text-muted-foreground">Funding instructions for this method are not available yet. Please contact your banker.</p> : (
        <>
          {options.length > 1 && <div className="flex flex-wrap gap-2">{options.map((o) => <button type="button" key={o.id} onClick={() => setPmId(o.id)} className={`rounded-sm border px-3 py-1 text-xs ${pm?.id === o.id ? "border-primary bg-accent" : ""}`}>{o.label}{o.network ? ` · ${o.network}` : ""}</button>)}</div>}
          {pm && method === "wire" && <div className="rounded border px-4 py-1.5"><Row k="Bank" v={pm.details.bank} /><Row k="Account holder" v={pm.details.holder} /><Row k="IBAN / account" v={pm.details.iban} /><Row k="SWIFT / BIC" v={pm.details.swift} /><Row k="Bank address" v={pm.details.address} /><Row k="Payment reference" v={reference} /></div>}
          {pm && method === "crypto" && (
            <div className="flex gap-4 rounded border p-4">
              {pm.details.address && <div className="shrink-0 bg-card p-1"><QRCodeSVG value={pm.details.address} size={96} /></div>}
              <div className="min-w-0 flex-1"><Row k="Asset" v={pm.label} /><Row k="Network" v={pm.network} /><Row k="Address" v={pm.details.address} /></div>
            </div>
          )}
          {pm?.details.notes && <p className="text-xs text-muted-foreground">{pm.details.notes}</p>}
        </>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <F label={`Amount sent (${currency})`} type="number" min="0" v={amount} on={setAmount} placeholder="0.00" />
        <F label="Transaction reference (optional)" v={ref} on={setRef} maxLength={140} />
      </div>
      <p className="text-xs text-muted-foreground">Send the funds using the instructions above, then notify us here. The bank credits your account once the payment is confirmed.</p>
      <Button type="submit" variant="gold" disabled={busy || options.length === 0}>Notify the bank</Button>
    </form>
  );
}
