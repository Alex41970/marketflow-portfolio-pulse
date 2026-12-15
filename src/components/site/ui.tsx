import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Img } from "@/lib/images";
import type { SitePath } from "@/components/site/nav";

type Cls = { className?: string | undefined };

export function Container({ children, className, narrow }: Cls & { children: ReactNode; narrow?: boolean }) {
  return <div className={cn("mx-auto w-full px-6 md:px-10", narrow ? "max-w-[900px]" : "max-w-[1320px]", className)}>{children}</div>;
}

const TONES = {
  paper: "bg-paper text-navy",
  white: "bg-card text-navy",
  sand: "bg-sand text-navy",
  navy: "bg-navy text-navy-foreground",
} as const;
export type Tone = keyof typeof TONES;

export function Section({ children, tone = "paper", className, id, tight }: Cls & { children: ReactNode; tone?: Tone; id?: string; tight?: boolean }) {
  return (
    <section {...(id ? { id } : {})} className={cn(TONES[tone], tight ? "py-16 md:py-20" : "py-20 md:py-28 lg:py-32", id && "scroll-mt-28", className)}>
      <Container>{children}</Container>
    </section>
  );
}

/** Small capitals label led by a short gold rule. */
export function Eyebrow({ children, dark, className }: Cls & { children: ReactNode; dark?: boolean | undefined }) {
  return (
    <p className={cn("label-caps flex items-center gap-3", dark ? "text-gold-soft" : "text-gold-ink", className)}>
      <span aria-hidden className="h-px w-8 shrink-0 bg-gold" />
      {children}
    </p>
  );
}

export function SectionHead({ eyebrow, title, lead, dark, className, wide }: Cls & { eyebrow?: string; title: ReactNode; lead?: ReactNode; dark?: boolean; wide?: boolean }) {
  return (
    <div className={cn(wide ? "max-w-4xl" : "max-w-3xl", className)}>
      {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
      <h2 className={cn("headline text-[2.1rem] text-balance md:text-5xl", eyebrow && "mt-6")}>{title}</h2>
      {lead && <p className={cn("mt-6 max-w-2xl text-[17px] leading-[1.7]", dark ? "text-navy-muted" : "text-ink-soft")}>{lead}</p>}
    </div>
  );
}

const BTN_BASE = "group/btn inline-flex shrink-0 items-center justify-center gap-3 whitespace-nowrap font-medium tracking-[0.03em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";
const BTN_VARIANT = {
  gold: "bg-gold text-navy hover:bg-gold-soft",
  navy: "bg-navy text-navy-foreground hover:bg-primary",
  outline: "border border-navy/30 text-navy hover:border-navy hover:bg-navy hover:text-navy-foreground",
  light: "border border-navy-foreground/45 text-navy-foreground hover:border-navy-foreground hover:bg-navy-foreground hover:text-navy",
} as const;
const BTN_SIZE = { sm: "h-10 px-5 text-[13px]", md: "h-12 px-7 text-[13px]", lg: "h-14 px-8 text-sm" } as const;
export type BtnVariant = keyof typeof BTN_VARIANT;
export type BtnSize = keyof typeof BTN_SIZE;
export const btn = (variant: BtnVariant = "gold", size: BtnSize = "md", className?: string) => cn(BTN_BASE, BTN_VARIANT[variant], BTN_SIZE[size], className);
const BtnArrow = () => <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover/btn:translate-x-1" strokeWidth={1.5} />;

type BtnProps = Cls & { children?: ReactNode; variant?: BtnVariant; size?: BtnSize; arrow?: boolean };

export function Cta({ to, children, variant, size, arrow = true, className }: BtnProps & { to: SitePath }) {
  return <Link to={to} className={btn(variant, size, className)}>{children}{arrow && <BtnArrow />}</Link>;
}
export function OpenAccountCta({ children = "Open an account", variant, size, arrow = true, className }: BtnProps) {
  return <Link to="/auth" search={{ mode: "signup" }} className={btn(variant, size, className)}>{children}{arrow && <BtnArrow />}</Link>;
}
export function LoginCta({ children = "Client login", variant = "light", size, arrow = false, className }: BtnProps) {
  return <Link to="/auth" className={btn(variant, size, className)}>{children}{arrow && <BtnArrow />}</Link>;
}

/** Understated text link: hairline underline and an arrow that moves on hover. */
export function TextLink({ to, children, dark, className }: Cls & { to: SitePath; children: ReactNode; dark?: boolean }) {
  return (
    <Link to={to} className={cn("group/tl inline-flex items-center gap-2.5 text-sm font-medium", dark ? "text-navy-foreground" : "text-navy", className)}>
      <span className={cn("border-b pb-1 transition-colors duration-300 group-hover/tl:border-gold", dark ? "border-navy-foreground/35" : "border-navy/30")}>{children}</span>
      <ArrowRight aria-hidden className="size-4 text-gold transition-transform duration-300 group-hover/tl:translate-x-1" strokeWidth={1.5} />
    </Link>
  );
}

/** Photograph with its space reserved; zooms a touch when a parent `group` is hovered. */
export function Photo({ img, alt, className, imgClassName, priority }: Cls & { img: Img; alt: string; imgClassName?: string; priority?: boolean }) {
  return (
    <div className={cn("overflow-hidden bg-sand", className)}>
      <img
        src={img.src} alt={alt} width={img.w} height={img.h} decoding="async"
        {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
        className={cn("size-full object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-[1.04]", imgClassName)}
      />
    </div>
  );
}

/** Fades content up as it scrolls into view. Content already on screen, or seen without scripts, stays visible. */
export function Reveal({ children, className, delay = 0 }: Cls & { children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) return;
    el.dataset["reveal"] = "pending";
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { el.dataset["reveal"] = "shown"; io.disconnect(); }
    }, { rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={cn("reveal", className)} {...(delay ? { style: { transitionDelay: `${delay}ms` } } : {})}>{children}</div>;
}
