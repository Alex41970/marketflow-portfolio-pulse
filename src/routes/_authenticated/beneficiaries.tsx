import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useBeneficiaries } from "@/hooks/use-account";
import { Card, Empty, PageTitle } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { pageMeta } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/beneficiaries")({
  head: () => pageMeta("Beneficiaries", "Saved payees for outgoing wires."),
  component: Beneficiaries,
});

type Form = { id?: string; name: string; iban: string; bank: string; swift: string; country: string };
const BLANK: Form = { name: "", iban: "", bank: "", swift: "", country: "" };
const FIELDS: [keyof Omit<Form, "id">, string, number][] = [["name", "Name", 120], ["iban", "IBAN", 42], ["bank", "Bank", 120], ["swift", "SWIFT / BIC", 11], ["country", "Country", 80]];

function Beneficiaries() {
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useBeneficiaries();
  const [edit, setEdit] = useState<Form | null>(null);
  const [del, setDel] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ["beneficiaries"] });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!edit) return;
    const row = { name: edit.name.trim(), iban: edit.iban.trim().toUpperCase(), bank: edit.bank.trim() || null, swift: edit.swift.trim().toUpperCase() || null, country: edit.country.trim() || null };
    if (!row.name) return void toast.error("Enter the beneficiary name");
    if (row.iban.length < 5) return void toast.error("Enter a valid IBAN");
    setBusy(true);
    const { error } = edit.id ? await supabase.from("beneficiaries").update(row).eq("id", edit.id) : await supabase.from("beneficiaries").insert(row);
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success(edit.id ? "Beneficiary updated" : "Beneficiary added");
    setEdit(null); refresh();
  }
  async function remove() {
    if (!del?.id) return;
    const { error } = await supabase.from("beneficiaries").delete().eq("id", del.id);
    if (error) return void toast.error(error.message);
    toast.success("Beneficiary removed"); setDel(null); refresh();
  }

  return (
    <div>
      <PageTitle title="Beneficiaries" sub="Payees you may select when sending a wire." right={<Button variant="gold" onClick={() => setEdit(BLANK)}><Plus />Add beneficiary</Button>} />
      <Card>
        {!isLoading && rows.length === 0 ? <Empty>No beneficiaries saved yet.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Name</th><th className="py-3 pr-4 font-medium">IBAN</th><th className="py-3 pr-4 font-medium">Bank</th><th className="py-3 pr-4 font-medium">Country</th><th className="px-5 py-3 text-right font-medium">Actions</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="px-5 py-3.5 font-medium">{r.name}</td>
                    <td className="num py-3.5 pr-4">{r.iban}</td>
                    <td className="py-3.5 pr-4 text-muted-foreground">{r.bank ?? "—"}{r.swift ? ` · ${r.swift}` : ""}</td>
                    <td className="py-3.5 pr-4 text-muted-foreground">{r.country ?? "—"}</td>
                    <td className="px-5 py-3.5"><div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" aria-label={`Edit ${r.name}`} onClick={() => setEdit({ id: r.id, name: r.name, iban: r.iban, bank: r.bank ?? "", swift: r.swift ?? "", country: r.country ?? "" })}><Pencil /></Button>
                      <Button size="icon" variant="ghost" aria-label={`Remove ${r.name}`} onClick={() => setDel({ ...BLANK, id: r.id, name: r.name })}><Trash2 /></Button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{edit?.id ? "Edit beneficiary" : "Add beneficiary"}</DialogTitle><DialogDescription>Check the IBAN carefully; the bank acts on the details you provide.</DialogDescription></DialogHeader>
          {edit && (
            <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map(([k, l, max]) => <div key={k} className={`space-y-1.5 ${k === "name" || k === "iban" ? "sm:col-span-2" : ""}`}><Label htmlFor={`b-${k}`}>{l}</Label><Input id={`b-${k}`} value={edit[k]} maxLength={max} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} /></div>)}
              <Button type="submit" variant="gold" disabled={busy} className="sm:col-span-2">Save beneficiary</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <AlertDialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Remove beneficiary</AlertDialogTitle><AlertDialogDescription>{del?.name} will be removed from your saved payees. Past transfers are not affected.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={remove}>Remove</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
