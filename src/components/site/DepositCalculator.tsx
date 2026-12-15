import * as Slider from "@radix-ui/react-slider";
import { useEffect, useState } from "react";
import { CURRENCIES, fmt, type Currency } from "@/lib/currency";
import { maturityInterest } from "@/lib/deposits";
import { cn } from "@/lib/utils";

const TENORS = [3, 6, 12, 24] as const;
const digits = (s: string) => Number(s.replace(/[^\d]/g, "").slice(0, 9)) || 0;

/**
 * Works out simple interest for a deposit the visitor describes. The rate is theirs to set:
 * the bank's rates are shown to clients and fixed on the day a deposit is opened.
 */
export function DepositCalculator({ className }: { className?: string }) {
  const [principal, setPrincipal] = useState(50_000);
  const [tenor, setTenor] = useState<(typeof TENORS)[number]>(12);
  const [rate, setRate] = useState(3.75);
  const [currency, setCurrency] = useState<Currency>("USD");
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);

  const interest = maturityInterest(principal, rate, tenor);
  const maturity = today && new Date(today.getFullYear(), today.getMonth() + tenor, today.getDate());
  const seg = (on: boolean) => cn("h-10 min-w-0 flex-1 whitespace-nowrap px-1 text-xs font-medium transition-colors duration-200 sm:text-[13px]", on ? "bg-gold text-navy" : "text-navy-foreground/75 hover:text-navy-foreground");

  return (
    <div className={cn("bg-navy p-7 text-navy-foreground md:p-10", className)}>
      <p className="label-caps text-gold-soft">Deposit calculator</p>
      <div className="mt-8 space-y-7">
        <div>
          <div className="flex items-end justify-between gap-4">
            <label htmlFor="dc-amount" className="text-sm text-navy-muted">Amount</label>
            <div role="group" aria-label="Currency" className="flex w-40 border border-navy-foreground/20">
              {CURRENCIES.map((c) => <button key={c} type="button" aria-pressed={currency === c} onClick={() => setCurrency(c)} className={cn(seg(currency === c), "h-8 text-xs")}>{c}</button>)}
            </div>
          </div>
          <input
            id="dc-amount" inputMode="numeric" autoComplete="off"
            value={principal ? principal.toLocaleString("en-US") : ""}
            onChange={(e) => setPrincipal(digits(e.target.value))}
            className="display num mt-3 w-full border-b border-navy-foreground/25 bg-transparent pb-2 text-[2.5rem] outline-none transition-colors placeholder:text-navy-foreground/30 focus:border-gold"
            placeholder="0"
          />
        </div>
        <div>
          <p id="dc-term" className="text-sm text-navy-muted">Term</p>
          <div role="group" aria-labelledby="dc-term" className="mt-3 flex border border-navy-foreground/20">
            {TENORS.map((t) => <button key={t} type="button" aria-pressed={tenor === t} onClick={() => setTenor(t)} className={seg(tenor === t)}>{t} months</button>)}
          </div>
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <p id="dc-rate" className="text-sm text-navy-muted">Annual rate</p>
            <p className="num font-serif text-2xl">{rate.toFixed(2)}%</p>
          </div>
          <Slider.Root value={[rate]} onValueChange={(v) => setRate(v[0] ?? rate)} min={0.5} max={8} step={0.05} aria-labelledby="dc-rate" className="relative mt-4 flex h-5 w-full touch-none select-none items-center">
            <Slider.Track className="relative h-px grow bg-navy-foreground/30"><Slider.Range className="absolute h-px bg-gold" /></Slider.Track>
            <Slider.Thumb aria-label="Annual rate" className="block size-4 rounded-full border border-gold bg-navy outline-none transition-transform hover:scale-125 focus-visible:ring-2 focus-visible:ring-gold" />
          </Slider.Root>
        </div>
      </div>
      <dl className="mt-10 border-t border-navy-foreground/20 pt-8" aria-live="polite">
        <dt className="text-sm text-navy-muted">Interest paid at maturity</dt>
        <dd className="display num mt-2 text-[2.75rem] text-gold-soft md:text-[3.25rem]">{fmt(interest, currency)}</dd>
        <div className="mt-6 grid grid-cols-2 gap-6 text-sm">
          <div><dt className="text-navy-muted">Returned to your account</dt><dd className="num mt-1 text-navy-foreground">{fmt(principal + interest, currency)}</dd></div>
          <div><dt className="text-navy-muted">Matures on</dt><dd className="num mt-1 text-navy-foreground">{maturity ? maturity.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "\u2014"}</dd></div>
        </div>
      </dl>
      <p className="mt-8 text-xs leading-relaxed text-navy-muted">An illustration, not an offer. Simple interest for the full term, paid with your principal at maturity. The rates on offer are shown in your client area and fixed on the day you subscribe.</p>
    </div>
  );
}
