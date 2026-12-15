import { createFileRoute } from "@tanstack/react-router";
import { ContentPage, KeyValueTable, Section, pageHead } from "@/components/site/Sections";
import { FEES } from "@/components/site/Bank";

export const Route = createFileRoute("/fees")({
  head: () => pageHead("Fees", "Schedule of charges for accounts, transfers, cards and term deposits.", "/fees"),
  component: Page,
});

function Page() {
  return (
    <ContentPage eyebrow="Schedule of charges" title="Fees" sub="A single schedule for all clients. Charges are stated in US dollars and applied in the base currency of your account.">
      <Section>
        <KeyValueTable head={["Service", "Basis", "Charge"]} rows={FEES} note="Term deposit rates are published in the client area and fixed on the day a deposit is opened." />
      </Section>
    </ContentPage>
  );
}
