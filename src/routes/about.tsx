import { createFileRoute } from "@tanstack/react-router";
import { Compass, Handshake, Lock, Scale } from "lucide-react";
import { ContentPage, FeatureGrid, Photo, Section, Split, pageHead } from "@/components/site/Sections";
import { useBrand } from "@/lib/useBrand";
import { IMG } from "@/lib/images";

export const Route = createFileRoute("/about")({
  head: () => pageHead("About", "A private bank in Panama City serving individuals and businesses.", "/about"),
  component: Page,
});

function Page() {
  const b = useBrand();
  return (
    <ContentPage eyebrow="About" title="A private bank in Panama City" sub={`${b.name} serves individuals and businesses who want their banking handled with discretion and without delay.`}>
      <Section>
        <Split title="Our approach" body="We keep the offering deliberately short: current and numbered accounts, term deposits and cards. What matters is how they are run, by people who know the client and answer for the file." bullets={["Accounts in US dollars, Panamanian balboas and euros", "A banker responsible for each relationship", "Clear charges, stated in advance"]} visual={<Photo src={IMG.skyline} alt="The Panama City skyline across the bay" />} />
      </Section>
      <Section muted eyebrow="Principles" title="What we hold to">
        <FeatureGrid cols={4} items={[
          { icon: Lock, title: "Discretion", body: "Client affairs are discussed with the client." },
          { icon: Compass, title: "Clarity", body: "Balances, charges and the status of every instruction are plain to see." },
          { icon: Scale, title: "Prudence", body: "Instructions are checked before funds move." },
          { icon: Handshake, title: "Continuity", body: "The same banker follows your file." },
        ]} />
      </Section>
      <Section>
        <Split reverse title="Where we are" body="The bank is headquartered in Panama City, at the meeting point of the Americas and a long-established centre for international banking." visual={<Photo src={IMG.institutionTower} alt="Office towers in a financial district" />} />
      </Section>
    </ContentPage>
  );
}
