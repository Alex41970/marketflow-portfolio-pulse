import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, Empty, PageTitle, Pill, dateLong, displayName } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DOC_STATUS_LABEL, KYC_DOCS } from "@/lib/kyc";
import { pageMeta } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/admin/documents")({
  head: () => pageMeta("Document review", "Approve or reject client verification documents."),
  component: DocReview,
});

const STATUSES = ["under_review", "approved", "rejected", "all"] as const;

function DocReview() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("under_review");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const { data = [] } = useQuery({
    queryKey: ["kyc-admin"],
    queryFn: async () => {
      const [{ data: d }, { data: u }] = await Promise.all([
        supabase.from("kyc_documents").select("*").order("created_at", { ascending: false }).limit(1000),
        supabase.from("profiles").select("id, username, first_name, last_name, email"),
      ]);
      const by = Object.fromEntries((u ?? []).map((x) => [x.id, x]));
      return (d ?? []).map((x) => ({ ...x, user: by[x.user_id] }));
    },
  });
  const rows = data.filter((r) => status === "all" || r.status === status);

  async function view(path: string) {
    const { data: s, error } = await supabase.storage.from("kyc-documents").createSignedUrl(path, 120);
    if (error || !s) return void toast.error(error?.message ?? "The file could not be opened");
    window.open(s.signedUrl, "_blank", "noopener");
  }
  async function decide(id: string, approve: boolean) {
    if (!approve && !(notes[id] ?? "").trim()) return void toast.error("Give the client a reason for the rejection");
    const { error } = await supabase.rpc("review_kyc_document", { _id: id, _approve: approve, _note: notes[id] ?? "" });
    if (error) return void toast.error(error.message);
    toast.success(approve ? "Document approved" : "Document rejected");
    qc.invalidateQueries({ queryKey: ["kyc-admin"] }); qc.invalidateQueries({ queryKey: ["admin-pending-counts"] });
  }

  return (
    <div>
      <PageTitle title="Document review" sub="Passport, utility bill and proof of residence submitted by clients."
        right={<div className="flex gap-1 rounded border bg-card p-1">{STATUSES.map((s) => <button key={s} onClick={() => setStatus(s)} className={`rounded-sm px-3 py-1.5 text-xs font-medium ${status === s ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>{s === "all" ? "All" : DOC_STATUS_LABEL[s]}</button>)}</div>} />
      <Card>
        {rows.length === 0 ? <Empty>No documents in this list.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Submitted</th><th className="py-3 pr-4 font-medium">Client</th><th className="py-3 pr-4 font-medium">Document</th><th className="py-3 pr-4 font-medium">Status</th><th className="px-5 py-3 font-medium">Decision</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t align-top">
                    <td className="num whitespace-nowrap px-5 py-3.5 text-muted-foreground">{dateLong(r.created_at)}</td>
                    <td className="py-3.5 pr-4"><div className="font-medium">{displayName(r.user) || "—"}</div><div className="text-xs text-muted-foreground">{r.user?.email}</div></td>
                    <td className="py-3.5 pr-4"><div>{KYC_DOCS.find((d) => d.type === r.doc_type)?.label ?? r.doc_type}</div><button onClick={() => view(r.path)} className="text-xs text-primary hover:underline">Open file</button></td>
                    <td className="py-3.5 pr-4"><Pill tone={r.status === "approved" ? "good" : r.status === "rejected" ? "bad" : "wait"}>{DOC_STATUS_LABEL[r.status]}</Pill>{r.note && <div className="mt-1 max-w-56 text-xs text-muted-foreground">{r.note}</div>}</td>
                    <td className="px-5 py-3.5">
                      {r.status === "under_review" ? (
                        <div className="flex min-w-56 flex-col gap-2">
                          <Input className="h-8 text-xs" placeholder="Note to client (required to reject)" value={notes[r.id] ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} />
                          <div className="flex gap-2"><Button size="sm" className="flex-1" onClick={() => decide(r.id, true)}>Approve</Button><Button size="sm" variant="outline" className="flex-1" onClick={() => decide(r.id, false)}>Reject</Button></div>
                        </div>
                      ) : <span className="text-xs text-muted-foreground">{r.reviewed_at ? dateLong(r.reviewed_at) : ""}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
