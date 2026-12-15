import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ContentPage, Faq, Section, pageHead } from "@/components/site/Sections";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/help")({
  head: () => pageHead("Help centre", "Answers on accounts, transfers, cards, term deposits, documents and passwords.", "/help"),
  component: Page,
});

const FAQ: [string, string, string][] = [
  ["Accounts", "How do I open an account?", "Choose Open an account and complete the three steps: your personal details, your account type and base currency, and a password. Confirm your email address if asked, then sign in."],
  ["Accounts", "Which currencies can I hold?", "You choose one base currency when you register: US dollars, Panamanian balboas or euros. Your balances are shown in that currency and are not converted."],
  ["Accounts", "Where do I find my account identifier?", "It is shown at the top of your client area and under Accounts, Detail."],
  ["Accounts", "What is the difference between available and ledger balance?", "The ledger balance is what is booked on your account. The available balance deducts outgoing transfers that are waiting to be released."],
  ["Transfers", "How do I add funds?", "Open Transfers, choose Add funds, and send the payment using the instructions shown. Then notify the bank on the same screen. Your account is credited once the payment is confirmed."],
  ["Transfers", "How do I send a wire?", "Open Transfers, choose Outgoing transfer, select or enter the beneficiary, and give the amount, reference and execution date."],
  ["Transfers", "Why is my wire marked Awaiting approval?", "Wires above 10,000 are held for approval. Your balance is debited when the bank releases the transfer."],
  ["Transfers", "What is a beneficiary?", "A payee you have saved so that you need not enter their details each time. Manage them under Beneficiaries."],
  ["Cards", "How do I get a virtual card?", "Open Cards and choose New virtual card. You may hold up to three."],
  ["Cards", "How do I put money on a card?", "Choose Add money on the card, or use Transfers, Between my accounts. The transfer is immediate."],
  ["Cards", "What does freezing a card do?", "A frozen card cannot be funded or emptied until you unfreeze it."],
  ["Cards", "Are credit cards available?", "Not yet. Credit cards are in preparation and will appear under Cards."],
  ["Term deposits", "How is interest calculated?", "Simple interest at the annual rate fixed on the day you open the deposit, for the full term, paid at maturity together with your principal."],
  ["Term deposits", "Can I close a deposit early?", "Yes. The principal is returned to your current account and the interest is forfeited."],
  ["Documents", "Which documents does the bank need?", "A passport, a utility bill and proof of residence. Upload each under Documents as a JPG, PNG, WebP or PDF of up to 10 MB."],
  ["Documents", "My document was rejected. What now?", "The reason is shown on the document. Upload a replacement and it returns to review."],
  ["Passwords", "I have forgotten my password.", "Choose Forgot password on the sign-in page to receive a reset link by email."],
  ["Passwords", "I was given a temporary password.", "Sign in with it and you will be asked to choose your own."],
];
const CATS = [...new Set(FAQ.map((f) => f[0]))];

function Page() {
  const [q, setQ] = useState("");
  const match = (f: [string, string, string]) => !q.trim() || (f[1] + " " + f[2]).toLowerCase().includes(q.trim().toLowerCase());
  const any = FAQ.some(match);
  return (
    <ContentPage eyebrow="Help centre" title="Answers for clients" sub="Find guidance on your accounts, transfers, cards, deposits and documents." cta={false}>
      <Section>
        <div className="max-w-xl"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the help centre" aria-label="Search the help centre" className="h-11" /></div>
        <div className="mt-12 space-y-12">
          {CATS.map((c) => {
            const items = FAQ.filter((f) => f[0] === c && match(f));
            return items.length ? <div key={c}><h2 className="text-2xl font-semibold">{c}</h2><div className="mt-5"><Faq items={items.map((f) => [f[1], f[2]])} /></div></div> : null;
          })}
          {!any && <p className="text-sm text-muted-foreground">No answers match your search.</p>}
        </div>
        <p className="mt-12 text-sm text-muted-foreground">Still need assistance? <Link to="/contact" className="text-primary hover:underline">Write to the bank</Link>.</p>
      </Section>
    </ContentPage>
  );
}
