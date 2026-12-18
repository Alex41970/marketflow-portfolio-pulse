import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowLeftRight, Ban, ChevronDown, CreditCard, FileCheck2, FileText, Inbox, Landmark, LayoutDashboard, LogOut, Mail, Palette, Percent, ScrollText, Settings, Shield, Ticket, TrendingUp, Users, Wallet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/hooks/use-account";
import { setActiveCurrency } from "@/lib/currency";
import { Brand } from "@/components/Brand";
import { Pill, TIER_LABEL, displayName } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  component: Shell,
});

const LINKS = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/accounts", label: "Accounts", icon: Landmark },
  { to: "/cards", label: "Cards", icon: CreditCard },
  { to: "/transfers", label: "Transfers", icon: ArrowLeftRight },
  { to: "/beneficiaries", label: "Beneficiaries", icon: Users },
  { to: "/statements", label: "Statements", icon: FileText },
  { to: "/deposits", label: "Term Deposits", icon: TrendingUp },
  { to: "/documents", label: "Documents", icon: FileCheck2 },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;
const ADMIN_LINKS = [
  { to: "/admin", label: "Clients & funds", icon: Shield },
  { to: "/admin/requests", label: "Transfer requests", icon: Inbox },
  { to: "/admin/documents", label: "Document review", icon: FileCheck2 },
  { to: "/admin/rates", label: "Deposit rates", icon: Percent },
  { to: "/admin/payments", label: "Funding details", icon: Wallet },
  { to: "/admin/enquiries", label: "Enquiries", icon: Mail },
  { to: "/admin/promo", label: "Promo codes", icon: Ticket },
  { to: "/admin/ips", label: "Blocked IPs", icon: Ban },
  { to: "/admin/audit", label: "Audit log", icon: ScrollText },
  { to: "/admin/branding", label: "Branding", icon: Palette },
] as const;

function Shell() {
  const { data, isLoading } = useAccount();
  const qc = useQueryClient();
  const navigate = useNavigate();
  setActiveCurrency(data?.profile?.base_currency);

  useEffect(() => { void supabase.rpc("touch_seen"); }, []);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const { data: pending } = useQuery({
    queryKey: ["admin-pending-counts"],
    enabled: !!data?.isAdmin,
    refetchInterval: 30000,
    queryFn: async () => {
      const [r, d] = await Promise.all([
        supabase.from("funding_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("kyc_documents").select("id", { count: "exact", head: true }).eq("status", "under_review"),
      ]);
      return { "/admin/requests": r.count ?? 0, "/admin/documents": d.count ?? 0 } as Record<string, number>;
    },
  });
  const navCls = "flex items-center gap-3 border-l-2 border-transparent px-4 py-2.5 text-sm text-navy-muted transition-colors hover:bg-navy-accent hover:text-navy-foreground";
  const active = { className: "!border-gold bg-navy-accent !text-navy-foreground" };
  const name = displayName(data?.profile);
  const initials = name.split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase() || "?";

  if (data?.profile?.blocked) return (
    <div className="grid min-h-screen place-items-center bg-background p-6 text-center">
      <div className="max-w-sm">
        <h1 className="figure-serif text-2xl">This account is blocked</h1>
        <p className="mt-3 text-sm text-muted-foreground">Access to the client area has been suspended. Please contact the bank.</p>
        <Button className="mt-6" onClick={signOut}>Sign out</Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background text-foreground print:h-auto">
      <aside className="no-print flex w-14 shrink-0 flex-col bg-navy text-navy-foreground md:w-64">
        <Link to="/" className="flex h-[72px] shrink-0 items-center border-b border-sidebar-border px-2.5 md:px-5">
          <span className="md:hidden"><Brand compact /></span><span className="hidden md:block"><Brand /></span>
        </Link>
        <nav className="flex flex-1 flex-col overflow-y-auto py-4">
          {LINKS.map(({ to, label, icon: I }) => (
            <Link key={to} to={to} className={navCls} activeProps={active} title={label}>
              <I className="h-4 w-4 shrink-0" strokeWidth={1.5} /><span className="hidden md:inline">{label}</span>
            </Link>
          ))}
          {data?.isAdmin && (
            <>
              <div className="eyebrow mt-6 hidden px-5 pb-2 text-gold md:block">Administration</div>
              <div className="mx-4 mt-6 border-t border-sidebar-border md:hidden" />
              {ADMIN_LINKS.map(({ to, label, icon: I }) => (
                <Link key={to} to={to} activeOptions={{ exact: true }} className={navCls} activeProps={active} title={label}>
                  <I className="h-4 w-4 shrink-0" strokeWidth={1.5} /><span className="hidden md:inline">{label}</span>
                  {!!pending?.[to] && <span className="num ml-auto hidden rounded-sm bg-gold px-1.5 text-[11px] font-semibold text-gold-foreground md:inline">{pending[to]}</span>}
                </Link>
              ))}
            </>
          )}
        </nav>
        <button onClick={signOut} className={`${navCls} border-t border-sidebar-border py-4`}><LogOut className="h-4 w-4 shrink-0" strokeWidth={1.5} /><span className="hidden md:inline">Sign out</span></button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print flex h-[72px] shrink-0 items-center justify-between gap-4 border-b bg-card px-5 md:px-8">
          <div className="min-w-0 text-sm text-muted-foreground"><span className="hidden sm:inline">Client area · </span><span className="num text-foreground">{data?.profile?.iban ?? ""}</span></div>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-3 rounded px-2 py-1.5 text-left hover:bg-muted">
              <span className="hidden text-right leading-tight sm:block"><span className="block text-sm font-medium">{name}</span></span>
              <Pill tone="gold">{TIER_LABEL[data?.profile?.tier ?? "silver"] ?? "Silver"}</Pill>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-xs font-semibold text-navy-foreground">{initials}</span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal"><div className="font-medium">{name}</div><div className="truncate text-xs text-muted-foreground">{data?.profile?.email}</div></DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link to="/settings">Settings</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link to="/documents">Documents</Link></DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={signOut}>Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="min-w-0 flex-1 overflow-auto p-5 md:p-10 print:overflow-visible print:p-0">{/* Pages wait for the profile so amounts never flash in the wrong currency. */}
          <div className="mx-auto max-w-6xl">{!isLoading && <Outlet />}</div></main>
      </div>
      {data?.profile?.must_change_password && <ForceChange />}
    </div>
  );
}

function ForceChange() {
  const [current, setCurrent] = useState("");
  const [pw, setPw] = useState("");
  const [open, setOpen] = useState(true);
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!current) { toast.error("Enter the temporary password you used to sign in"); return; }
    if (pw.length < 8) { toast.error("At least 8 characters"); return; }
    if (pw === current) { toast.error("Choose a new password different from the temporary one"); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw, current_password: current } as { password: string });
    if (error) { toast.error(error.message); setBusy(false); return; }
    const { error: flagError } = await supabase.rpc("clear_password_flag");
    setBusy(false);
    if (flagError) { toast.error("Password updated, but the confirmation could not be cleared. Please contact support."); return; }
    qc.invalidateQueries({ queryKey: ["account"] });
    toast.success("Password updated");
    setOpen(false);
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Choose a new password</DialogTitle>
          <DialogDescription>Enter the temporary password you used to sign in, then choose your own.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="temporary-password" className="text-sm font-medium">Temporary password</label>
            <Input id="temporary-password" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="replacement-password" className="text-sm font-medium">New password</label>
            <Input id="replacement-password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={pw} onChange={(e) => setPw(e.target.value)} />
          </div>
          <div className="flex gap-2"><Button type="button" variant="outline" className="flex-1" disabled={busy} onClick={() => setOpen(false)}>Later</Button><Button type="submit" className="flex-1" disabled={busy}>{busy ? "Saving…" : "Save password"}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
