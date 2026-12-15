import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useBrand, brandQueryKey } from "@/lib/useBrand";
import { Card, PageTitle } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { pageMeta } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/admin/branding")({
  head: () => pageMeta("Branding", "Edit the bank's name, monogram, tagline and footer."),
  component: Branding,
});

function Branding() {
  const b = useBrand();
  const qc = useQueryClient();
  const [f, setF] = useState(b);
  const [saving, setSaving] = useState(false);
  useEffect(() => { setF(b); }, [b.name, b.suffix, b.mark, b.tagline, b.disclaimer, b.copyright]); // eslint-disable-line react-hooks/exhaustive-deps

  async function save() {
    if (!f.name.trim()) { toast.error("The name is required"); return; }
    setSaving(true);
    const { error } = await supabase.from("site_settings").update({
      brand_name: f.name.trim(), brand_suffix: f.suffix.trim(), brand_mark: f.mark.trim().slice(0, 3) || f.name.trim().slice(0, 1),
      tagline: f.tagline, footer_text: f.disclaimer, copyright: f.copyright, updated_at: new Date().toISOString(),
    }).eq("id", 1);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    await qc.invalidateQueries({ queryKey: brandQueryKey });
    toast.success("Branding saved");
  }
  const set = (k: "name" | "suffix" | "mark" | "tagline" | "disclaimer" | "copyright") => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  return (
    <div>
      <PageTitle title="Branding" sub="Applies to the website header, the client area and the footer." />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card>
          <div className="space-y-5 p-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5"><Label htmlFor="br-name">Name</Label><Input id="br-name" value={f.name} onChange={set("name")} /></div>
              <div className="space-y-1.5"><Label htmlFor="br-suffix">Descriptor (optional)</Label><Input id="br-suffix" value={f.suffix} onChange={set("suffix")} /></div>
              <div className="space-y-1.5"><Label htmlFor="br-mark">Monogram (max 3)</Label><Input id="br-mark" maxLength={3} value={f.mark} onChange={set("mark")} /></div>
            </div>
            <div className="space-y-1.5"><Label htmlFor="br-tag">Tagline</Label><Input id="br-tag" value={f.tagline} onChange={set("tagline")} /></div>
            <div className="space-y-1.5"><Label htmlFor="br-foot">Footer text</Label><Textarea id="br-foot" rows={7} value={f.disclaimer} onChange={set("disclaimer")} /><p className="text-xs text-muted-foreground">Regulatory and legal wording goes here. Line breaks are kept.</p></div>
            <div className="space-y-1.5"><Label htmlFor="br-copy">Copyright line (leave empty for automatic)</Label><Input id="br-copy" value={f.copyright} onChange={set("copyright")} placeholder={`© ${f.name}. All rights reserved.`} /></div>
            <Button variant="gold" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save branding"}</Button>
          </div>
        </Card>
        <Card title="Preview" className="h-fit overflow-hidden">
          <div className="flex items-center gap-3 bg-navy p-5 text-navy-foreground">
            <span className="grid h-9 min-w-9 place-items-center border border-gold px-1.5 font-serif text-[13px] font-semibold text-gold">{f.mark || f.name[0]}</span>
            <span className="leading-tight"><span className="block font-serif text-[15px] font-semibold">{f.name}</span><span className="block text-[10px] uppercase tracking-[0.2em] opacity-70">{f.suffix}</span></span>
          </div>
          <div className="space-y-2 bg-navy px-5 pb-5 text-xs leading-relaxed text-navy-muted">
            <p>{f.tagline}</p>
            <p className="whitespace-pre-line">{f.disclaimer}</p>
            <p>{f.copyright || `© ${f.name}. All rights reserved.`}</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
