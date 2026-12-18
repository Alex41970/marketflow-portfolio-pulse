import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, Empty, PageTitle, Pill } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { pageMeta } from "@/lib/head";
import { isPromoCodeShape, normalizePromoCode } from "@/lib/registration";

export const Route = createFileRoute("/_authenticated/admin/promo")({
  head: () => pageMeta("Promo codes", "Codes that allow a new client to register."),
  component: PromoCodes,
});

function PromoCodes() {
  const qc = useQueryClient();
  const codes = useQuery({
    queryKey: ["promo-codes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("promo_codes").select("*").order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      return data;
    },
  });
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const [uses, setUses] = useState("1");
  const [expires, setExpires] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ["promo-codes"] });
  const copy = (v: string) => { void navigator.clipboard.writeText(v); toast.success("Code copied"); };

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(uses);
    if (code.trim() && !isPromoCodeShape(code)) return void toast.error("Use 8 to 40 letters, digits or dashes, or leave the code empty to generate one");
    if (!Number.isInteger(n) || n < 1 || n > 100000) return void toast.error("Uses must be a whole number from 1 to 100000");
    setBusy(true);
    const { data, error } = await supabase.rpc("admin_create_promo_code", {
      _code: normalizePromoCode(code), _note: note, _max_uses: n,
      // End of the chosen day, local time.
      _expires_at: (expires ? new Date(`${expires}T23:59:59`).toISOString() : null) as unknown as string,
    });
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success(`Code ${data} created`);
    setCode(""); setNote(""); setUses("1"); setExpires("");
    refresh();
  }
  async function setActive(c: string, active: boolean) {
    const { error } = await supabase.rpc("admin_set_promo_active", { _code: c, _active: active });
    if (error) return void toast.error(error.message);
    toast.success(active ? "Code switched on" : "Code switched off");
    refresh();
  }

  const rows = codes.data ?? [];
  return (
    <div>
      <PageTitle title="Promo codes" sub="New clients can register only with one of these codes. Give each code to the person you invite." />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card title="Codes">
          {codes.isLoading ? <Empty>Loading…</Empty> : codes.isError ? <Empty>The codes could not be loaded. Reload the page to try again.</Empty> : rows.length === 0 ? <Empty>No codes yet. Until you create one, nobody can register.</Empty> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Code</th><th className="py-3 pr-4 font-medium">Note</th><th className="py-3 pr-4 font-medium">Used</th><th className="py-3 pr-4 font-medium">Expires</th><th className="py-3 pr-4 font-medium">Status</th><th className="px-5 py-3 font-medium">On</th></tr></thead>
                <tbody>
                  {rows.map((r) => {
                    const expired = !!r.expires_at && new Date(r.expires_at).getTime() <= Date.now();
                    const full = r.uses >= r.max_uses;
                    return (
                      <tr key={r.code} className="border-t">
                        <td className="px-5 py-3"><button type="button" onClick={() => copy(r.code)} className="num inline-flex items-center gap-2 font-semibold hover:text-primary" aria-label={`Copy code ${r.code}`}>{r.code}<Copy className="h-3.5 w-3.5 text-muted-foreground" /></button></td>
                        <td className="max-w-48 py-3 pr-4 break-words text-muted-foreground">{r.note ?? "—"}</td>
                        <td className="num py-3 pr-4">{r.uses} / {r.max_uses}</td>
                        <td className="num py-3 pr-4 text-muted-foreground">{r.expires_at ? new Date(r.expires_at).toLocaleDateString("en-GB") : "Never"}</td>
                        <td className="py-3 pr-4">{!r.active ? <Pill>Off</Pill> : expired ? <Pill tone="bad">Expired</Pill> : full ? <Pill tone="wait">Used up</Pill> : <Pill tone="good">Valid</Pill>}</td>
                        <td className="px-5 py-3"><Switch aria-label={`Code ${r.code} on`} checked={r.active} onCheckedChange={(v) => setActive(r.code, v)} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <Card title="Create a code" className="self-start">
          <form onSubmit={create} className="space-y-4 p-5">
            <div className="space-y-1.5"><Label htmlFor="p-code">Code</Label><Input id="p-code" autoComplete="off" maxLength={40} className="num uppercase" placeholder="Leave empty to generate" value={code} onChange={(e) => setCode(e.target.value)} /><p className="text-xs text-muted-foreground">Generated codes are 12 random characters, which cannot be guessed.</p></div>
            <div className="space-y-1.5"><Label htmlFor="p-note">Note (who it is for)</Label><Input id="p-note" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label htmlFor="p-uses">Registrations allowed</Label><Input id="p-uses" type="number" min="1" max="100000" value={uses} onChange={(e) => setUses(e.target.value)} /></div>
              <div className="space-y-1.5"><Label htmlFor="p-exp">Expires (optional)</Label><Input id="p-exp" type="date" value={expires} onChange={(e) => setExpires(e.target.value)} /></div>
            </div>
            <Button type="submit" disabled={busy}>{busy ? "Creating…" : "Create code"}</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
