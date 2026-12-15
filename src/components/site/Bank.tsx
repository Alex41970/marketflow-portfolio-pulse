import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/** Schedule of charges shown on the home and fees pages. */
export const FEES: string[][] = [
  ["Account opening", "Current and numbered accounts", "No charge"],
  ["Account maintenance", "Per month, per account", "USD 25"],
  ["Incoming wire", "Any currency", "No charge"],
  ["Outgoing wire", "Per transfer", "USD 35"],
  ["Internal transfer", "Between your account and your cards", "No charge"],
  ["Virtual card", "Issuance and monthly use", "No charge"],
  ["Term deposit", "Subscription and redemption at maturity", "No charge"],
  ["Term deposit, early closure", "Before the maturity date", "Interest forfeited"],
];

/** Stores the message for the bank's team; shown under Admin, Enquiries. */
export function ContactForm({ topics = ["Opening an account", "Private banking", "Virtual cards", "Existing client"] }: { topics?: string[] }) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [topic, setTopic] = useState(topics[0] ?? "");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const row = { name: String(fd.get("name") ?? "").trim(), email: String(fd.get("email") ?? "").trim(), topic, message: String(fd.get("message") ?? "").trim() };
    if (!row.name || !row.message || !/^\S+@\S+\.\S+$/.test(row.email)) return void toast.error("Enter your name, a valid email address and a message");
    setBusy(true);
    const { error } = await supabase.from("contact_messages").insert(row);
    setBusy(false);
    if (error) return void toast.error("Your message could not be sent. Please try again.");
    setSent(true);
  }

  if (sent) return <div role="status" className="rounded border bg-card p-10"><h3 className="font-serif text-2xl font-semibold">Message received</h3><p className="mt-3 text-sm text-muted-foreground">Thank you. A member of the bank's team will reply to the address you provided.</p></div>;
  return (
    <form onSubmit={submit} className="space-y-5 rounded border bg-card p-8">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-1.5"><Label htmlFor="c-name">Name</Label><Input id="c-name" name="name" required maxLength={120} autoComplete="name" /></div>
        <div className="space-y-1.5"><Label htmlFor="c-email">Email address</Label><Input id="c-email" name="email" type="email" required maxLength={255} autoComplete="email" /></div>
      </div>
      <div className="space-y-1.5"><Label>Subject</Label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Subject">{topics.map((t) => <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={`rounded-sm border px-3 py-1.5 text-xs font-medium ${topic === t ? "border-primary bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted"}`}>{t}</button>)}</div>
      </div>
      <div className="space-y-1.5"><Label htmlFor="c-message">Message</Label><Textarea id="c-message" name="message" required rows={5} maxLength={2000} /></div>
      <Button type="submit" variant="gold" disabled={busy}>{busy ? "Sending…" : "Send message"}</Button>
    </form>
  );
}
