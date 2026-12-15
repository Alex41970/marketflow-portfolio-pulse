import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/hooks/use-account";
import { Card, PageTitle, TIER_LABEL, accountNo, dateLong, displayName } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CURRENCY_NAMES, type Currency } from "@/lib/currency";
import { pageMeta } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => pageMeta("Settings", "Profile details and password."),
  component: SettingsPage,
});

function SettingsPage() {
  const { data } = useAccount();
  const [pw, setPw] = useState("");
  const [cur, setCur] = useState("");
  const p = data?.profile;

  async function change(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) { toast.error("At least 8 characters"); return; }
    const { error } = await supabase.auth.updateUser({ password: pw, current_password: cur } as { password: string });
    if (error) { toast.error(error.message); return; }
    toast.success("Password changed");
    setPw(""); setCur("");
  }
  const c = (p?.base_currency ?? "USD") as Currency;
  const rows: [string, string][] = [
    ["Name", displayName(p) || "—"], ["Email", p?.email ?? ""], ["Phone", p?.phone ?? "—"],
    ["Country of residence", p?.country ?? "—"], ["Tax residence", p?.tax_residence ?? "—"],
    ["Client number", accountNo(data?.user.id)], ["IBAN", p?.iban ?? "—"],
    ["Account", `${p?.product === "numbered" ? "Numbered Account" : "Current Account"} · ${p?.account_type === "business" ? "Business" : "Personal"}`],
    ["Base currency", `${c} (${CURRENCY_NAMES[c]})`], ["Tier", TIER_LABEL[p?.tier ?? "silver"] ?? "Silver"],
    ["Client since", p ? dateLong(p.created_at) : ""],
  ];

  return (
    <div>
      <PageTitle title="Settings" sub="Your details as held by the bank. Contact your banker to amend them." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Profile">
          <dl className="divide-y">{rows.map(([l, v]) => <div key={l} className="flex justify-between gap-4 px-5 py-3 text-sm"><dt className="text-muted-foreground">{l}</dt><dd className="num break-words text-right font-medium">{v}</dd></div>)}</dl>
        </Card>
        <Card title="Change password" className="self-start">
          <form onSubmit={change} className="space-y-4 p-5">
            <div className="space-y-1.5"><Label htmlFor="cur-pw">Current password</Label><Input id="cur-pw" type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} /></div>
            <div className="space-y-1.5"><Label htmlFor="new-pw">New password</Label><Input id="new-pw" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
            <Button type="submit">Update password</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
