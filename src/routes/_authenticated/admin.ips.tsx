import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, Empty, PageTitle } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pageMeta } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/admin/ips")({
  head: () => pageMeta("Blocked IPs", "Addresses that cannot open the site."),
  component: BlockedIps,
});

function BlockedIps() {
  const qc = useQueryClient();
  const ips = useQuery({
    queryKey: ["blocked-ips"],
    queryFn: async () => {
      const { data, error } = await supabase.from("blocked_ips").select("*").order("created_at", { ascending: false }).limit(1000);
      if (error) throw error;
      return data;
    },
  });
  const [ip, setIp] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ["blocked-ips"] });

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!ip.trim()) return void toast.error("Enter an IP address");
    setBusy(true);
    const { error } = await supabase.rpc("admin_block_ip", { _ip: ip.trim(), _reason: reason });
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success("Address blocked");
    setIp(""); setReason("");
    refresh();
  }
  async function remove(v: string) {
    const { error } = await supabase.rpc("admin_unblock_ip", { _ip: v });
    if (error) return void toast.error(error.message);
    toast.success("Address unblocked");
    refresh();
  }

  const rows = ips.data ?? [];
  return (
    <div>
      <PageTitle title="Blocked IPs" sub="A blocked address cannot open the site or send requests. A new block can take up to a minute to apply." />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card title="Blocked addresses">
          {ips.isLoading ? <Empty>Loading…</Empty> : ips.isError ? <Empty>The list could not be loaded. Reload the page to try again.</Empty> : rows.length === 0 ? <Empty>No addresses are blocked.</Empty> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Address</th><th className="py-3 pr-4 font-medium">Reason</th><th className="py-3 pr-4 font-medium">Blocked on</th><th className="px-5 py-3" /></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.ip} className="border-t">
                      <td className="num px-5 py-3 font-semibold break-all">{r.ip}</td>
                      <td className="max-w-56 py-3 pr-4 break-words text-muted-foreground">{r.reason ?? "—"}</td>
                      <td className="num py-3 pr-4 text-muted-foreground">{new Date(r.created_at).toLocaleDateString("en-GB")}</td>
                      <td className="px-5 py-3 text-right"><Button size="icon" variant="ghost" aria-label={`Unblock ${r.ip}`} onClick={() => remove(r.ip)}><Trash2 /></Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <Card title="Block an address" className="self-start">
          <form onSubmit={add} className="space-y-4 p-5">
            <div className="space-y-1.5"><Label htmlFor="ip-addr">IP address</Label><Input id="ip-addr" autoComplete="off" className="num" placeholder="203.0.113.7" value={ip} onChange={(e) => setIp(e.target.value)} /></div>
            <div className="space-y-1.5"><Label htmlFor="ip-reason">Reason</Label><Input id="ip-reason" maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} /></div>
            <Button type="submit" disabled={busy}>{busy ? "Blocking…" : "Block address"}</Button>
            <p className="text-xs text-muted-foreground">A person can change address with a VPN, so use this for nuisance traffic. To stop a client for good, block the client instead.</p>
          </form>
        </Card>
      </div>
    </div>
  );
}
