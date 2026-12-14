import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { BriefProvider } from "@/components/brief/BriefContext";
import { ContactLetter } from "@/components/sections/ContactLetter";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell critic tech what you're building — by letter, WhatsApp or email.",
};

export default function ContactPage() {
  return (
    <PageShell>
      <BriefProvider>
        <ContactLetter />
      </BriefProvider>
    </PageShell>
  );
}
