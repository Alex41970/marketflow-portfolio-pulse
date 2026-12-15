import { useBrand } from "@/lib/useBrand";

/** Monogram plus name; the descriptor sits beneath in small capitals. */
export function Brand({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const b = useBrand();
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span className="grid h-9 min-w-9 shrink-0 place-items-center border border-gold px-1.5 font-serif text-[13px] font-semibold tracking-wide text-gold">{b.mark}</span>
      {!compact && (
        <span className="leading-tight">
          <span className="block font-serif text-[15px] font-semibold tracking-tight">{b.name}</span>
          {b.suffix && <span className="block text-[10px] font-medium uppercase tracking-[0.2em] opacity-70">{b.suffix}</span>}
        </span>
      )}
    </span>
  );
}
