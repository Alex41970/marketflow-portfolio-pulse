import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/Legal";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/terms")({
  head: () => pageHead("Terms and Conditions", "The terms that apply to client accounts, transfers, cards and term deposits.", "/terms"),
  component: () => (
    <LegalPage
      title="Terms and Conditions" lead="The terms on which the bank opens and runs a client account."
      notice="The bank must supply its legal identity, licence details, contact details, governing law and final terms before accepting registrations from clients."
      sections={[
        { id: "account", title: "Your account", body: <><p>Provide accurate details and keep your password confidential. Each account has one base currency, chosen at registration: US dollars, Panamanian balboas or euros.</p><p>Accounts are opened subject to the bank's review of each application.</p></> },
        { id: "funds", title: "Incoming and outgoing funds", body: <><p>Incoming funds are credited once the bank has confirmed the payment.</p><p>Outgoing transfers are requests: your balance is debited when the bank releases the transfer, and the bank may decline a request. Transfers above 10,000 are held for approval before release.</p></> },
        { id: "cards", title: "Virtual cards", body: <p>A virtual card holds the balance you move onto it from your current account. You may move unused funds back at any time unless the card is frozen.</p> },
        { id: "deposits", title: "Term deposits", body: <><p>The rate is fixed on the day a deposit is opened. Interest is simple, calculated for the full term and paid at maturity.</p><p>Closing a deposit before maturity returns the principal without interest.</p></> },
        { id: "verification", title: "Verification", body: <p>The bank may ask for identity and residence documents and may restrict services until they are approved.</p> },
        { id: "charges", title: "Charges", body: <p>Charges are applied as set out in the schedule of charges published by the bank.</p> },
        { id: "final", title: "Final terms", body: <p>The bank must confirm charges, complaints procedures and any deposit protection arrangements in the final agreement.</p> },
      ]}
    />
  ),
});
