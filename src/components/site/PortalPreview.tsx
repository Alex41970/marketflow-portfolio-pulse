import { Lock } from "lucide-react";
import { useBrand } from "@/lib/useBrand";
import { cn } from "@/lib/utils";

const ROWS = [
  ["Incoming wire", "Meridian Coffee Exports", "+ 42,500.00", true],
  ["Term deposit opened", "12 months", "− 50,000.00", false],
  ["Outgoing transfer", "Awaiting approval", "− 18,200.00", false],
  ["Interest at maturity", "6-month deposit", "+ 775.00", true],
] as const;

/** A drawn illustration of the client area. Figures are examples; it is hidden from screen readers and captioned by the caller. */
export function PortalPreview({ className, withCards = false }: { className?: string; withCards?: boolean }) {
  const b = useBrand();
  const menu = ["Overview", "Accounts", ...(withCards ? ["Cards"] : []), "Transfers", "Beneficiaries", "Statements", "Term Deposits", "Documents"];
  return (
    <div aria-hidden className={cn("overflow-hidden border border-line bg-card shadow-[0_40px_80px_-48px_color-mix(in_oklab,var(--navy)_70%,transparent)]", className)}>
      <div className="flex h-10 items-center gap-2 border-b border-line bg-sand px-4">
        <span className="size-2.5 rounded-full bg-line" /><span className="size-2.5 rounded-full bg-line" /><span className="size-2.5 rounded-full bg-line" />
        <span className="mx-auto flex h-6 w-1/2 max-w-xs items-center justify-center gap-1.5 bg-card text-[10px] text-ink-soft"><Lock className="size-2.5" />Secure client area</span>
      </div>
      <div className="grid text-navy md:grid-cols-[190px_minmax(0,1fr)]">
        <div className="hidden bg-navy px-5 py-6 text-navy-foreground md:block">
          <div className="flex items-center gap-2.5">
            <span className="grid h-7 shrink-0 place-items-center border border-gold px-1.5 font-serif text-[9px] tracking-wide text-gold">{b.mark}</span>
            <span className="truncate font-serif text-[12px]">{b.name}</span>
          </div>
          <ul className="mt-8 space-y-1 text-[12px]">
            {menu.map((m, i) => <li key={m} className={cn("px-3 py-2", i === 0 ? "bg-navy-accent text-navy-foreground" : "text-navy-muted")}>{m}</li>)}
          </ul>
        </div>
        <div className="p-5 md:p-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="label-caps text-[9px] text-gold-ink">Total balance</p>
              <p className="display num mt-2 text-[2rem] md:text-[2.6rem]">USD 248,310.00</p>
            </div>
            <span className="hidden border border-gold px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-gold-ink sm:block">GOLD</span>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-px bg-line text-[11px]">
            {[["Available", "180,110.00"], ["On term deposit", "50,000.00"], ["Awaiting release", "18,200.00"]].map(([k, v]) => (
              <div key={k} className="bg-card py-3 pr-3 first:pl-0 md:px-4">
                <p className="text-ink-soft">{k}</p>
                <p className="num mt-1 text-[13px] font-medium md:text-sm">{v}</p>
              </div>
            ))}
          </div>
          <svg viewBox="0 0 600 150" className="mt-6 h-28 w-full md:h-36" preserveAspectRatio="none">
            <defs>
              <linearGradient id="pp-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--primary)" stopOpacity="0.2" />
                <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[30, 70, 110].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="var(--line)" strokeWidth="1" />)}
            <path d="M0,118 C40,112 70,120 110,104 C150,88 180,96 220,84 C260,72 290,90 330,70 C370,50 400,62 440,46 C480,32 520,40 560,24 L600,18 L600,150 L0,150 Z" fill="url(#pp-fill)" />
            <path d="M0,118 C40,112 70,120 110,104 C150,88 180,96 220,84 C260,72 290,90 330,70 C370,50 400,62 440,46 C480,32 520,40 560,24 L600,18" fill="none" stroke="var(--primary)" strokeWidth="1.75" vectorEffect="non-scaling-stroke" />
          </svg>
          <p className="label-caps mt-6 text-[9px] text-ink-soft">Latest movements</p>
          <ul className="mt-2 text-[12px]">
            {ROWS.map(([what, who, amount, credit]) => (
              <li key={what} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-t border-line py-2.5">
                <span className="truncate">{what} <span className="text-ink-soft">· {who}</span></span>
                <span className={cn("num font-medium", credit ? "text-gain" : "text-navy")}>{amount}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
