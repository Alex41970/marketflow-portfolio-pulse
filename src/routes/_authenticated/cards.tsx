import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, Plus, Snowflake } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAccount, useBalances, useCards } from "@/hooks/use-account";
import { useBrand } from "@/lib/useBrand";
import { Card, PageTitle, Pill, Stat, displayName } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fmt } from "@/lib/currency";
import { pageMeta } from "@/lib/head";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/cards")({
  head: () => pageMeta("Cards", "Virtual cards: create, fund and freeze."),
  component: Cards,
});

type CardRow = Tables<"cards">;
const MAX_CARDS = 3;
const groups = (pan: string) => pan.replace(/(.{4})/g, "$1 ").trim();

function CardFace({ holder, number, expiry, label, muted, children }: { holder: string; number: string; expiry: string; label: string; muted?: boolean; children?: React.ReactNode }) {
  const b = useBrand();
  return (
    <div className={`relative flex aspect-[1.586] w-full max-w-sm flex-col justify-between rounded-lg border p-6 ${muted ? "border-dashed bg-muted text-muted-foreground" : "border-navy bg-navy text-navy-foreground"}`}>
      <div className="flex items-start justify-between gap-3">
        <div><div className="font-serif text-sm font-medium">{b.name}</div><div className={`eyebrow mt-1 ${muted ? "" : "text-gold"}`}>{label}</div></div>
        {children}
      </div>
      <div>
        <div className="num text-lg tracking-[0.14em] sm:text-xl">{number}</div>
        <div className="mt-4 flex items-end justify-between gap-4 text-xs">
          <div className="min-w-0"><div className="opacity-60">Cardholder</div><div className="mt-0.5 truncate text-sm uppercase tracking-wider">{holder}</div></div>
          <div className="text-right"><div className="opacity-60">Valid thru</div><div className="num mt-0.5 text-sm">{expiry}</div></div>
        </div>
      </div>
    </div>
  );
}

function Cards() {
  const qc = useQueryClient();
  const { data } = useAccount();
  const { data: cards = [], isLoading } = useCards();
  const b = useBalances();
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [move, setMove] = useState<{ card: CardRow; load: boolean } | null>(null);
  const [creating, setCreating] = useState(false);
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const holder = displayName(data?.profile);
  const refresh = () => qc.invalidateQueries();

  async function create() {
    setBusy(true);
    const { error } = await supabase.rpc("create_card", { _label: label });
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success("Virtual card created");
    setCreating(false); setLabel(""); refresh();
  }
  async function freeze(c: CardRow) {
    const { error } = await supabase.rpc("set_card_frozen", { _card: c.id, _frozen: !c.frozen });
    if (error) return void toast.error(error.message);
    toast.success(c.frozen ? "Card unfrozen" : "Card frozen"); refresh();
  }

  return (
    <div>
      <PageTitle title="Cards" sub="Virtual cards funded from your current account."
        right={<Button variant="gold" disabled={cards.length >= MAX_CARDS} onClick={() => setCreating(true)}><Plus />New virtual card</Button>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat lead label="Held on cards" value={fmt(b.onCards)} hint={`${cards.length} of ${MAX_CARDS} cards issued`} />
        <Stat label="Available to load" value={fmt(b.available)} hint="Current account" />
        <Stat label="Frozen cards" value={String(cards.filter((c) => c.frozen).length)} hint="Frozen cards cannot be funded" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {cards.map((c) => {
          const open = !!shown[c.id];
          return (
            <Card key={c.id}>
              <div className="p-5">
                <CardFace holder={holder} label={c.label} number={open ? groups(c.pan) : `•••• •••• •••• ${c.pan.slice(-4)}`} expiry={`${String(c.exp_month).padStart(2, "0")}/${String(c.exp_year).slice(-2)}`}>
                  {c.frozen && <Pill tone="gold">Frozen</Pill>}
                </CardFace>
                <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                  <div><dt className="text-xs text-muted-foreground">Card balance</dt><dd className="figure-serif mt-1 text-xl font-normal">{fmt(Number(c.balance))}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Security code</dt><dd className="num mt-1 text-xl">{open ? c.cvv : "•••"}</dd></div>
                </dl>
              </div>
              <div className="flex flex-wrap gap-2 border-t p-4">
                <Button size="sm" disabled={c.frozen} onClick={() => setMove({ card: c, load: true })}>Add money</Button>
                <Button size="sm" variant="outline" disabled={c.frozen || Number(c.balance) <= 0} onClick={() => setMove({ card: c, load: false })}>Move to account</Button>
                <Button size="sm" variant="outline" onClick={() => setShown({ ...shown, [c.id]: !open })}>{open ? <EyeOff /> : <Eye />}{open ? "Hide details" : "Show details"}</Button>
                <Button size="sm" variant="outline" onClick={() => freeze(c)}><Snowflake />{c.frozen ? "Unfreeze" : "Freeze"}</Button>
              </div>
            </Card>
          );
        })}
        {!isLoading && cards.length === 0 && (
          <Card><div className="p-8"><h2 className="text-[1.45rem] font-normal">No virtual card yet</h2><p className="mt-2 text-sm text-muted-foreground">Create a virtual card, then move money onto it from your current account whenever you need it.</p><Button variant="gold" className="mt-5" onClick={() => setCreating(true)}><Plus />New virtual card</Button></div></Card>
        )}
        <Card>
          <div className="p-5">
            <CardFace muted holder={holder} label="Credit card" number="•••• •••• •••• ••••" expiry="--/--"><Pill>Coming soon</Pill></CardFace>
            <h2 className="mt-5 text-[1.45rem] font-normal">Credit cards</h2>
            <p className="mt-2 text-sm text-muted-foreground">A credit card with a limit agreed with your banker is in preparation. It will appear here once it is available to your account.</p>
          </div>
        </Card>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">Card balances are held in your base currency. To move money between your account and a card you may also use <Link to="/transfers" search={{ tab: "internal" }} className="text-primary hover:underline">Transfers</Link>.</p>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader><DialogTitle>New virtual card</DialogTitle><DialogDescription>The card is issued immediately with a zero balance. You may hold up to {MAX_CARDS} cards.</DialogDescription></DialogHeader>
          <div className="space-y-1.5"><Label htmlFor="card-label">Card name (optional)</Label><Input id="card-label" value={label} maxLength={40} onChange={(e) => setLabel(e.target.value)} placeholder="Travel, subscriptions…" /></div>
          <Button variant="gold" disabled={busy} onClick={create}>Create card</Button>
        </DialogContent>
      </Dialog>
      {move && <MoveDialog card={move.card} load={move.load} available={b.available} onClose={() => setMove(null)} onDone={refresh} />}
    </div>
  );
}

function MoveDialog({ card, load, available, onClose, onDone }: { card: CardRow; load: boolean; available: number; onClose: () => void; onDone: () => void }) {
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const max = load ? available : Number(card.balance);
  async function submit() {
    const amt = Number(amount);
    if (!(amt > 0)) return void toast.error("Enter a valid amount");
    if (amt > max) return void toast.error(load ? "Amount exceeds available balance" : "Amount exceeds card balance");
    setBusy(true);
    const { error } = await supabase.rpc("card_transfer", { _card: card.id, _amount: amt, _load: load });
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success(load ? "Money added to card" : "Money returned to your account");
    onDone(); onClose();
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{load ? "Add money to card" : "Move money to account"}</DialogTitle><DialogDescription>{card.label} ending {card.pan.slice(-4)}. The transfer is immediate.</DialogDescription></DialogHeader>
        <div className="space-y-1.5"><Label htmlFor="move-amount">Amount</Label><Input id="move-amount" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" /><p className="text-xs text-muted-foreground">{load ? "Available in account" : "Card balance"}: {fmt(max)}</p></div>
        <Button variant="gold" disabled={busy} onClick={submit}>{load ? "Add money" : "Move to account"}</Button>
      </DialogContent>
    </Dialog>
  );
}
