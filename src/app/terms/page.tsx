import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { PageShell, PageHead } from "@/components/layout/PageShell";
import { site } from "@/content/site";

export const metadata: Metadata = pageMeta({ title: "Terms", description: "The terms for using the critic tech website.", path: "/terms/", noindex: true });

export default function TermsPage() {
  return (
    <PageShell>
      <PageHead eyebrow="Legal" title="Terms" />
      <section className="pg-sec">
        <div className="wrap">
          <article className="pg-article">
            <p className="pg-upd">Last updated 15 December 2026</p>
            <p>This website is operated by {site.legalName} ({site.address}, India), trading as critic tech. By using it you agree to these terms.</p>

            <h2>What this site is</h2>
            <p>It describes our services and products. Examples and sample screens on it are illustrations, not records of client projects unless they are named as such. Project scope, pricing and timelines are agreed in writing for each engagement; nothing on this site is a binding offer.</p>

            <h2>Our content</h2>
            <p>The text, design and code of this site belong to {site.legalName}. Client names and screenshots are shown with their websites&apos; public content and remain theirs. Product names belong to their owners.</p>

            <h2>Links to other sites</h2>
            <p>We link to client websites, our products and other services. We don&apos;t control those sites and aren&apos;t responsible for their content.</p>

            <h2>Liability</h2>
            <p>We keep this site accurate and available, but provide it as it is, without guarantees. To the extent the law allows, we aren&apos;t liable for losses from using it.</p>

            <h2>Governing law</h2>
            <p>These terms are governed by the laws of India. Courts in Chennai, Tamil Nadu have exclusive jurisdiction.</p>

            <h2>Contact</h2>
            <p>{site.email}</p>
          </article>
        </div>
      </section>
    </PageShell>
  );
}
