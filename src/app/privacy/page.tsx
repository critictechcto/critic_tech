import type { Metadata } from "next";
import { PageShell, PageHead } from "@/components/layout/PageShell";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Privacy", robots: { index: false } };

export default function PrivacyPage() {
  return (
    <PageShell>
      <PageHead eyebrow="Legal" title="Privacy" />
      <section className="pg-sec">
        <div className="wrap">
          <article className="pg-article">
            <p>When you contact us through this site, we receive the details you choose to send — your name, contact details and message — and use them only to reply to you about your project.</p>
            <p>We don&apos;t sell your details, and we don&apos;t add you to marketing lists without asking. To see or delete what we hold about you, write to {site.email}.</p>
            <p className="pg-note">Placeholder — the full privacy policy (analytics, form provider, retention) will be finalised and reviewed before launch.</p>
          </article>
        </div>
      </section>
    </PageShell>
  );
}
