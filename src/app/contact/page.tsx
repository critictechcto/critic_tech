import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { PageShell } from "@/components/layout/PageShell";
import { BriefProvider } from "@/components/brief/BriefContext";
import { ContactLetter } from "@/components/sections/ContactLetter";

export const metadata: Metadata = pageMeta({ title: "Contact", description: "Tell critic tech what you're building — by letter, WhatsApp or email.", path: "/contact/" });

export default function ContactPage() {
  return (
    <PageShell>
      <BriefProvider>
        <ContactLetter heading="h1" />
      </BriefProvider>
    </PageShell>
  );
}
