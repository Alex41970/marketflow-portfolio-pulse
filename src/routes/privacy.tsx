import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/Legal";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/privacy")({
  head: () => pageHead("Privacy Notice", "How the bank handles registration and account information.", "/privacy"),
  component: () => (
    <LegalPage
      title="Privacy Notice" lead="What the bank collects when you register and bank with it, who can see it, and how to ask about it."
      notice="The bank must supply the data controller's legal identity and contact, legal bases, retention periods, service providers, international transfer details and applicable privacy rights before customer registration."
      sections={[
        { id: "collected", title: "Information collected", body: <><p>Registration collects account type, first and last name, email address, phone number, country of residence, tax residence and base currency, plus a record of terms acceptance.</p><p>Verification documents you upload (passport, utility bill, proof of residence) are stored privately. Passwords are handled by the authentication service and are not stored in your visible profile.</p></> },
        { id: "administration", title: "Account administration", body: <><p>Your details support account access and administration. Authorised bank staff can view client profiles, transfer requests, cards, deposits, verification documents and account records.</p><p>Transfer requests and saved beneficiaries contain the bank details you supply.</p></> },
        { id: "enquiries", title: "Enquiries", body: <p>A message sent through the contact form is stored with the name and email address you give, so that the bank's team can reply.</p> },
        { id: "security", title: "Access and security", body: <p>Clients can read their own account information. Administrative privileges are managed separately from registration information. Administrative balance adjustments are recorded in an audit log.</p> },
        { id: "requests", title: "Privacy requests", body: <p>The final notice must identify the operator's privacy contact and explain how to request access, correction, deletion and other applicable rights.</p> },
      ]}
    />
  ),
});
