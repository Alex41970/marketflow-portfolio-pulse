import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { SitePage } from "@/components/site/SiteChrome";
import { Cta, Section } from "@/components/site/ui";
import { Faq, PlainHero } from "@/components/site/blocks";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/help")({
  head: () => pageHead("Help Center", "Answers on accounts, transfers, cards, term deposits, documents and passwords.", "/help"),
  component: Page,
});

type Entry = [category: string, question: string, answer: string];
const FAQ: Entry[] = [
  ["Accounts", "How do I open an account?", "Choose Open an account and complete the three steps: your personal details, your account type and base currency, and a password. Confirm your email address if asked, then sign in."],
  ["Accounts", "Which currencies can I hold?", "You choose one base currency when you register: US dollars, Panamanian balboas or euros. Your balances are shown in that currency and are not converted."],
  ["Accounts", "Where do I find my account identifier?", "It is shown at the top of your client area and under Accounts."],
  ["Accounts", "What is the difference between available and ledger balance?", "The ledger balance is what is booked on your account. The available balance deducts outgoing transfers that are waiting to be released."],
  ["Accounts", "What is my service tier?", "The bank assigns each client a tier: Silver, Gold, Platinum or Private. It is shown beside your name in the client area."],
  ["Transfers", "How do I add funds?", "Open Transfers, choose Add funds, and send the payment using the instructions shown. Then notify the bank on the same screen. Your account is credited once the payment is confirmed."],
  ["Transfers", "How do I send a wire?", "Open Transfers, choose Outgoing transfer, select or enter the beneficiary, and give the amount, reference and execution date."],
  ["Transfers", "Why is my wire marked Awaiting approval?", "Wires above 10,000 are held for approval. Your balance is debited when the bank releases the transfer."],
  ["Transfers", "What is a beneficiary?", "A payee you have saved so that you need not enter their details each time. Manage them under Beneficiaries."],
  ["Transfers", "Can a transfer be declined?", "Yes. An outgoing transfer is a request, and the bank may decline it. A declined transfer does not debit your account."],
  ["Term deposits", "How is interest calculated?", "Simple interest at the annual rate fixed on the day you open the deposit, for the full term, paid at maturity together with your principal."],
  ["Term deposits", "Can I close a deposit early?", "Yes. The principal is returned to your current account and the interest is forfeited."],
  ["Term deposits", "Where do I see the rates?", "Under Term Deposits in your client area. The rate for each term is shown before you confirm."],
  ["Cards", "How do I get a virtual card?", "Open Cards and choose New virtual card. You may hold up to three."],
  ["Cards", "How do I put money on a card?", "Choose Add money on the card, or use Transfers, Between my accounts. The transfer is immediate."],
  ["Cards", "What does freezing a card do?", "A frozen card cannot be funded or emptied until you unfreeze it."],
  ["Cards", "Are credit cards available?", "Not yet. Credit cards are in preparation and will appear under Cards."],
  ["Documents", "Which documents does the bank need?", "A passport, a utility bill and proof of residence. Upload each under Documents as a JPG, PNG, WebP or PDF of up to 10 MB."],
  ["Documents", "My document was rejected. What now?", "The reason is shown on the document. Upload a replacement and it returns to review."],
  ["Documents", "Who can see my documents?", "You and the bank's review team. Files are held in private storage."],
  ["Passwords", "I have forgotten my password.", "Choose Forgot password on the sign-in page to receive a reset link by email."],
  ["Passwords", "I was given a temporary password.", "Sign in with it and you will be asked to choose your own."],
  ["Passwords", "How do I change my password?", "Open Settings in your client area and choose a new one."],
];
const CATS = [...new Set(FAQ.map((f) => f[0]))];
const anchor = (c: string) => c.toLowerCase().replace(/\s+/g, "-");

function Page() {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const match = (f: Entry) => !term || `${f[1]} ${f[2]}`.toLowerCase().includes(term);
  const shown = CATS.map((c) => ({ c, items: FAQ.filter((f) => f[0] === c && match(f)) })).filter((g) => g.items.length);
  return (
    <SitePage>
      <PlainHero crumbs={[{ label: "Help center" }]} eyebrow="Help center" title="Answers for clients" lead="Guidance on your accounts, transfers, deposits, cards and documents.">
        <label className="relative block w-full max-w-xl">
          <span className="sr-only">Search the help center</span>
          <Search aria-hidden className="pointer-events-none absolute left-0 top-1/2 size-5 -translate-y-1/2 text-gold-ink" strokeWidth={1.25} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the help center" className="w-full border-b border-navy/30 bg-transparent py-4 pl-9 font-serif text-2xl text-navy outline-none transition-colors placeholder:text-ink-soft/60 focus:border-gold" />
        </label>
      </PlainHero>

      <Section tone="white">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <nav aria-label="Topics" className="lg:col-span-3">
            <div className="lg:sticky lg:top-32">
              <p className="label-caps text-gold-ink">Topics</p>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[15px] lg:block lg:space-y-3">
                {CATS.map((c) => {
                  const n = shown.find((g) => g.c === c)?.items.length ?? 0;
                  return <li key={c}><a href={`#${anchor(c)}`} className={n ? "text-navy transition-colors hover:text-primary" : "pointer-events-none text-ink-soft/50"}>{c} <span className="num text-xs text-ink-soft">{n}</span></a></li>;
                })}
              </ul>
            </div>
          </nav>
          <div className="space-y-16 lg:col-span-9">
            {shown.map(({ c, items }) => (
              <section key={c} id={anchor(c)} className="scroll-mt-32">
                <h2 className="headline mb-6 text-4xl">{c}</h2>
                <Faq items={items.map((f) => [f[1], f[2]])} />
              </section>
            ))}
            {shown.length === 0 && (
              <div role="status">
                <h2 className="headline text-4xl">No answers match your search</h2>
                <p className="mt-4 text-[17px] leading-[1.7] text-ink-soft">Try a shorter word, or write to the bank and we will answer you directly.</p>
              </div>
            )}
          </div>
        </div>
      </Section>

      <section className="bg-navy py-20 text-navy-foreground md:py-24">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col justify-between gap-8 px-6 md:flex-row md:items-center md:px-10">
          <div><h2 className="headline text-4xl md:text-5xl">Still need assistance?</h2><p className="mt-4 max-w-xl text-[17px] leading-[1.7] text-navy-muted">Write to the bank from the email address registered with us. Please do not include passwords or card details.</p></div>
          <Cta to="/contact" variant="gold" size="lg">Write to the bank</Cta>
        </div>
      </section>
    </SitePage>
  );
}
