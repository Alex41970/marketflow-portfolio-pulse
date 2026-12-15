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
import { Switch } from "@/components/ui/switch";
import { pageMeta } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/admin/rates")({
  head: () => pageMeta("Deposit rates", "Term deposit rates offered to clients."),
  component: Rates,
});

function Rates() {
  const qc = useQueryClient();
  const { data: rates = [] } = useQuery({ queryKey: ["deposit-rates-all"], queryFn: async () => (await supabase.from("deposit_rates").select("*").order("tenor_months")).data ?? [] });
  const [tenor, setTenor] = useState("");
  const [rate, setRate] = useState("");
  const [edits, setEdits] = useState<Record<number, string>>({});
  const refresh = () => { qc.invalidateQueries({ queryKey: ["deposit-rates-all"] }); qc.invalidateQueries({ queryKey: ["deposit-rates"] }); };
  const done = (error: { message: string } | null, msg: string) => { if (error) toast.error(error.message); else { toast.success(msg); refresh(); } };
  const valid = (r: number) => Number.isFinite(r) && r >= 0 && r <= 50;

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const t = Number(tenor), r = Number(rate);
    if (!Number.isInteger(t) || t < 1 || t > 120) return void toast.error("Tenor must be 1 to 120 months");
    if (rate === "" || !valid(r)) return void toast.error("Rate must be between 0 and 50");
    done((await supabase.from("deposit_rates").upsert({ tenor_months: t, rate: r, active: true })).error, "Rate saved");
    setTenor(""); setRate("");
  }
  async function saveRate(t: number) {
    const r = Number(edits[t]);
    if (edits[t] === undefined || edits[t] === "" || !valid(r)) return void toast.error("Rate must be between 0 and 50");
    done((await supabase.from("deposit_rates").update({ rate: r }).eq("tenor_months", t)).error, "Rate updated");
    setEdits(({ [t]: _, ...rest }) => rest);
  }

  return (
    <div>
      <PageTitle title="Deposit rates" sub="Rates apply to new term deposits only. Deposits already open keep the rate they were opened at." />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card title="Published rates">
          {rates.length === 0 ? <Empty>No rates yet.</Empty> : (
            <table className="w-full text-sm">
              <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Tenor</th><th className="py-3 pr-4 font-medium">Annual rate (%)</th><th className="py-3 pr-4 font-medium">Offered</th><th className="px-5 py-3" /></tr></thead>
              <tbody>
                {rates.map((r) => (
                  <tr key={r.tenor_months} className="border-t">
                    <td className="px-5 py-3">{r.tenor_months} months</td>
                    <td className="py-3 pr-4"><div className="flex gap-2"><Input aria-label={`Rate for ${r.tenor_months} months`} type="number" step="0.01" min="0" className="h-8 w-24" value={edits[r.tenor_months] ?? String(r.rate)} onChange={(e) => setEdits({ ...edits, [r.tenor_months]: e.target.value })} />{edits[r.tenor_months] !== undefined && <Button size="sm" onClick={() => saveRate(r.tenor_months)}>Save</Button>}</div></td>
                    <td className="py-3 pr-4"><Switch aria-label={`Offer ${r.tenor_months} months`} checked={r.active} onCheckedChange={async (v) => done((await supabase.from("deposit_rates").update({ active: v }).eq("tenor_months", r.tenor_months)).error, v ? "Tenor offered" : "Tenor withdrawn")} /></td>
                    <td className="px-5 py-3 text-right"><Button size="icon" variant="ghost" aria-label={`Delete ${r.tenor_months} months`} onClick={async () => done((await supabase.from("deposit_rates").delete().eq("tenor_months", r.tenor_months)).error, "Rate removed")}><Trash2 /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <Card title="Add a tenor" className="self-start">
          <form onSubmit={add} className="space-y-4 p-5">
            <div className="space-y-1.5"><Label htmlFor="r-tenor">Tenor (months)</Label><Input id="r-tenor" type="number" min="1" max="120" value={tenor} onChange={(e) => setTenor(e.target.value)} /></div>
            <div className="space-y-1.5"><Label htmlFor="r-rate">Annual rate (%)</Label><Input id="r-rate" type="number" step="0.01" min="0" value={rate} onChange={(e) => setRate(e.target.value)} /></div>
            <Button type="submit">Save rate</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
