import { createFileRoute } from "@tanstack/react-router";
import { ContentPage, Section, pageHead } from "@/components/site/Sections";

export const Route = createFileRoute("/terms")({
  head: () => pageHead("Terms and Conditions", "Client account terms.", "/terms"),
  component: () => <ContentPage eyebrow="Legal" title="Terms and Conditions" sub="Client account terms" cta={false}>
    <Section>
      <div className="max-w-3xl space-y-6 leading-relaxed text-muted-foreground">
        <p className="border-l-2 border-gold pl-4">Draft for the bank's review. The bank must supply its legal identity, licence details, contact details, governing law and final terms before accepting registrations from clients.</p>
        <h2 className="text-xl font-semibold text-foreground">Your account</h2><p>Provide accurate details and keep your password confidential. Each account has one base currency, chosen at registration: US dollars, Panamanian balboas or euros.</p>
        <h2 className="text-xl font-semibold text-foreground">Incoming and outgoing funds</h2><p>Incoming funds are credited once the bank has confirmed the payment. Outgoing transfers are requests: your balance is debited when the bank releases the transfer, and the bank may decline a request.</p>
        <h2 className="text-xl font-semibold text-foreground">Virtual cards</h2><p>A virtual card holds the balance you move onto it from your current account. You may move unused funds back at any time unless the card is frozen.</p>
        <h2 className="text-xl font-semibold text-foreground">Term deposits</h2><p>The rate is fixed on the day a deposit is opened. Interest is simple, calculated for the full term and paid at maturity. Closing a deposit before maturity returns the principal without interest.</p>
        <h2 className="text-xl font-semibold text-foreground">Verification</h2><p>The bank may ask for identity and residence documents and may restrict services until they are approved.</p>
        <h2 className="text-xl font-semibold text-foreground">Final terms</h2><p>The bank must confirm charges, complaints procedures and any deposit protection arrangements in the final agreement.</p>
      </div>
    </Section>
  </ContentPage>,
});
