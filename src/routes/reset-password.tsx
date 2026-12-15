import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — Panama Holdings Ventura" },
      { name: "description", content: "Choose a new password for your client area." },
      { property: "og:title", content: "Set a new password — Panama Holdings Ventura" },
      { property: "og:description", content: "Choose a new password for your client area." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    await supabase.rpc("clear_password_flag");
    toast.success("Password updated");
    navigate({ to: "/dashboard" });
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy p-6">
      <form onSubmit={submit} className="w-full max-w-md space-y-6 bg-paper p-8 text-navy md:p-12 [&_input]:h-11">
        <Brand />
        <h1 className="display pt-4 text-[2.5rem]">Set a new password</h1>
        <div className="space-y-1.5">
          <Label htmlFor="pw">New password</Label>
          <Input id="pw" type="password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} />
        </div>
        <Button variant="gold" className="h-12 w-full rounded-none tracking-[0.03em]" disabled={busy}>Update password</Button>
      </form>
    </div>
  );
}
