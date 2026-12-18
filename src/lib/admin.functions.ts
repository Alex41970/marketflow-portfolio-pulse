import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const setTemporaryPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ userId: z.string().uuid(), password: z.string().min(8).max(72) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      password: data.password,
    });
    if (error) throw new Error("Could not set password");
    await supabaseAdmin.from("profiles").update({ must_change_password: true }).eq("id", data.userId);
    await supabaseAdmin.from("admin_audit_log").insert({
      admin_id: context.userId,
      target_user_id: data.userId,
      action: "temp_password",
      reason: "Temporary password issued",
    });
    return { ok: true };
  });

/** Blocks or unblocks a client: the database refuses their actions and the sign-in is suspended. */
export const setClientBlocked = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ userId: z.string().uuid(), blocked: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    // admin_set_blocked checks the caller is an admin and that the target is not one.
    const { error } = await context.supabase.rpc("admin_set_blocked", { _target: data.userId, _blocked: data.blocked });
    if (error) throw new Error(error.message);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: banError } = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      ban_duration: data.blocked ? "876000h" : "none",
    });
    if (banError) console.error("[admin] sign-in suspension failed", banError.message);
    return { ok: true, signInSuspended: !banError };
  });

/** Permanently removes a client: files, records and sign-in. */
export const deleteClient = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ userId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Forbidden");
    if (data.userId === context.userId) throw new Error("Admin accounts cannot be deleted");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: roles } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", data.userId);
    if ((roles ?? []).some((r) => r.role === "admin")) throw new Error("Admin accounts cannot be deleted");

    // Records first (the database re-checks admin rights), then files, then the sign-in.
    const { error } = await context.supabase.rpc("admin_delete_client_data", { _target: data.userId });
    if (error) throw new Error(error.message);
    const bucket = supabaseAdmin.storage.from("kyc-documents");
    const { data: files } = await bucket.list(data.userId, { limit: 1000 });
    if (files?.length) await bucket.remove(files.map((f) => `${data.userId}/${f.name}`));
    const { error: delError } = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (delError) {
      console.error("[admin] sign-in removal failed", delError.message);
      throw new Error("The client's records were removed and the account is blocked, but the sign-in could not be deleted. Try again.");
    }
    return { ok: true };
  });
