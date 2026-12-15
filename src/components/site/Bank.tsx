import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { btn } from "@/components/site/ui";
import { cn } from "@/lib/utils";

/** Schedule of charges shown on the fees page: service, basis, charge. */
export const FEE_GROUPS: { title: string; rows: [string, string, string][] }[] = [
  { title: "Accounts", rows: [
    ["Account opening", "Current and numbered accounts", "No charge"],
    ["Account maintenance", "Per month, per account", "USD 25"],
  ] },
  { title: "Transfers", rows: [
    ["Incoming wire", "Any currency", "No charge"],
    ["Outgoing wire", "Per transfer", "USD 35"],
    ["Internal transfer", "Between your account and your cards", "No charge"],
  ] },
  { title: "Term deposits", rows: [
    ["Subscription and redemption", "At maturity", "No charge"],
    ["Early closure", "Before the maturity date", "Interest forfeited"],
  ] },
  { title: "Cards", rows: [
    ["Virtual card", "Issuance and monthly use", "No charge"],
  ] },
];

const FIELD = "mt-2 w-full border-b border-navy/25 bg-transparent pb-3 pt-1 text-[17px] text-navy outline-none transition-colors placeholder:text-ink-soft/60 focus:border-gold";
const LABEL = "label-caps text-ink-soft";

/** Stores the message for the bank's team; shown under Admin, Enquiries. */
export function ContactForm({ topics = ["Opening an account", "Private banking", "Term deposits", "Existing client"] }: { topics?: string[] }) {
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

  if (sent) {
    return (
      <div role="status" className="border-t border-gold pt-10">
        <h3 className="headline text-4xl">Message received</h3>
        <p className="mt-5 max-w-md text-[17px] leading-[1.7] text-ink-soft">Thank you. A member of the bank's team will reply to the address you provided.</p>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="space-y-10">
      <div className="grid gap-10 md:grid-cols-2">
        <div><label htmlFor="c-name" className={LABEL}>Name</label><input id="c-name" name="name" required maxLength={120} autoComplete="name" className={FIELD} /></div>
        <div><label htmlFor="c-email" className={LABEL}>Email address</label><input id="c-email" name="email" type="email" required maxLength={255} autoComplete="email" className={FIELD} /></div>
      </div>
      <div>
        <p id="c-subject" className={LABEL}>Subject</p>
        <div className="mt-4 flex flex-wrap gap-2.5" role="group" aria-labelledby="c-subject">
          {topics.map((t) => (
            <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={cn("h-10 border px-4 text-[13px] font-medium transition-colors duration-200", topic === t ? "border-navy bg-navy text-navy-foreground" : "border-navy/25 text-navy hover:border-navy")}>{t}</button>
          ))}
        </div>
      </div>
      <div><label htmlFor="c-message" className={LABEL}>Message</label><textarea id="c-message" name="message" required rows={5} maxLength={2000} className={cn(FIELD, "resize-y leading-relaxed")} /></div>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <button type="submit" disabled={busy} className={btn("navy", "lg", "disabled:opacity-60")}>{busy ? "Sending…" : "Send message"}</button>
        <p className="max-w-xs text-xs leading-relaxed text-ink-soft">Please do not include passwords or card details in your message.</p>
      </div>
    </form>
  );
}
