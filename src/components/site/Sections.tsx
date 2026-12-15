import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";

export function pageHead(title: string, description: string, path: string) {
  const t = `${title} — ${BRAND.name}`;
  return {
    meta: [
      { title: t },
      { name: "description", content: description },
      { property: "og:title", content: t },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: path }],
  };
}

export function ContentPage({ eyebrow, title, sub, children, cta = true }: { eyebrow: string; title: string; sub: string; children: ReactNode; cta?: boolean }) {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="bg-navy text-navy-foreground">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="eyebrow text-gold">{eyebrow}</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight md:text-5xl">{title}</h1>
          <div className="hairline-gold mt-6 w-24" />
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-navy-muted">{sub}</p>
        </div>
      </section>
      {children}
      {cta && <CtaBand />}
      <SiteFooter />
    </div>
  );
}

export function Section({ eyebrow, title, sub, children, muted }: { eyebrow?: string; title?: string; sub?: string; children: ReactNode; muted?: boolean }) {
  return (
    <section className={muted ? "border-y bg-card" : ""}>
      <div className="mx-auto max-w-7xl px-6 py-20">
        {eyebrow && <p className="eyebrow mb-3 text-gold">{eyebrow}</p>}
        {title && <h2 className="max-w-2xl text-3xl font-semibold">{title}</h2>}
        {sub && <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{sub}</p>}
        <div className={title || sub ? "mt-10" : ""}>{children}</div>
      </div>
    </section>
  );
}

export function FeatureGrid({ items, cols = 3 }: { items: { icon: LucideIcon; title: string; body: string }[]; cols?: 2 | 3 | 4 }) {
  const c = cols === 4 ? "lg:grid-cols-4" : cols === 2 ? "md:grid-cols-2" : "md:grid-cols-3";
  return (
    <div className={`grid gap-px overflow-hidden rounded border bg-border sm:grid-cols-2 ${c}`}>
      {items.map(({ icon: I, title, body }) => (
        <div key={title} className="bg-card p-8">
          <I className="h-6 w-6 text-primary" strokeWidth={1.25} />
          <h3 className="mt-5 font-serif text-xl font-semibold">{title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
        </div>
      ))}
    </div>
  );
}

export function Split({ title, body, bullets, visual, reverse }: { title: string; body: string; bullets?: string[]; visual: ReactNode; reverse?: boolean }) {
  return (
    <div className="grid items-center gap-12 md:grid-cols-2">
      <div className={reverse ? "md:order-2" : ""}>
        <h2 className="text-3xl font-semibold">{title}</h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">{body}</p>
        {bullets && <ul className="mt-6 divide-y border-y text-sm">{bullets.map((b) => <li key={b} className="py-3">{b}</li>)}</ul>}
      </div>
      <div>{visual}</div>
    </div>
  );
}

export function Steps({ items }: { items: { title: string; body: string }[] }) {
  return (
    <ol className="grid gap-px overflow-hidden rounded border bg-border md:grid-cols-3">
      {items.map((s, i) => (
        <li key={s.title} className="bg-card p-8">
          <div className="figure-serif text-3xl font-semibold text-gold">{String(i + 1).padStart(2, "0")}</div>
          <h3 className="mt-4 font-serif text-xl font-semibold">{s.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <Accordion type="single" collapsible className="divide-y rounded border bg-card px-6">
      {items.map(([q, a]) => (
        <AccordionItem key={q} value={q} className="border-0">
          <AccordionTrigger className="text-left">{q}</AccordionTrigger>
          <AccordionContent className="leading-relaxed text-muted-foreground">{a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function KeyValueTable({ head, rows, note }: { head: string[]; rows: string[][]; note?: string }) {
  return (
    <div>
      <div className="overflow-x-auto rounded border bg-card">
        <table className="w-full text-sm">
          <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr>{head.map((h, i) => <th key={h} className={`py-3.5 font-medium ${i === 0 ? "px-6" : "pr-6"} ${i === head.length - 1 && i > 0 ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r[0]} className="border-t">{r.map((c, i) => <td key={i} className={`py-4 ${i === 0 ? "px-6" : "pr-6 text-muted-foreground"} ${i === r.length - 1 && i > 0 ? "num text-right font-medium !text-foreground" : ""}`}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
      {note && <p className="mt-3 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

export function CtaBand() {
  return (
    <section className="bg-navy text-navy-foreground">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-16 md:flex-row md:items-center">
        <div><h2 className="text-3xl font-semibold">Open an account</h2><p className="mt-2 text-navy-muted">Registration takes three steps. Your banker completes the review.</p></div>
        <Button asChild size="lg" variant="gold"><Link to="/auth" search={{ mode: "signup" }}>Open an account</Link></Button>
      </div>
    </section>
  );
}

export function Photo({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} loading="lazy" width={1280} height={832} className="aspect-[16/10] w-full rounded border object-cover" />;
}
