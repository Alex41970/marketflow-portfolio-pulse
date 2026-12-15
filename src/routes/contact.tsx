import { createFileRoute } from "@tanstack/react-router";
import { Landmark, Mail } from "lucide-react";
import { ContentPage, Section, pageHead } from "@/components/site/Sections";
import { ContactForm } from "@/components/site/Bank";
import { useBrand } from "@/lib/useBrand";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact", "Write to the bank about opening an account, private banking or an existing relationship.", "/contact"),
  component: Page,
});

function Page() {
  const b = useBrand();
  return (
    <ContentPage eyebrow="Contact" title="Write to the bank" sub="Your message is read by the bank's team and answered at the address you give." cta={false}>
      <Section>
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr]">
          <ContactForm />
          <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
            <div className="flex gap-4"><Landmark className="h-5 w-5 shrink-0 text-primary" strokeWidth={1.25} /><div><div className="font-medium text-foreground">{b.name}</div><div>Panama City, Republic of Panama</div></div></div>
            <div className="flex gap-4"><Mail className="h-5 w-5 shrink-0 text-primary" strokeWidth={1.25} /><div><div className="font-medium text-foreground">Existing clients</div><div>Please write from the email address registered with the bank, and never include passwords or card details.</div></div></div>
          </div>
        </div>
      </Section>
    </ContentPage>
  );
}
