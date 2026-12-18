/**
 * Site-level IP ban. Asks the database whether the visitor's address is blocked
 * (is_ip_blocked, callable with the publishable key) and remembers the answer briefly.
 * Fails open: if the database cannot be reached the visitor is let through, since the
 * database itself still refuses blocked addresses.
 */
const TTL_MS = 60_000;
const MAX_ENTRIES = 5000;
const seen = new Map<string, { blocked: boolean; at: number }>();

/** The visitor's address as set by the proxy in front of the server, never a value the visitor chose. */
export function clientIp(headers: Headers): string | null {
  const named = process.env["CLIENT_IP_HEADER"];
  if (named) return headers.get(named)?.trim() || null;
  // Nginx appends the real address last; earlier entries can be sent by the visitor.
  const forwarded = headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || headers.get("cf-connecting-ip")?.trim() || null;
}

export async function isIpBlocked(ip: string): Promise<boolean> {
  const now = Date.now();
  const hit = seen.get(ip);
  if (hit && now - hit.at < TTL_MS) return hit.blocked;
  const url = process.env["SUPABASE_URL"] ?? import.meta.env["VITE_SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return false;
  let blocked = false;
  try {
    const res = await fetch(`${url}/rest/v1/rpc/is_ip_blocked`, {
      method: "POST",
      headers: { apikey: key, "content-type": "application/json" },
      body: JSON.stringify({ _ip: ip }),
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return false;
    blocked = (await res.json()) === true;
  } catch {
    return false;
  }
  if (seen.size >= MAX_ENTRIES) seen.clear();
  seen.set(ip, { blocked, at: now });
  return blocked;
}
