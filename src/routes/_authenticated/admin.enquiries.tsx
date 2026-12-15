import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, Empty, PageTitle, Pill, dateLong } from "@/components/portal/Portal";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/admin/enquiries")({
  head: () => pageMeta("Enquiries", "Messages sent from the website contact form."),
  component: Enquiries,
});

function Enquiries() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["enquiries"], queryFn: async () => (await supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(500)).data ?? [] });
  async function toggle(id: string, handled: boolean) {
    const { error } = await supabase.from("contact_messages").update({ handled }).eq("id", id);
    if (error) return void toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["enquiries"] });
  }
  return (
    <div>
      <PageTitle title="Enquiries" sub="Messages sent from the contact form on the website." />
      <Card>
        {data.length === 0 ? <Empty>No enquiries yet.</Empty> : (
          <ul className="divide-y">
            {data.map((m) => (
              <li key={m.id} className="grid gap-3 p-5 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><span className="font-medium">{m.name}</span><a href={`mailto:${m.email}`} className="text-sm text-primary hover:underline">{m.email}</a><Pill tone={m.handled ? "good" : "wait"}>{m.handled ? "Handled" : "Open"}</Pill></div>
                  <div className="mt-1 text-xs text-muted-foreground">{dateLong(m.created_at)}{m.topic ? ` · ${m.topic}` : ""}</div>
                  <p className="mt-3 whitespace-pre-line break-words text-sm">{m.message}</p>
                </div>
                <Button size="sm" variant="outline" className="self-start" onClick={() => toggle(m.id, !m.handled)}>{m.handled ? "Reopen" : "Mark handled"}</Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
