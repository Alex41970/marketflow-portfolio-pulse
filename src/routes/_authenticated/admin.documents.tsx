import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, Empty, PageTitle, Pill, dateLong, fullName } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DOC_STATUS_LABEL, KYC_DOCS, docFileKind, docProblem } from "@/lib/kyc";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { pageMeta } from "@/lib/head";
import { useAccount } from "@/hooks/use-account";

export const Route = createFileRoute("/_authenticated/admin/documents")({
  validateSearch: (search: Record<string, unknown>): { status?: string; page?: number } => ({
    ...(typeof search["status"] === "string" ? { status: search["status"] } : {}),
    ...(typeof search["page"] === "number" && Number.isFinite(search["page"]) ? { page: search["page"] } : {}),
  }),
  head: () => pageMeta("Document review", "Approve or reject client verification documents."),
  component: DocReview,
});

const STATUSES = ["all", "under_review", "approved", "rejected"] as const;
const PAGE_SIZE = 50;

function DocReview() {
  const qc = useQueryClient();
  const { data: acct } = useAccount();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const status = STATUSES.find((s) => s === search.status) ?? "all";
  const page = Math.max(1, Math.floor(search.page ?? 1));
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<{ title: string; who: string; url?: string; kind?: "image" | "pdf" | "other"; name: string; problem?: string } | null>(null);
  const url = open?.url;
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const { data, isPending, isError, error, isFetching, refetch } = useQuery({
    queryKey: ["kyc-admin", acct?.user.id, status, page],
    enabled: !!acct?.isAdmin,
    queryFn: async () => {
      const start = (page - 1) * PAGE_SIZE;
      let offset = start;
      let count = 0;
      const d = [];
      while (d.length < PAGE_SIZE) {
        let query = supabase.from("kyc_documents").select("*", { count: "exact" })
          .order("created_at", { ascending: false }).order("id", { ascending: false })
          .range(offset, start + PAGE_SIZE - 1);
        if (status !== "all") query = query.eq("status", status);
        const result = await query;
        if (result.error) throw result.error;
        count = result.count ?? 0;
        if (!result.data.length) break;
        d.push(...result.data);
        offset += result.data.length;
        if (offset >= count) break;
      }
      const ids = [...new Set(d.map((x) => x.user_id))];
      const { data: u, error } = ids.length
        ? await supabase.from("profiles").select("id, first_name, last_name, email").in("id", ids)
        : { data: [], error: null };
      if (error) throw error;
      const by = Object.fromEntries((u ?? []).map((x) => [x.id, x]));
      return { rows: d.map((x) => ({ ...x, user: by[x.user_id] })), count };
    },
  });
  const rows = data?.rows ?? [];

  // The file is fetched with the admin's own session and shown on this page: no pop-up to be blocked, no link to expire.
  async function view(r: (typeof rows)[number]) {
    const title = KYC_DOCS.find((d) => d.type === r.doc_type)?.label ?? r.doc_type;
    const who = fullName(r.user) || r.user?.email || "Client";
    const name = `${who} - ${title}.${r.path.split(".").pop() ?? "bin"}`.replace(/[\\/:*?"<>|]/g, " ");
    setOpen({ title, who, name });
    const { data: file, error: e } = await supabase.storage.from("kyc-documents").download(r.path);
    if (e || !file) return setOpen({ title, who, name, problem: docProblem(e?.message) });
    setOpen({ title, who, name, url: URL.createObjectURL(file), kind: docFileKind(r.path, file.type) });
  }
  async function decide(id: string, approve: boolean) {
    if (!approve && !(notes[id] ?? "").trim()) return void toast.error("Give the client a reason for the rejection");
    const { error } = await supabase.rpc("review_kyc_document", { _id: id, _approve: approve, _note: notes[id] ?? "" });
    if (error) return void toast.error(error.message);
    toast.success(approve ? "Document approved" : "Document rejected");
    qc.invalidateQueries({ queryKey: ["kyc-admin"] }); qc.invalidateQueries({ queryKey: ["admin-pending-counts"] }); qc.invalidateQueries({ queryKey: ["kyc-docs"] });
  }

  return (
    <div>
      <PageTitle title="Document review" sub="Passport, utility bill and proof of residence submitted by clients."
        right={<div className="flex flex-wrap items-center gap-2"><div className="flex flex-wrap gap-1 rounded border bg-card p-1">{STATUSES.map((s) => <button key={s} aria-pressed={status === s} onClick={() => navigate({ search: { status: s, page: 1 } })} className={`rounded-sm px-3 py-1.5 text-xs font-medium ${status === s ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>{s === "all" ? "All" : DOC_STATUS_LABEL[s]}</button>)}</div><Button variant="outline" size="sm" disabled={isFetching} onClick={() => refetch()}>Refresh</Button></div>} />
      <Card>
        {isPending ? <Empty>Loading submitted documents…</Empty> : isError ? <div role="alert" className="p-6 text-sm"><p>Documents could not be loaded.</p><p className="mt-1 text-muted-foreground">{docProblem(error instanceof Error ? error.message : (error as { message?: string } | null)?.message).replace("The file could not be opened: ", "")}</p><Button variant="outline" className="mt-3" onClick={() => refetch()}>Try again</Button></div> : rows.length === 0 ? <Empty>{status === "all" ? "No documents have been submitted yet." : `No ${DOC_STATUS_LABEL[status]?.toLowerCase()} documents in this list. Select All to see every submission.`}</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className="py-3 pr-4 font-medium">Client</th><th className="py-3 pr-4 font-medium">Document</th><th className="py-3 pr-4 font-medium">Status</th><th className="px-5 py-3 font-medium">Decision</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t align-top">
                    <td className="py-3.5 pr-4"><div className="font-medium">{fullName(r.user) || "No name on file"}</div><div className="text-xs text-muted-foreground">{r.user?.email}</div></td>
                    <td className="py-3.5 pr-4"><div>{KYC_DOCS.find((d) => d.type === r.doc_type)?.label ?? r.doc_type}</div><Button variant="outline" size="sm" className="mt-1.5 h-7 text-xs" onClick={() => void view(r)}>View file</Button></td>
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
      {!isPending && !isError && <div className="mt-4 flex items-center justify-between gap-3 text-sm text-muted-foreground"><span>{data?.count ?? 0} {status === "all" ? "submitted" : DOC_STATUS_LABEL[status]?.toLowerCase()} document{data?.count === 1 ? "" : "s"}</span><div className="flex items-center gap-3"><Button variant="outline" size="sm" disabled={page === 1 || isFetching} onClick={() => navigate({ search: { status, page: page - 1 } })}>Previous</Button><span>Page {page}</span><Button variant="outline" size="sm" disabled={page * PAGE_SIZE >= (data?.count ?? 0) || isFetching} onClick={() => navigate({ search: { status, page: page + 1 } })}>Next</Button></div></div>}
      <Dialog open={!!open} onOpenChange={(o) => { if (!o) setOpen(null); }}>
        <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto">
          <DialogHeader><DialogTitle>{open?.title}</DialogTitle><DialogDescription>{open?.who}</DialogDescription></DialogHeader>
          {open?.problem ? <p role="alert" className="rounded border border-loss/30 bg-loss-soft p-4 text-sm text-loss">{open.problem}</p>
            : !open?.url ? <p className="py-16 text-center text-sm text-muted-foreground">Loading file…</p>
            : open.kind === "image" ? <img src={open.url} alt={`${open.title} submitted by ${open.who}`} className="mx-auto max-h-[70vh] w-auto max-w-full rounded border" />
            : open.kind === "pdf" ? <iframe src={open.url} title={`${open.title} submitted by ${open.who}`} className="h-[70vh] w-full rounded border" />
            : <p className="py-10 text-center text-sm text-muted-foreground">This file type cannot be shown here. Download it to view it.</p>}
          {open?.url && <div className="flex flex-wrap justify-end gap-2"><Button asChild variant="outline" size="sm"><a href={open.url} target="_blank" rel="noopener">Open in new tab</a></Button><Button asChild size="sm"><a href={open.url} download={open.name}>Download</a></Button></div>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
