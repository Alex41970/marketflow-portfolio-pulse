import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAccount, useKycDocs } from "@/hooks/use-account";
import { Card, PageTitle, Pill, dateLong } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { DOC_STATUS_LABEL, KYC_DOCS, kycStatus, type KycDocType } from "@/lib/kyc";
import { pageMeta } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/documents")({
  head: () => pageMeta("Documents", "Identity and residence documents for verification."),
  component: Documents,
});

const TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX = 10 * 1024 * 1024;

function Documents() {
  const qc = useQueryClient();
  const { data: acct } = useAccount();
  const { data: docs = [] } = useKycDocs();
  const [busy, setBusy] = useState<string | null>(null);
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});
  const overall = kycStatus(docs);

  async function upload(type: KycDocType, file: File | undefined) {
    const uid = acct?.user.id;
    if (!file || !uid) return;
    if (!TYPES.includes(file.type)) return void toast.error("Upload a JPG, PNG, WebP or PDF file");
    if (file.size > MAX) return void toast.error("The file must be 10 MB or smaller");
    setBusy(type);
    const ext = (file.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
    const path = `${uid}/${type}-${Date.now()}.${ext}`;
    const up = await supabase.storage.from("kyc-documents").upload(path, file, { contentType: file.type });
    const { error } = up.error ? up : await supabase.rpc("submit_kyc_document", { _doc_type: type, _path: path });
    setBusy(null);
    if (error) return void toast.error(error.message);
    toast.success("Document received and under review");
    qc.invalidateQueries({ queryKey: ["kyc-docs"] });
  }

  return (
    <div>
      <PageTitle title="Documents" sub="The bank requires three documents to verify your identity and residence."
        right={<Pill tone={overall.key === "verified" ? "good" : overall.key === "action" ? "bad" : "wait"}>{overall.label}</Pill>} />
      <div className="grid gap-6 lg:grid-cols-3">
        {KYC_DOCS.map((d) => {
          const doc = docs.find((x) => x.doc_type === d.type);
          const status = doc?.status ?? "to_upload";
          return (
            <Card key={d.type}>
              <div className="flex h-full flex-col p-6">
                <div className="flex items-start justify-between gap-3"><h2 className="text-[1.45rem] font-normal">{d.label}</h2><Pill tone={status === "approved" ? "good" : status === "rejected" ? "bad" : status === "under_review" ? "wait" : "neutral"}>{DOC_STATUS_LABEL[status]}</Pill></div>
                <p className="mt-2 text-sm text-muted-foreground">{d.hint}</p>
                {doc && <p className="mt-3 text-xs text-muted-foreground">Submitted {dateLong(doc.created_at)}</p>}
                {status === "rejected" && doc?.note && <p className="mt-3 rounded border border-loss/30 bg-loss-soft p-3 text-sm text-loss">{doc.note}</p>}
                <div className="mt-auto pt-6">
                  <input ref={(el) => { inputs.current[d.type] = el; }} type="file" accept={TYPES.join(",")} className="hidden" aria-label={`${d.label} file`} onChange={(e) => { void upload(d.type, e.target.files?.[0]); e.target.value = ""; }} />
                  {status !== "approved" && <Button variant={status === "to_upload" || status === "rejected" ? "gold" : "outline"} disabled={busy === d.type} onClick={() => inputs.current[d.type]?.click()}><Upload />{busy === d.type ? "Uploading…" : status === "to_upload" ? "Upload" : "Replace file"}</Button>}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">Accepted formats: JPG, PNG, WebP or PDF, up to 10 MB. Files are stored privately and are visible only to you and the bank's review team.</p>
    </div>
  );
}
