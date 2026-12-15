import { Check, Clock, CreditCard, FileText, Snowflake } from "lucide-react";
import type { ReactNode } from "react";
import { useBrand } from "@/lib/useBrand";
import { cn } from "@/lib/utils";

/** Small drawn illustrations of client-area screens. Names and figures are examples; each is hidden from screen readers. */
function Frame({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div aria-hidden className={cn("border border-line bg-card p-6 text-navy shadow-[0_32px_64px_-44px_color-mix(in_oklab,var(--navy)_70%,transparent)] md:p-8", className)}>
      <p className="label-caps text-[10px] text-gold-ink">{title}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}
const Row = ({ k, v, strong }: { k: string; v: ReactNode; strong?: boolean }) => (
  <div className="flex items-baseline justify-between gap-6 border-t border-line py-3 text-[13px]">
    <span className="text-ink-soft">{k}</span><span className={cn("num text-right", strong && "font-medium")}>{v}</span>
  </div>
);
const Status = ({ children, tone }: { children: ReactNode; tone: "wait" | "ok" }) => (
  <span className={cn("inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium", tone === "ok" ? "bg-gain-soft text-gain" : "bg-warning text-warning-foreground")}>
    {tone === "ok" ? <Check className="size-3" /> : <Clock className="size-3" />}{children}
  </span>
);

export function TransferVignette() {
  return (
    <Frame title="Outgoing transfer">
      <p className="display num text-[2.4rem]">USD 18,200.00</p>
      <div className="mt-5">
        <Row k="Beneficiary" v="Andina Maritime Supplies S.A." strong />
        <Row k="Reference" v="Invoice 2291" />
        <Row k="Execution date" v="Today" />
        <Row k="Status" v={<Status tone="wait">Awaiting approval</Status>} />
        <Row k="Available after release" v="180,110.00" />
      </div>
    </Frame>
  );
}

export function CardVignette() {
  const b = useBrand();
  return (
    <Frame title="Cards">
      <div className="mx-auto flex aspect-[1.586] w-full max-w-sm flex-col justify-between bg-navy p-6 text-navy-foreground">
        <div className="flex items-start justify-between">
          <div><p className="font-serif text-sm">{b.name}</p><p className="label-caps mt-1.5 text-[9px] text-gold-soft">Virtual card</p></div>
          <CreditCard className="size-5 text-gold" strokeWidth={1.25} />
        </div>
        <div>
          <p className="num text-lg tracking-[0.16em]">•••• •••• •••• 4821</p>
          <div className="mt-3 flex justify-between text-[10px] uppercase tracking-[0.14em] text-navy-foreground/70"><span>Travel</span><span>Valid thru 12/29</span></div>
        </div>
      </div>
      <div className="mt-6">
        <Row k="Card balance" v="USD 2,500.00" strong />
        <Row k="Funded from" v="Current account" />
        <Row k="Freeze" v={<span className="inline-flex items-center gap-1.5 text-ink-soft"><Snowflake className="size-3" />Off</span>} />
      </div>
    </Frame>
  );
}

export function StatementVignette() {
  const rows = [["03", "Incoming wire", "+ 42,500.00"], ["09", "Outgoing transfer", "− 18,200.00"], ["14", "Term deposit opened", "− 50,000.00"], ["28", "Account maintenance", "− 25.00"]] as const;
  return (
    <Frame title="Statement">
      <div className="flex items-baseline justify-between"><p className="font-serif text-2xl">November</p><p className="text-[12px] text-ink-soft">Print · Export CSV</p></div>
      <div className="mt-4">
        {rows.map(([d, what, amt]) => (
          <div key={d} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] gap-4 border-t border-line py-3 text-[13px]">
            <span className="num text-ink-soft">{d}</span><span className="truncate">{what}</span><span className="num font-medium">{amt}</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-navy py-3 text-[13px] font-medium"><span>Closing balance</span><span className="num">248,310.00</span></div>
      </div>
    </Frame>
  );
}

export function DocumentVignette() {
  const docs = [["Passport", "ok", "Approved"], ["Utility bill", "ok", "Approved"], ["Proof of residence", "wait", "In review"]] as const;
  return (
    <Frame title="Documents">
      {docs.map(([name, tone, label]) => (
        <div key={name} className="flex items-center justify-between gap-4 border-t border-line py-4 text-[13px] first:border-t-0 first:pt-0">
          <span className="flex items-center gap-3"><FileText className="size-4 text-gold-ink" strokeWidth={1.25} />{name}</span>
          <Status tone={tone}>{label}</Status>
        </div>
      ))}
      <p className="border-t border-line pt-4 text-[12px] leading-relaxed text-ink-soft">JPG, PNG, WebP or PDF, up to 10 MB each. Visible to you and to the bank's review team.</p>
    </Frame>
  );
}

export function DepositVignette() {
  return (
    <Frame title="Term deposit">
      <p className="display num text-[2.4rem]">USD 50,000.00</p>
      <div className="mt-5">
        <Row k="Term" v="12 months" />
        <Row k="Rate, fixed" v="3.75%" />
        <Row k="Interest at maturity" v="1,875.00" strong />
        <Row k="Matures" v="14 November" />
      </div>
      <div className="mt-4 h-1 bg-sand"><div className="h-full w-1/3 bg-gold" /></div>
    </Frame>
  );
}
