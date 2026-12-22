import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ArrowUpDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { deleteClient, setClientBlocked, setTemporaryPassword } from "@/lib/admin.functions";
import { applyAdjustment } from "@/lib/rules";
import { fmt } from "@/lib/currency";
import { Card, PageTitle, TIER_LABEL, displayName, fullName } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { pageMeta } from "@/lib/head";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => pageMeta("Clients & funds", "Manage client accounts."),
  component: Admin,
});

type Profile = Tables<"profiles">;

/** Totals per currency; amounts in different currencies are never added together. */
function byCurrency(all: Profile[], field: "virtual_balance" | "bonus") {
  const sums = new Map<string, number>();
  for (const u of all) sums.set(u.base_currency, (sums.get(u.base_currency) ?? 0) + Number(u[field]));
  const lines = [...sums].filter(([, v]) => v !== 0).map(([c, v]) => fmt(v, c));
  return lines.length ? lines.join("\n") : "—";
}

type SortKey = "name" | "virtual_balance" | "bonus" | "created_at";
const PAGE = 15;

function Admin() {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ k: SortKey; asc: boolean }>({ k: "created_at", asc: false });
  const [page, setPage] = useState(0);
  const [target, setTarget] = useState<Profile | null>(null);
  const users = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => (await supabase.from("profiles").select("*")).data ?? [],
  });
  const all = users.data ?? [];
  const rows = useMemo(() => {
    const f = all.filter((u) => ([u.email, u.first_name, u.last_name, u.phone].join(" ")).toLowerCase().includes(q.toLowerCase()));
    f.sort((a, b) => {
      const x = sort.k === "name" ? fullName(a) : a[sort.k], y = sort.k === "name" ? fullName(b) : b[sort.k];
      const r = typeof x === "number" || sort.k === "virtual_balance" || sort.k === "bonus" ? Number(x) - Number(y) : String(x).localeCompare(String(y));
      return sort.asc ? r : -r;
    });
    return f;
  }, [all, q, sort]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const view = rows.slice(page * PAGE, page * PAGE + PAGE);
  const dayAgo = Date.now() - 864e5;
  const kpis = [
    ["Clients", String(all.length)],
    ["Client funds held", byCurrency(all, "virtual_balance")],
    ["Active (24h)", String(all.filter((u) => u.last_seen_at && new Date(u.last_seen_at).getTime() > dayAgo).length)],
    ["Promotional credit", byCurrency(all, "bonus")],
  ];
  const H = ({ k, children }: { k: SortKey; children: React.ReactNode }) => (
    <th className="px-3 py-2 text-left font-medium">
      <button onClick={() => setSort({ k, asc: sort.k === k ? !sort.asc : true })} className="inline-flex items-center gap-1 hover:text-foreground">{children}<ArrowUpDown className="h-3 w-3" /></button>
    </th>
  );

  return (
    <div>
      <PageTitle title="Clients & funds" sub="Balances, tiers and passwords for every client." />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(([l, v]) => <div key={l} className="rounded border bg-card p-5"><div className="eyebrow text-muted-foreground">{l}</div><div className="figure-serif mt-3 whitespace-pre-line text-xl font-normal">{v}</div></div>)}
      </div>
      <Card title="Registered clients" right={<Input placeholder="Search name, email or phone" className="h-8 w-64" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} />}>
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr><H k="name">Name</H><th className="px-3 text-left font-medium">Email</th><H k="virtual_balance">Balance</H><th className="px-3 text-left font-medium">Tier</th><th className="px-3 text-left font-medium">Status</th><H k="created_at">Joined</H><th /></tr>
          </thead>
          <tbody>
            {view.map((u) => {
              const active = u.last_seen_at && new Date(u.last_seen_at).getTime() > dayAgo;
              return (
                <tr key={u.id} className="cursor-pointer border-t hover:bg-muted" onClick={() => setTarget(u)}>
                  <td className="px-3 py-3 font-semibold">{fullName(u) || <span className="font-normal text-muted-foreground">No name on file</span>}</td>
                  <td className="px-3 text-muted-foreground">{u.email}</td>
                  <td className="num px-3">{fmt(Number(u.virtual_balance), u.base_currency)}</td>
                  <td className="px-3">{TIER_LABEL[u.tier] ?? u.tier}</td>
                  <td className="px-3"><Badge variant={u.blocked ? "destructive" : active ? "default" : "secondary"}>{u.blocked ? "Blocked" : u.must_change_password ? "Temp password" : active ? "Active" : "Idle"}</Badge></td>
                  <td className="num px-3 text-muted-foreground">{new Date(u.created_at).toLocaleDateString("en-GB")}</td>
                  <td className="px-3 text-right"><Button size="sm" variant="outline" className="h-6 text-xs">Manage</Button></td>
                </tr>
              );
            })}
            {view.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">No clients found</td></tr>}
          </tbody>
        </table>
        </div>
        <div className="flex items-center justify-between border-t px-3 py-2 text-xs text-muted-foreground">
          <span>{rows.length} clients</span>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" className="h-6" disabled={page === 0} onClick={() => setPage(page - 1)}>Prev</Button>
            <span className="num">{page + 1} / {pages}</span>
            <Button size="sm" variant="outline" className="h-6" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      </Card>
      <UserDrawer user={target} onClose={() => setTarget(null)} />
    </div>
  );
}

function UserDrawer({ user, onClose }: { user: Profile | null; onClose: () => void }) {
  const qc = useQueryClient();
  const setTemp = useServerFn(setTemporaryPassword);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [temp, setTempPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState("");
  const blockFn = useServerFn(setClientBlocked);
  const deleteFn = useServerFn(deleteClient);
  const log = useQuery({
    queryKey: ["audit", user?.id],
    enabled: !!user,
    queryFn: async () => (await supabase.from("admin_audit_log").select("*").eq("target_user_id", user!.id).order("created_at", { ascending: false })).data ?? [],
  });

  if (!user) return null;

  async function adjust(field: "balance" | "bonus", sign: 1 | -1) {
    const delta = sign * Number(amount);
    const current = Number(field === "balance" ? user!.virtual_balance : user!.bonus);
    const check = applyAdjustment(current, delta, reason);
    if (!check.ok) { toast.error(check.error); return; }
    setBusy(true);
    const { error } = await supabase.rpc("admin_adjust", { _target: user!.id, _field: field, _delta: delta, _reason: reason });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Account updated");
    setAmount(""); setReason("");
    qc.invalidateQueries();
    onClose();
  }
  async function setTier(tier: string) {
    const { error } = await supabase.rpc("admin_set_tier", { _target: user!.id, _tier: tier });
    if (error) { toast.error(error.message); return; }
    toast.success("Tier updated");
    qc.invalidateQueries();
    onClose();
  }
  async function sendReset() {
    const { error } = await supabase.auth.resetPasswordForEmail(user!.email, { redirectTo: window.location.origin + "/reset-password" });
    if (error) { toast.error(error.message); return; }
    toast.success(`Reset link sent to ${user!.email}`);
  }
  async function block(blocked: boolean) {
    setBusy(true);
    try {
      const r = await blockFn({ data: { userId: user!.id, blocked } });
      if (blocked && !r.signInSuspended) toast.warning("Client blocked. Their current session ends within the hour; the database already refuses their requests.");
      else toast.success(blocked ? "Client blocked" : "Client unblocked");
      qc.invalidateQueries();
      onClose();
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  }
  async function banIp() {
    if (!user!.last_ip) return;
    const { error } = await supabase.rpc("admin_block_ip", { _ip: user!.last_ip, _reason: `Client ${user!.email}` });
    if (error) { toast.error(error.message); return; }
    toast.success(`Address ${user!.last_ip} banned`);
    qc.invalidateQueries({ queryKey: ["blocked-ips"] });
  }
  async function remove() {
    setBusy(true);
    try {
      await deleteFn({ data: { userId: user!.id } });
      toast.success("Client deleted");
      setConfirm("");
      qc.invalidateQueries();
      onClose();
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  }
  async function issueTemp() {
    if (temp.length < 8) { toast.error("Temporary password needs 8+ characters"); return; }
    setBusy(true);
    try {
      await setTemp({ data: { userId: user!.id, password: temp } });
      toast.success("Temporary password set. The client must change it at next sign-in.");
      setTempPw("");
      qc.invalidateQueries();
    } catch (e) {
      toast.error((e as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-auto sm:max-w-md">
        <SheetHeader><SheetTitle className="break-words pr-6">{displayName(user)}</SheetTitle><p className="break-all text-xs text-muted-foreground">{user.email}</p></SheetHeader>
        <Tabs defaultValue="overview" className="mt-4">
          <TabsList className="grid w-full grid-cols-5"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="funds">Funds</TabsTrigger><TabsTrigger value="password">Password</TabsTrigger><TabsTrigger value="access">Access</TabsTrigger><TabsTrigger value="audit">Audit</TabsTrigger></TabsList>
          <TabsContent value="overview" className="space-y-2 pt-2 text-sm">
            {[["Full name", [user.first_name, user.last_name].filter(Boolean).join(" ") || "—"], ["Account type", user.account_type === "business" ? "Business" : "Personal"], ["Phone", user.phone ?? "—"], ["Terms accepted", user.terms_accepted_at ? new Date(user.terms_accepted_at).toLocaleString("en-GB") : "Not recorded"], ["IBAN", user.iban ?? "—"], ["Country", user.country ?? "—"], ["Tax residence", user.tax_residence ?? "—"], ["Product", user.product === "numbered" ? "Numbered Account" : "Current Account"], ["Base currency", user.base_currency], ["Balance", fmt(Number(user.virtual_balance), user.base_currency)], ["Promotional credit", fmt(Number(user.bonus), user.base_currency)], ["Joined", new Date(user.created_at).toLocaleString("en-GB")], ["Last seen", user.last_seen_at ? new Date(user.last_seen_at).toLocaleString("en-GB") : "Never"], ["Last IP address", user.last_ip ?? "Not recorded"], ["Promo code used", user.promo_code ?? "—"]].map(([l, v]) => (
              <div key={l} className="flex justify-between gap-4 border-b py-2"><span className="text-muted-foreground">{l}</span><span className="num break-words text-right">{v}</span></div>
            ))}
          </TabsContent>
          <TabsContent value="funds" className="space-y-3 pt-2">
            <div className="space-y-1.5"><Label>Tier</Label>
              <Select value={user.tier} onValueChange={setTier}><SelectTrigger aria-label="Tier"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(TIER_LABEL).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent></Select>
            </div>
            <div className="space-y-1.5"><Label>Amount ({user.base_currency})</Label><Input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Reason (recorded in audit log)</Label><Input value={reason} onChange={(e) => setReason(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-2">
              <Button disabled={busy} onClick={() => adjust("balance", 1)}>Credit account</Button>
              <Button disabled={busy} variant="outline" onClick={() => adjust("balance", -1)}>Debit account</Button>
              <Button disabled={busy} variant="secondary" onClick={() => adjust("bonus", 1)}>Add promo credit</Button>
              <Button disabled={busy} variant="outline" onClick={() => adjust("bonus", -1)}>Remove promo credit</Button>
            </div>
          </TabsContent>
          <TabsContent value="password" className="space-y-3 pt-2">
            <Button variant="outline" className="w-full" onClick={sendReset}>Email a reset link</Button>
            <div className="space-y-1.5">
              <Label htmlFor="admin-temporary-password">Or set a temporary password</Label>
              <div className="flex gap-2"><Input id="admin-temporary-password" type="password" autoComplete="new-password" minLength={8} maxLength={72} value={temp} onChange={(e) => setTempPw(e.target.value)} /><Button disabled={busy || temp.length < 8} onClick={issueTemp}>{busy ? "Setting…" : "Set password"}</Button></div>
              <p className="text-xs text-muted-foreground">Use 8–72 characters. Share it privately; the client will be asked to choose a new password after signing in.</p>
            </div>
          </TabsContent>
          <TabsContent value="access" className="space-y-6 pt-2 text-sm">
            <section className="space-y-2">
              <h3 className="font-medium">{user.blocked ? "This client is blocked" : "Block this client"}</h3>
              <p className="text-xs text-muted-foreground">A blocked client cannot sign in or send any request. Their records are kept and you can unblock them later.</p>
              <Button variant="outline" disabled={busy} onClick={() => block(!user.blocked)}>{user.blocked ? "Unblock client" : "Block client"}</Button>
            </section>
            <section className="space-y-2 border-t pt-4">
              <h3 className="font-medium">Ban this client's IP address</h3>
              <p className="text-xs text-muted-foreground">Last known address: <span className="num text-foreground">{user.last_ip ?? "not recorded yet"}</span>. A banned address cannot open the site. It can be removed under Blocked IPs.</p>
              <Button variant="outline" disabled={busy || !user.last_ip} onClick={banIp}>Ban this IP</Button>
            </section>
            <section className="space-y-2 border-t pt-4">
              <h3 className="font-medium text-destructive">Delete this client</h3>
              <p className="text-xs text-muted-foreground">Removes the sign-in, profile, requests, cards, deposits, beneficiaries, documents and history. This cannot be undone.</p>
              <Label htmlFor="confirm-delete">Type the client's email to confirm</Label>
              <Input id="confirm-delete" autoComplete="off" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={user.email} />
              <Button variant="destructive" disabled={busy || confirm.trim().toLowerCase() !== user.email.toLowerCase()} onClick={remove}>{busy ? "Working…" : "Delete client permanently"}</Button>
            </section>
          </TabsContent>
          <TabsContent value="audit" className="pt-2">
            {(log.data ?? []).map((a) => (
              <div key={a.id} className="border-b py-2 text-xs">
                <div className="flex justify-between"><span className="font-medium capitalize">{a.action.replace("_", " ")}</span><span className="num">{a.amount != null ? fmt(Number(a.amount), user.base_currency) : ""}</span></div>
                <div className="text-muted-foreground">{a.reason} · {new Date(a.created_at).toLocaleString("en-GB")}</div>
              </div>
            ))}
            {log.data?.length === 0 && <p className="py-6 text-center text-xs text-muted-foreground">No admin actions yet</p>}
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
