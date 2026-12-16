import { Link, useRouterState } from "@tanstack/react-router";
import * as Nav from "@radix-ui/react-navigation-menu";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ChevronDown, Lock, Menu, Minus, Plus, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Brand } from "@/components/Brand";
import { taglineLines, useBrand } from "@/lib/useBrand";
import { IMG } from "@/lib/images";
import { cn } from "@/lib/utils";
import { FOOTER_COLUMNS, LEGAL_LINKS, NAV, type NavGroup } from "@/components/site/nav";
import { Container, LoginCta, OpenAccountCta, Photo, TextLink } from "@/components/site/ui";

/** Clock for Panama City (UTC−5 all year). Empty until the browser has loaded, so server and browser render the same. */
function usePanamaTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Panama", hour: "2-digit", minute: "2-digit" });
    const tick = () => setTime(f.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

function MegaPanel({ g }: { g: NavGroup }) {
  return (
    <Container className="grid grid-cols-12 gap-10 py-12">
      <div className="col-span-3 pr-4">
        <p className="label-caps text-gold-ink">{g.label}</p>
        <p className="lead-serif mt-5 text-[23px] text-navy">{g.intro}</p>
      </div>
      <ul className="col-span-6 grid grid-cols-2 content-start gap-x-10">
        {g.links.map((l) => (
          <li key={l.to} className="border-t border-line">
            <Nav.Link asChild>
              <Link to={l.to} className="group/ml block py-5">
                <span className="flex items-center justify-between gap-3 font-serif text-[19px] text-navy">
                  {l.label}
                  <ArrowRight aria-hidden className="size-4 -translate-x-2 text-gold-ink opacity-0 transition duration-300 group-hover/ml:translate-x-0 group-hover/ml:opacity-100" strokeWidth={1.5} />
                </span>
                <span className="mt-1 block text-[13px] leading-relaxed text-ink-soft">{l.desc}</span>
              </Link>
            </Nav.Link>
          </li>
        ))}
      </ul>
      {g.feature && (
        <Nav.Link asChild>
          <Link to={g.feature.to} className="group col-span-3 block">
            <Photo img={IMG[g.feature.img]} alt="" className="aspect-[4/3]" />
            <span className="label-caps mt-4 block text-gold-ink">{g.feature.label}</span>
            <span className="mt-2 block font-serif text-[19px] leading-snug text-navy">{g.feature.title}</span>
          </Link>
        </Nav.Link>
      )}
    </Container>
  );
}

function MobileMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [group, setGroup] = useState("");
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Content className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-navy text-navy-foreground data-[state=open]:animate-in data-[state=open]:fade-in-0 lg:hidden">
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <Dialog.Description className="sr-only">Site navigation</Dialog.Description>
          <div className="flex h-[72px] shrink-0 items-center justify-between px-6">
            <Link to="/" aria-label="Home"><Brand /></Link>
            <Dialog.Close aria-label="Close menu" className="-mr-2 grid size-11 place-items-center"><X strokeWidth={1.25} /></Dialog.Close>
          </div>
          <nav aria-label="Main" className="flex-1 px-6 pb-10 pt-2">
            {NAV.map((g) => g.links.length === 0 ? (
              <Link key={g.label} to={g.to} className="block border-t border-navy-foreground/15 py-5 font-serif text-[26px] font-light">{g.label}</Link>
            ) : (
              <div key={g.label} className="border-t border-navy-foreground/15">
                <button type="button" aria-expanded={group === g.label} onClick={() => setGroup(group === g.label ? "" : g.label)} className="flex w-full items-center justify-between py-5 text-left font-serif text-[26px] font-light">
                  {g.label}
                  {group === g.label ? <Minus className="size-5 text-gold" strokeWidth={1.25} /> : <Plus className="size-5 text-gold" strokeWidth={1.25} />}
                </button>
                {group === g.label && (
                  <ul className="space-y-4 pb-6">
                    {g.links.map((l) => <li key={l.to}><Link to={l.to} className="block text-[15px] text-navy-muted">{l.label}</Link></li>)}
                  </ul>
                )}
              </div>
            ))}
            <div className="flex gap-6 border-t border-navy-foreground/15 pt-6 text-sm text-navy-muted">
              <Link to="/help">Help center</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/fees">Fees</Link>
            </div>
          </nav>
          <div className="sticky bottom-0 grid grid-cols-2 gap-3 border-t border-navy-foreground/15 bg-navy p-6">
            <LoginCta>Log in</LoginCta>
            <OpenAccountCta arrow={false} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Site header. With `overlay` it sits transparent over a dark photograph until the page is scrolled. */
export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState("");
  const [mobile, setMobile] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const time = usePanamaTime();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setMobile(false); setOpen(""); }, [pathname]);

  const solid = !overlay || scrolled || open !== "";
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:text-navy">Skip to content</a>
      <header className={cn("fixed inset-x-0 top-0 z-40 transition-[background-color,color,transform,box-shadow] duration-500 ease-out", solid ? "bg-paper text-navy shadow-[0_1px_0_0_var(--line)]" : "text-navy-foreground", scrolled && "md:-translate-y-9")}>
        <div className={cn("hidden h-9 border-b text-xs transition-colors duration-500 md:block", solid ? "border-transparent bg-navy-deep text-navy-muted" : "border-navy-foreground/15 text-navy-foreground/75")}>
          <Container className="flex h-full items-center justify-between">
            <span className="flex items-center gap-2.5">
              <span aria-hidden className="size-1 rounded-full bg-gold" />
              Panama City, Republic of Panama
              {time && <span className="num text-navy-foreground/55">{time} local time</span>}
            </span>
            <nav aria-label="Client services" className="flex items-center gap-7">
              <Link to="/help" className="transition-colors hover:text-navy-foreground">Help center</Link>
              <Link to="/contact" className="transition-colors hover:text-navy-foreground">Contact</Link>
              <Link to="/auth" className="flex items-center gap-1.5 text-navy-foreground"><Lock aria-hidden className="size-3" strokeWidth={1.5} />Client login</Link>
            </nav>
          </Container>
        </div>
        <Container className="flex h-[72px] items-center justify-between gap-4 lg:h-20 xl:gap-6">
          <Link to="/" aria-label="Home" className="min-w-0"><Brand truncate /></Link>
          <Nav.Root value={open} onValueChange={setOpen} delayDuration={60} className="hidden lg:block" aria-label="Main">
            <Nav.List className="flex items-center whitespace-nowrap">
              {NAV.map((g) => {
                const direct = NAV.find((x) => x.links.length === 0 && x.to === pathname);
                const current = direct ? g === direct : g.links.some((l) => l.to === pathname);
                const item = cn(
                  "relative flex h-20 shrink-0 items-center gap-1.5 whitespace-nowrap px-3 text-sm tracking-[0.01em] outline-none after:absolute after:inset-x-3 after:bottom-[22px] xl:px-4 xl:after:inset-x-4 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100 data-[state=open]:after:scale-x-100",
                  current && "after:scale-x-100",
                );
                return g.links.length === 0 ? (
                  <Nav.Item key={g.label}>
                    <Nav.Link asChild><Link to={g.to} className={item}>{g.label}</Link></Nav.Link>
                  </Nav.Item>
                ) : (
                  <Nav.Item key={g.label} value={g.label}>
                    <Nav.Trigger className={cn(item, "group/tr")}>
                      {g.label}
                      <ChevronDown aria-hidden className="size-3.5 opacity-60 transition-transform duration-300 group-data-[state=open]/tr:rotate-180" strokeWidth={1.5} />
                    </Nav.Trigger>
                    <Nav.Content className="absolute left-0 top-0 w-full data-[motion^=from-]:animate-in data-[motion^=from-]:fade-in-0 data-[motion^=to-]:animate-out data-[motion^=to-]:fade-out-0">
                      <MegaPanel g={g} />
                    </Nav.Content>
                  </Nav.Item>
                );
              })}
            </Nav.List>
            <div className="absolute inset-x-0 top-full">
              <Nav.Viewport className="relative h-(--radix-navigation-menu-viewport-height) w-full overflow-hidden border-t border-line bg-paper text-navy shadow-[0_28px_48px_-32px_color-mix(in_oklab,var(--navy)_55%,transparent)] transition-[height] duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
            </div>
          </Nav.Root>
          <div className="hidden shrink-0 items-center gap-5 lg:flex xl:gap-7">
            <Link to="/auth" className="link-line whitespace-nowrap pb-0.5 text-sm">Log in</Link>
            <OpenAccountCta size="sm" variant={solid ? "navy" : "gold"} arrow={false} />
          </div>
          <button type="button" className="-mr-2 grid size-11 place-items-center lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu strokeWidth={1.25} /></button>
        </Container>
      </header>
      {!overlay && <div aria-hidden className="h-[72px] md:h-[108px] lg:h-[116px]" />}
      <MobileMenu open={mobile} onOpenChange={setMobile} />
    </>
  );
}

export function SiteFooter() {
  const b = useBrand();
  const time = usePanamaTime();
  return (
    <footer className="bg-navy-deep text-navy-muted">
      <Container className="grid gap-14 py-20 lg:grid-cols-[1fr_2.15fr] lg:gap-20 lg:py-24">
        <div>
          <Link to="/" aria-label="Home" className="inline-block text-navy-foreground"><Brand /></Link>
          <p className="display mt-10 text-[2rem] italic leading-[1.15] text-navy-foreground">{taglineLines(b.tagline).map((l) => <span key={l} className="block">{l}</span>)}</p>
          <div className="mt-10 space-y-1 text-sm">
            <p className="text-navy-foreground">Panama City, Republic of Panama</p>
            <p className="num">{time ? `${time} local time (UTC−5)` : "UTC−5, all year"}</p>
          </div>
          <TextLink to="/contact" dark className="mt-8">Write to the bank</TextLink>
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3 lg:grid-cols-5">
          {FOOTER_COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="label-caps text-gold-soft">{c.title}</p>
              <ul className="mt-6 space-y-3.5 text-sm">
                {c.links.map((l) => (
                  <li key={l.to + (l.hash ?? "")}>
                    <Link to={l.to} {...(l.hash ? { hash: l.hash } : {})} className="transition-colors hover:text-navy-foreground">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </Container>
      <div className="border-t border-navy-foreground/10">
        <Container className="py-10">
          <div className="flex flex-col gap-5 text-xs md:flex-row md:items-center md:justify-between">
            <ul className="flex flex-wrap gap-x-7 gap-y-2">
              {LEGAL_LINKS.map((l) => <li key={l.to}><Link to={l.to} className="transition-colors hover:text-navy-foreground">{l.label}</Link></li>)}
            </ul>
            <p>{b.copyright || `© ${new Date().getFullYear()} ${b.name}. All rights reserved.`}</p>
          </div>
          <p className="mt-8 max-w-4xl whitespace-pre-line text-xs leading-relaxed text-navy-muted/80">{b.disclaimer}</p>
        </Container>
      </div>
    </footer>
  );
}

/** Page frame for the public site: header, main content, footer. */
export function SitePage({ children, overlay = false }: { children: ReactNode; overlay?: boolean }) {
  return (
    <div className="min-h-screen bg-paper text-navy selection:bg-gold-soft selection:text-navy">
      <SiteHeader overlay={overlay} />
      <main id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}
