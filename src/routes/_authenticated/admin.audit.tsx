import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, PageTitle, displayName, fullName } from "@/components/portal/Portal";
import { fmt } from "@/lib/currency";
import { pageMeta } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/admin/audit")({
  head: () => pageMeta("Audit log", "Every administrative action."),
  component: Audit,
});

function Audit() {
  const { data } = useQuery({
    queryKey: ["audit-all"],
    queryFn: async () => {
      const [{ data: log }, { data: users }] = await Promise.all([
        supabase.from("admin_audit_log").select("*").order("created_at", { ascending: false }).limit(500),
        supabase.from("profiles").select("id, first_name, last_name, email, base_currency"),
      ]);
      const who = Object.fromEntries((users ?? []).map((u) => [u.id, u]));
      const cur = Object.fromEntries((users ?? []).map((u) => [u.id, u.base_currency]));
      return (log ?? []).map((l) => ({ ...l, admin: displayName(who[l.admin_id]) || "—", target: who[l.target_user_id] ? fullName(who[l.target_user_id]) || "No name on file" : "—", targetEmail: who[l.target_user_id]?.email ?? "", cur: cur[l.target_user_id] }));
    },
  });
  return (
    <><PageTitle title="Audit log" sub="Every administrative action, with author and reason." /><Card><div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead className="text-left text-[10px] uppercase text-muted-foreground"><tr><th className="px-3 py-2">Time</th><th>Admin</th><th>Client</th><th>Action</th><th>Amount</th><th className="pr-3">Reason</th></tr></thead>
        <tbody>
          {(data ?? []).map((a) => (
            <tr key={a.id} className="border-t">
              <td className="num px-3 py-2 text-muted-foreground">{new Date(a.created_at).toLocaleString("en-GB")}</td>
              <td>{a.admin}</td><td><div className="font-semibold">{a.target}</div>{a.targetEmail && <div className="text-muted-foreground">{a.targetEmail}</div>}</td><td className="capitalize">{a.action.replace(/_/g, " ")}</td>
              <td className={`num ${Number(a.amount) >= 0 ? "text-gain" : "text-loss"}`}>{a.amount != null ? fmt(Number(a.amount), a.cur) : ""}</td>
              <td className="pr-3 text-muted-foreground">{a.reason}</td>
            </tr>
          ))}
          {data?.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">No admin actions yet</td></tr>}
        </tbody>
      </table>
    </div></Card></>
  );
}
