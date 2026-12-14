import type { Metadata } from "next";
import { PageShell, PageHead } from "@/components/layout/PageShell";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Terms", robots: { index: false } };

export default function TermsPage() {
  return (
    <PageShell>
      <PageHead eyebrow="Legal" title="Terms" />
      <section className="pg-sec">
        <div className="wrap">
          <article className="pg-article">
            <p>This website is operated by {site.legalName} ({site.address}), trading as critic tech. It describes our services and products. Project scope, pricing and timelines are agreed in writing for each engagement; nothing on this site is a binding offer.</p>
            <p className="pg-note">Placeholder — full terms of use will be finalised and reviewed before launch.</p>
          </article>
        </div>
      </section>
    </PageShell>
  );
}
