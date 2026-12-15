import { createFileRoute } from "@tanstack/react-router";
import { ContentPage, Section, pageHead } from "@/components/site/Sections";

export const Route = createFileRoute("/privacy")({
  head: () => pageHead("Privacy Notice", "How the bank handles registration and account information.", "/privacy"),
  component: () => <ContentPage eyebrow="Legal" title="Privacy Notice" sub="Your account information" cta={false}>
    <Section>
      <div className="max-w-3xl space-y-6 leading-relaxed text-muted-foreground">
        <p className="border-l-2 border-gold pl-4">Draft for the bank's review. The bank must supply the data controller's legal identity and contact, legal bases, retention periods, service providers, international transfer details and applicable privacy rights before customer registration.</p>
        <h2 className="text-xl font-semibold text-foreground">Information collected</h2><p>Registration collects account type, first and last name, email address, phone number, country of residence, tax residence and base currency, plus a record of terms acceptance. Verification documents you upload (passport, utility bill, proof of residence) are stored privately. Passwords are handled by the authentication service and are not stored in your visible profile.</p>
        <h2 className="text-xl font-semibold text-foreground">Account administration</h2><p>Your details support account access and administration. Authorised bank staff can view client profiles, transfer requests, cards, deposits, verification documents and account records. Transfer requests and saved beneficiaries contain the bank details you supply.</p>
        <h2 className="text-xl font-semibold text-foreground">Access and security</h2><p>Clients can read their own account information. Administrative privileges are managed separately from registration information. Administrative balance adjustments are recorded in an audit log.</p>
        <h2 className="text-xl font-semibold text-foreground">Privacy requests</h2><p>The final notice must identify the operator's privacy contact and explain how to request access, correction, deletion and other applicable rights.</p>
      </div>
    </Section>
  </ContentPage>,
});