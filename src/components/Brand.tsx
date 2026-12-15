import { useBrand } from "@/lib/useBrand";

/** Monogram plus name; the descriptor sits beneath in small capitals. `truncate` keeps a long name on one line. */
export function Brand({ className = "", compact = false, truncate = false }: { className?: string; compact?: boolean; truncate?: boolean }) {
  const b = useBrand();
  const clip = truncate ? "truncate" : "";
  return (
    <span className={`inline-flex max-w-full items-center gap-3 ${className}`}>
      <span className="grid h-9 min-w-9 shrink-0 place-items-center border border-gold px-1.5 font-serif text-[13px] font-semibold tracking-wide text-gold">{b.mark}</span>
      {!compact && (
        <span className="min-w-0 leading-tight">
          <span className={`block font-serif text-[16px] font-medium tracking-tight ${clip}`}>{b.name}</span>
          {b.suffix && <span className={`block text-[10px] font-medium uppercase tracking-[0.2em] opacity-70 ${clip}`}>{b.suffix}</span>}
        </span>
      )}
    </span>
  );
}
