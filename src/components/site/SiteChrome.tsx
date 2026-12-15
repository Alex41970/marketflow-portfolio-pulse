import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useBrand } from "@/lib/useBrand";
import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";

const NAV = [
  { to: "/private-banking", label: "Private Banking" },
  { to: "/virtual-cards", label: "Virtual Cards" },
  { to: "/fees", label: "Fees" },
  { to: "/security", label: "Security" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-sidebar-border bg-navy text-navy-foreground">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-6">
        <Link to="/" aria-label="Home"><Brand /></Link>
        <nav className="hidden gap-7 text-sm lg:flex" aria-label="Main">
          {NAV.map((n) => <Link key={n.to} to={n.to} className="text-navy-muted transition-colors hover:text-navy-foreground" activeProps={{ className: "!text-navy-foreground" }}>{n.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Button asChild variant="ghost" className="text-navy-foreground hover:bg-navy-accent hover:text-navy-foreground"><Link to="/auth">Log in</Link></Button>
          <Button asChild variant="gold"><Link to="/auth" search={{ mode: "signup" }}>Open an account</Link></Button>
        </div>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="space-y-1 border-t border-sidebar-border px-6 py-4 lg:hidden">
          {NAV.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block py-2 text-sm text-navy-muted">{n.label}</Link>)}
          <div className="flex gap-2 pt-3"><Button asChild variant="outline" className="flex-1 border-navy-muted bg-transparent text-navy-foreground"><Link to="/auth">Log in</Link></Button><Button asChild variant="gold" className="flex-1"><Link to="/auth" search={{ mode: "signup" }}>Open an account</Link></Button></div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const cols = {
    Banking: [["Private Banking", "/private-banking"], ["Virtual Cards", "/virtual-cards"], ["Fees", "/fees"]],
    "The bank": [["About", "/about"], ["Security", "/security"], ["Contact", "/contact"]],
    Support: [["Help centre", "/help"], ["Terms and Conditions", "/terms"], ["Privacy Notice", "/privacy"]],
  } as const;
  const b = useBrand();
  return (
    <footer className="bg-navy text-navy-muted">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div><Brand className="text-navy-foreground" /><p className="mt-5 max-w-xs font-serif text-lg italic text-navy-foreground">{b.tagline}</p></div>
        {Object.entries(cols).map(([h, ls]) => (
          <div key={h}>
            <div className="eyebrow text-gold">{h}</div>
            <ul className="mt-4 space-y-2.5 text-sm">{ls.map(([l, to]) => <li key={l}><Link to={to} className="hover:text-navy-foreground">{l}</Link></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-sidebar-border">
        <div className="mx-auto max-w-7xl space-y-3 px-6 py-8 text-xs leading-relaxed">
          <p className="whitespace-pre-line">{b.disclaimer}</p>
          <p>{b.copyright || `© ${new Date().getFullYear()} ${b.name}. All rights reserved.`}</p>
        </div>
      </div>
    </footer>
  );
}
