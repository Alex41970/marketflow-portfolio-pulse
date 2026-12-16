import { Link } from "@tanstack/react-router";
import * as Accordion from "@radix-ui/react-accordion";
import { ArrowRight, ArrowUpRight, Check, Plus } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { IMG, type Img } from "@/lib/images";
import type { Insight } from "@/lib/insights";
import type { SitePath } from "@/components/site/nav";
import { Container, Cta, Eyebrow, OpenAccountCta, Photo, Reveal, TextLink } from "@/components/site/ui";

type Dest = { to: SitePath; hash?: string };
const dest = (d: Dest) => (d.hash ? { to: d.to, hash: d.hash } : { to: d.to });

/* ------------------------------------------------------------------ heroes */

export type Crumb = { label: string; to?: SitePath };

function Crumbs({ items, dark }: { items: Crumb[]; dark?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-xs", dark ? "text-navy-foreground/70" : "text-ink-soft")}>
      <ol className="flex flex-wrap items-center gap-2.5">
        <li><Link to="/" className="transition-colors hover:text-gold">Home</Link></li>
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-2.5">
            <span aria-hidden className="h-px w-4 bg-current opacity-40" />
            {c.to ? <Link to={c.to} className="transition-colors hover:text-gold">{c.label}</Link>
              : i === items.length - 1 ? <span aria-current="page" className={dark ? "text-navy-foreground" : "text-navy"}>{c.label}</span>
              : <span>{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

type HeroProps = { eyebrow: string; title: ReactNode; lead: ReactNode; crumbs: Crumb[]; children?: ReactNode };

/** Full-width photograph behind the title. Use with `<SitePage overlay>`. */
export function ImageHero({ eyebrow, title, lead, crumbs, children, img, position }: HeroProps & { img: Img; position?: string }) {
  return (
    <section className="relative isolate flex min-h-[80svh] flex-col justify-end overflow-hidden bg-navy text-navy-foreground">
      <img src={img.src} alt="" width={img.w} height={img.h} fetchPriority="high" className={cn("animate-settle absolute inset-0 -z-20 size-full object-cover", position)} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-navy/75 via-navy/25 to-navy/90" />
      <Container className="pb-16 pt-44 md:pb-24 md:pt-56">
        <div className="animate-rise"><Crumbs items={crumbs} dark /></div>
        <Eyebrow dark className="animate-rise mt-10 [animation-delay:80ms]">{eyebrow}</Eyebrow>
        <h1 className="display animate-rise mt-6 max-w-5xl text-[2.9rem] text-balance [animation-delay:160ms] md:text-7xl lg:text-[5.25rem]">{title}</h1>
        <p className="animate-rise mt-8 max-w-2xl text-lg leading-relaxed text-navy-foreground/85 [animation-delay:260ms]">{lead}</p>
        {children && <div className="animate-rise mt-10 flex flex-wrap gap-4 [animation-delay:340ms]">{children}</div>}
      </Container>
    </section>
  );
}

/** Title beside a tall photograph, on paper. */
export function SplitHero({ eyebrow, title, lead, crumbs, children, img, alt }: HeroProps & { img: Img; alt: string }) {
  return (
    <section className="overflow-hidden bg-paper">
      <Container className="grid gap-12 pb-20 pt-10 lg:grid-cols-12 lg:gap-16 lg:pb-28 lg:pt-14">
        <div className="self-center lg:col-span-6 lg:py-10">
          <Crumbs items={crumbs} />
          <Eyebrow className="animate-rise mt-10">{eyebrow}</Eyebrow>
          <h1 className="display animate-rise mt-6 text-[2.9rem] text-balance [animation-delay:80ms] md:text-6xl lg:text-[4.5rem]">{title}</h1>
          <p className="animate-rise mt-8 max-w-xl text-lg leading-relaxed text-ink-soft [animation-delay:180ms]">{lead}</p>
          {children && <div className="animate-rise mt-10 flex flex-wrap gap-4 [animation-delay:260ms]">{children}</div>}
        </div>
        <div className="relative lg:col-span-6">
          <span aria-hidden className="absolute -bottom-5 -left-5 hidden h-44 w-44 border border-gold/70 lg:block" />
          <Photo img={img} alt={alt} priority className="relative aspect-[4/3] lg:aspect-[5/6]" imgClassName="animate-settle" />
        </div>
      </Container>
    </section>
  );
}

/** Title only, for reference pages. */
export function PlainHero({ eyebrow, title, lead, crumbs, children }: HeroProps) {
  return (
    <section className="border-b border-line bg-paper">
      <Container className="pb-16 pt-10 md:pb-20 lg:pt-14">
        <Crumbs items={crumbs} />
        <Eyebrow className="animate-rise mt-10">{eyebrow}</Eyebrow>
        <h1 className="display animate-rise mt-6 max-w-4xl text-[2.9rem] text-balance [animation-delay:80ms] md:text-6xl lg:text-[4.5rem]">{title}</h1>
        <p className="animate-rise mt-8 max-w-2xl text-lg leading-relaxed text-ink-soft [animation-delay:180ms]">{lead}</p>
        {children && <div className="animate-rise mt-10 flex flex-wrap gap-4 [animation-delay:260ms]">{children}</div>}
      </Container>
    </section>
  );
}

/* --------------------------------------------------------------- editorial */

/** A label on the left, a large serif statement on the right. */
export function Statement({ eyebrow, children, after }: { eyebrow: string; children: ReactNode; after?: ReactNode }) {
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-4"><Eyebrow>{eyebrow}</Eyebrow></div>
      <Reveal className="lg:col-span-8">
        <p className="lead-serif text-[1.65rem] text-pretty text-navy md:text-[2.35rem]">{children}</p>
        {after && <div className="mt-10">{after}</div>}
      </Reveal>
    </div>
  );
}

export function Figures({ items, dark, className }: { items: { value: string; label: string }[]; dark?: boolean; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-x-8 gap-y-10 lg:gap-x-0", items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4", className)}>
      {items.map((f, i) => (
        <Reveal key={f.label} delay={i * 90} className={cn("min-w-0 border-t pt-7 lg:border-l lg:border-t-0 lg:px-9 lg:pt-0 lg:first:border-l-0 lg:first:pl-0", dark ? "border-navy-foreground/20" : "border-line")}>
          <p className={cn("display whitespace-nowrap text-[2.75rem] sm:text-6xl md:text-7xl", dark ? "text-gold-soft" : "text-navy")}>{f.value}</p>
          <p className={cn("mt-4 max-w-[17rem] text-sm leading-relaxed", dark ? "text-navy-muted" : "text-ink-soft")}>{f.label}</p>
        </Reveal>
      ))}
    </div>
  );
}

export function HairlineList({ items, dark, className }: { items: ReactNode[]; dark?: boolean; className?: string }) {
  const line = dark ? "border-navy-foreground/15" : "border-line";
  return (
    <ul className={cn("border-t text-[15px] leading-relaxed", line, dark ? "text-navy-foreground/90" : "text-navy", className)}>
      {items.map((it, i) => (
        <li key={i} className={cn("flex gap-4 border-b py-4", line)}>
          <span aria-hidden className="mt-[0.72em] h-px w-4 shrink-0 bg-gold" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

/** Photograph beside a block of text; alternate `reverse` down a page. */
export function SplitFeature({ img, alt, eyebrow, title, body, bullets, reverse, tall, dark, children }: {
  img: Img; alt: string; eyebrow?: string; title: ReactNode; body: string | string[]; bullets?: ReactNode[]; reverse?: boolean; tall?: boolean; dark?: boolean; children?: ReactNode;
}) {
  const paras = Array.isArray(body) ? body : [body];
  return (
    <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
      <Reveal className={cn("group lg:col-span-6", reverse && "lg:order-2")}>
        <Photo img={img} alt={alt} className={tall ? "aspect-[4/5]" : "aspect-[4/3]"} />
      </Reveal>
      <Reveal delay={120} className="lg:col-span-6">
        {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
        <h2 className={cn("headline text-[2.1rem] text-balance md:text-[2.75rem]", eyebrow && "mt-6")}>{title}</h2>
        <div className={cn("mt-6 space-y-5 text-[17px] leading-[1.7]", dark ? "text-navy-muted" : "text-ink-soft")}>
          {paras.map((p) => <p key={p}>{p}</p>)}
        </div>
        {bullets && <HairlineList items={bullets} dark={dark ?? false} className="mt-8" />}
        {children && <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">{children}</div>}
      </Reveal>
    </div>
  );
}

/** Numbered list whose photograph follows the row under the pointer. */
export function IndexList({ items }: { items: (Dest & { title: string; body: string; img: Img })[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28 aspect-[4/5] overflow-hidden bg-sand">
          {items.map((it, i) => (
            <img key={it.title} src={it.img.src} alt="" width={it.img.w} height={it.img.h} loading="lazy" className={cn("absolute inset-0 size-full object-cover transition-opacity duration-700 ease-out", i === active ? "opacity-100" : "opacity-0")} />
          ))}
        </div>
      </div>
      <ol className="border-b border-line lg:col-span-7">
        {items.map((it, i) => (
          <li key={it.title} className="border-t border-line">
            <Link {...dest(it)} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-x-4 py-8 md:grid-cols-[4rem_minmax(0,1fr)_auto] md:py-10">
              <span className="num text-xs tracking-[0.2em] text-gold-ink">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="headline block text-[1.8rem] transition-colors duration-300 group-hover:text-primary md:text-[2.4rem]">{it.title}</span>
                <span className="mt-3 block max-w-xl text-[15px] leading-relaxed text-ink-soft">{it.body}</span>
              </span>
              <ArrowUpRight aria-hidden className="size-6 self-center text-gold-ink transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={1.25} />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Tall photographs with their caption laid over the foot of the picture. */
export function ImageTiles({ items }: { items: (Dest & { img: Img; label: string; title: string; body: string })[] }) {
  return (
    <div className={cn("grid gap-6", items.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3")}>
      {items.map((it, i) => (
        <Reveal key={it.title} delay={i * 110}>
          <Link {...dest(it)} className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden bg-navy p-7 text-navy-foreground md:aspect-[3/4] md:p-9">
            <img src={it.img.src} alt="" width={it.img.w} height={it.img.h} loading="lazy" className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-[1.05]" />
            <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-navy from-15% via-navy/70 via-50% to-navy/0" />
            <span className="label-caps text-gold-soft">{it.label}</span>
            <span className="headline mt-4 block text-[1.9rem] text-balance md:text-[2.1rem]">{it.title}</span>
            <span className="mt-3 block max-w-sm text-sm leading-relaxed text-navy-foreground/80">{it.body}</span>
            <span className="mt-7 flex items-center gap-2.5 text-sm font-medium">
              Read more <ArrowRight aria-hidden className="size-4 text-gold transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} />
            </span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

/** Photograph above, caption beneath. */
export function ImageCards({ items }: { items: (Dest & { img: Img; label: string; title: string; body: string })[] }) {
  return (
    <div className={cn("grid gap-x-8 gap-y-14", items.length === 2 ? "md:grid-cols-2" : items.length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3")}>
      {items.map((it, i) => (
        <Reveal key={it.title} delay={i * 100}>
          <Link {...dest(it)} className="group block">
            <Photo img={it.img} alt="" className="aspect-[4/3]" />
            <span className="label-caps mt-6 block text-gold-ink">{it.label}</span>
            <span className="mt-3 flex items-start justify-between gap-4">
              <span className="headline text-[1.6rem] text-balance">{it.title}</span>
              <ArrowUpRight aria-hidden className="mt-1.5 size-5 shrink-0 text-gold-ink transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.25} />
            </span>
            <span className="mt-3 block text-[15px] leading-relaxed text-ink-soft">{it.body}</span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

/** Short text columns under a hairline, for principles and features that need no picture. */
export function Columns({ items, dark, numbered }: { items: { title: string; body: string; label?: string }[]; dark?: boolean; numbered?: boolean }) {
  const cols = items.length === 2 ? "md:grid-cols-2" : items.length % 3 === 0 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4";
  return (
    <div className={cn("grid gap-x-10 gap-y-12", cols)}>
      {items.map((it, i) => (
        <Reveal key={it.title} delay={i * 80} className={cn("border-t pt-7", dark ? "border-navy-foreground/20" : "border-line")}>
          {(numbered || it.label) && <p className={cn("label-caps num", dark ? "text-gold-soft" : "text-gold-ink")}>{it.label ?? String(i + 1).padStart(2, "0")}</p>}
          <h3 className={cn("headline text-[1.6rem]", (numbered || it.label) && "mt-5")}>{it.title}</h3>
          <p className={cn("mt-3 text-[15px] leading-[1.7]", dark ? "text-navy-muted" : "text-ink-soft")}>{it.body}</p>
        </Reveal>
      ))}
    </div>
  );
}

export function Steps({ items, dark }: { items: { title: string; body: string }[]; dark?: boolean }) {
  return (
    <ol className="grid gap-12 md:grid-cols-3 md:gap-0">
      {items.map((s, i) => (
        <li key={s.title}>
          <Reveal delay={i * 120} className="md:pr-12">
            <div className="flex items-center gap-5">
              <span className={cn("display text-6xl md:text-7xl", dark ? "text-gold-soft" : "text-gold")}>{String(i + 1).padStart(2, "0")}</span>
              <span aria-hidden className={cn("h-px flex-1", dark ? "bg-navy-foreground/20" : "bg-line")} />
            </div>
            <h3 className="headline mt-7 text-[1.7rem]">{s.title}</h3>
            <p className={cn("mt-3 text-[15px] leading-[1.7]", dark ? "text-navy-muted" : "text-ink-soft")}>{s.body}</p>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

export function Checklist({ items }: { items: { title: string; body: string }[] }) {
  return (
    <ul className="border-t border-line">
      {items.map((it) => (
        <li key={it.title} className="flex gap-5 border-b border-line py-6">
          <span aria-hidden className="mt-1 grid size-7 shrink-0 place-items-center rounded-full border border-gold text-gold-ink"><Check className="size-3.5" strokeWidth={1.75} /></span>
          <div>
            <h3 className="font-serif text-xl">{it.title}</h3>
            <p className="mt-1.5 max-w-2xl text-[15px] leading-[1.7] text-ink-soft">{it.body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Two-column reference table: a term and what it means. */
export function SpecTable({ rows, className }: { rows: [string, ReactNode][]; className?: string }) {
  return (
    <dl className={cn("border-t border-line", className)}>
      {rows.map(([k, v]) => (
        <div key={k} className="grid gap-1.5 border-b border-line py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:gap-10">
          <dt className="font-serif text-[1.15rem] text-navy">{k}</dt>
          <dd className="text-[15px] leading-[1.7] text-ink-soft">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <Accordion.Root type="single" collapsible className="border-t border-line">
      {items.map(([q, a]) => (
        <Accordion.Item key={q} value={q} className="border-b border-line">
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-start justify-between gap-6 py-6 text-left font-serif text-xl text-navy transition-colors hover:text-primary md:text-[1.4rem]">
              {q}
              <Plus aria-hidden className="mt-1 size-5 shrink-0 text-gold-ink transition-transform duration-300 group-data-[state=open]:rotate-45" strokeWidth={1.25} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
            <p className="max-w-3xl pb-7 pr-10 text-[15px] leading-[1.75] text-ink-soft">{a}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}

/* ------------------------------------------------------------------- bands */

export function QuoteBand({ quote, cite, img = IMG.facade }: { quote: string; cite: string; img?: Img }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy py-28 text-navy-foreground md:py-40">
      <img src={img.src} alt="" width={img.w} height={img.h} loading="lazy" className="absolute inset-0 -z-20 size-full object-cover opacity-40" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-navy/65" />
      <Container narrow className="text-center">
        <Reveal>
          <span aria-hidden className="mx-auto block h-16 w-px bg-gold" />
          <blockquote className="display mt-10 text-4xl italic text-balance md:text-6xl">{quote}</blockquote>
          <p className="label-caps mt-10 text-gold-soft">{cite}</p>
        </Reveal>
      </Container>
    </section>
  );
}

/** Closing invitation used at the foot of most pages. */
export function CtaBand({ title = "Begin with a conversation.", body = "Registration takes three steps and a few minutes. Your banker completes the review and writes to you.", img = IMG.lobby }: { title?: string; body?: string; img?: Img }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy text-navy-foreground">
      <img src={img.src} alt="" width={img.w} height={img.h} loading="lazy" className="absolute inset-0 -z-20 size-full object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-navy via-navy/85 to-navy/40" />
      <Container className="py-24 md:py-32">
        <Reveal className="max-w-2xl">
          <Eyebrow dark>Become a client</Eyebrow>
          <h2 className="display mt-6 text-5xl text-balance md:text-[4rem]">{title}</h2>
          <p className="mt-6 max-w-xl text-[17px] leading-[1.7] text-navy-foreground/80">{body}</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <OpenAccountCta size="lg" />
            <Cta to="/contact" variant="light" size="lg" arrow={false}>Write to the bank</Cta>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/** Three onward links at the end of a page. */
export function Related({ items, title = "Continue" }: { items: (Dest & { label: string; title: string })[]; title?: string }) {
  return (
    <section className="bg-paper py-20 md:py-24">
      <Container>
        <Eyebrow>{title}</Eyebrow>
        <div className="mt-10 grid border-t border-line md:grid-cols-3">
          {items.map((it) => (
            <Link key={it.title} {...dest(it)} className="group flex flex-col justify-between gap-10 border-b border-line py-8 transition-colors duration-300 hover:bg-sand md:border-b-0 md:border-l md:px-9 md:py-10 md:first:border-l-0">
              <span className="label-caps text-gold-ink">{it.label}</span>
              <span className="flex items-end justify-between gap-4">
                <span className="headline text-[1.7rem] text-balance">{it.title}</span>
                <ArrowUpRight aria-hidden className="mb-1 size-5 shrink-0 text-gold-ink transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={1.25} />
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- insights */

export function InsightCard({ a, large }: { a: Insight; large?: boolean }) {
  return (
    <Link to="/insights/$slug" params={{ slug: a.slug }} className="group block">
      <Photo img={IMG[a.img]} alt="" className={large ? "aspect-[16/10]" : "aspect-[3/2]"} />
      <span className="label-caps mt-6 flex items-center gap-3 text-gold-ink">
        {a.category}
        <span aria-hidden className="h-px w-5 bg-gold" />
        <span className="text-ink-soft">{a.minutes} min read</span>
      </span>
      <span className={cn("headline mt-4 block text-balance transition-colors duration-300 group-hover:text-primary", large ? "text-[2.2rem] md:text-[2.75rem]" : "text-[1.6rem]")}>{a.title}</span>
      <span className={cn("mt-3 block leading-[1.7] text-ink-soft", large ? "max-w-2xl text-[17px]" : "text-[15px]")}>{a.summary}</span>
    </Link>
  );
}

/* ----------------------------------------------------------- in-page index */

/** Sticky index of the sections on a long page; marks the one in view. */
export function SubNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const ids = items.map((i) => i.id).join("|");
  useEffect(() => {
    const els = ids.split("|").map((id) => document.getElementById(id)).filter((e): e is HTMLElement => e !== null);
    // The section in view is the last one whose top has passed a line a third of the way down the screen.
    const on = () => {
      const line = window.innerHeight * 0.33;
      let current = els[0]?.id ?? "";
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      setActive(current);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [ids]);
  return (
    <div className="sticky top-[72px] z-30 border-y border-line bg-paper lg:top-20">
      <Container>
        <nav aria-label="On this page" className="-mx-6 flex gap-8 overflow-x-auto px-6 text-sm md:mx-0 md:px-0">
          {items.map((i) => (
            <a key={i.id} href={`#${i.id}`} aria-current={active === i.id ? "location" : undefined} className={cn("relative shrink-0 py-4 transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-300", active === i.id ? "text-navy after:scale-x-100" : "text-ink-soft after:scale-x-0 hover:text-navy")}>{i.label}</a>
          ))}
        </nav>
      </Container>
    </div>
  );
}

/** The regulator's mark, redrawn in the site's own ink so it sits natively on the page. */
export function RegulatorSeal({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 190"
      role="img"
      aria-label="Entidad regulada y supervisada por la Superintendencia de Bancos de Panamá"
      className={cn("text-navy", className)}
    >
      <rect x="1" y="1" width="218" height="188" rx="12" fill="none" stroke="currentColor" strokeOpacity="0.28" />
      <path d="M1 13a12 12 0 0 1 12-12h194a12 12 0 0 1 12 12v37H1Z" fill="currentColor" fillOpacity="0.05" />
      <line x1="1" y1="50" x2="219" y2="50" stroke="currentColor" strokeOpacity="0.28" />
      <text x="110" y="25" textAnchor="middle" fontFamily="inherit" fontSize="11.5" fontWeight="600" letterSpacing="0.1em" fill="currentColor">ENTIDAD REGULADA Y</text>
      <text x="110" y="41" textAnchor="middle" fontFamily="inherit" fontSize="11.5" fontWeight="600" letterSpacing="0.1em" fill="currentColor">SUPERVISADA POR</text>
      <rect x="86" y="66" width="48" height="48" rx="11" fill="none" stroke="currentColor" strokeOpacity="0.55" />
      <path d="M92 106C103 92 114 82 128 74" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <text x="110" y="99" textAnchor="middle" fontFamily="inherit" fontSize="19" fontStyle="italic" fontWeight="500" fill="currentColor">SBP</text>
      <text x="110" y="141" textAnchor="middle" fontFamily="inherit" fontSize="13.5" fill="currentColor">Superintendencia</text>
      <text x="110" y="159" textAnchor="middle" fontFamily="inherit" fontSize="13.5" fill="currentColor">de Bancos de Panamá</text>
    </svg>
  );
}

/** Slim band carrying the regulator's mark, shown at the foot of the home page. */
export function SupervisionBand() {
  return (
    <section className="border-t border-line bg-paper">
      <Container className="flex flex-col items-start gap-9 py-14 md:flex-row md:items-center md:gap-14 md:py-16">
        <RegulatorSeal className="w-48 shrink-0" />
        <div className="min-w-0">
          <Eyebrow>Supervision</Eyebrow>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
            The bank is regulated and supervised by the Superintendencia de Bancos de Panamá.
          </p>
        </div>
      </Container>
    </section>
  );
}

export { TextLink };
