import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useAccount() {
  return useQuery({
    queryKey: ["account"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const [{ data: profile }, { data: isAdmin }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", u.user.id).maybeSingle(),
        supabase.rpc("has_role", { _user_id: u.user.id, _role: "admin" }),
      ]);
      return { user: u.user, profile, isAdmin: !!isAdmin };
    },
  });
}

/** Queries below filter by the signed-in client so admins see only their own records in the client area. */
function useUid() { return useAccount().data?.user.id; }

export function useTransactions() {
  const uid = useUid();
  return useQuery({
    queryKey: ["transactions", uid], enabled: !!uid,
    queryFn: async () => (await supabase.from("transactions").select("*").eq("user_id", uid!).order("created_at", { ascending: false }).limit(1000)).data ?? [],
  });
}

export function useRequests() {
  const uid = useUid();
  return useQuery({
    queryKey: ["funding-mine", uid], enabled: !!uid,
    queryFn: async () => (await supabase.from("funding_requests").select("*").eq("user_id", uid!).order("created_at", { ascending: false })).data ?? [],
  });
}

export function useCards() {
  const uid = useUid();
  return useQuery({
    queryKey: ["cards", uid], enabled: !!uid,
    queryFn: async () => (await supabase.from("cards").select("*").eq("user_id", uid!).order("created_at")).data ?? [],
  });
}

export function useTermDeposits() {
  const uid = useUid();
  return useQuery({
    queryKey: ["term-deposits", uid], enabled: !!uid,
    queryFn: async () => (await supabase.from("term_deposits").select("*").eq("user_id", uid!).order("opened_at", { ascending: false })).data ?? [],
  });
}

export function useKycDocs() {
  const uid = useUid();
  return useQuery({
    queryKey: ["kyc-docs", uid], enabled: !!uid,
    queryFn: async () => (await supabase.from("kyc_documents").select("*").eq("user_id", uid!)).data ?? [],
  });
}

export function useBeneficiaries() {
  const uid = useUid();
  return useQuery({
    queryKey: ["beneficiaries", uid], enabled: !!uid,
    queryFn: async () => (await supabase.from("beneficiaries").select("*").order("name")).data ?? [],
  });
}

/** Balances every client page needs: ledger, pending outgoing, available, cards and deposits. */
export function useBalances() {
  const { data } = useAccount();
  const { data: reqs = [] } = useRequests();
  const { data: cards = [] } = useCards();
  const { data: deposits = [] } = useTermDeposits();
  const ledger = Number(data?.profile?.virtual_balance ?? 0);
  const pendingOut = reqs.filter((r) => r.kind === "withdrawal" && r.status === "pending").reduce((s, r) => s + Number(r.amount), 0);
  const onCards = cards.reduce((s, c) => s + Number(c.balance), 0);
  const inDeposits = deposits.filter((d) => d.status === "active").reduce((s, d) => s + Number(d.principal), 0);
  const promo = Number(data?.profile?.bonus ?? 0);
  return { ledger, pendingOut, available: Math.max(0, ledger - pendingOut), onCards, inDeposits, promo, total: ledger + onCards + inDeposits + promo };
}
