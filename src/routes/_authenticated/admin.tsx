import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useAccount } from "@/hooks/use-account";

export const Route = createFileRoute("/_authenticated/admin")({ component: AdminLayout });

function AdminLayout() {
  const { data: acct, isLoading } = useAccount();
  if (isLoading) return null;
  if (!acct?.isAdmin) return <div className="rounded border bg-card p-8 text-center text-sm text-muted-foreground">You do not have access to this page.</div>;
  return <Outlet />;
}
