import type { Metadata } from "next";
import { PageShell, PageHead, CtaBand } from "@/components/layout/PageShell";
import { jobs } from "@/content/pages";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Careers",
  description: "Join critic tech — a team where everything is reviewed, including your work and ours.",
};

export default function CareersPage() {
  return (
    <PageShell>
      <PageHead
        eyebrow="Careers"
        title={<>Do careful work. Have it <em>reviewed</em>. Review others.</>}
        lede="We're a small team in Tamil Nadu. If you like doing things properly — and being told when you haven't — you'll fit in."
      />
      <section className="pg-sec" aria-label="Open roles">
        <div className="wrap">
          <h2 className="pg-h2 rv">Open <em>roles</em></h2>
          <div className="pg-faq rv">
            {jobs.map((j) => (
              <details key={j.slug} id={j.slug}>
                <summary>
                  <span>
                    {j.title}
                    <span className="pg-meta" style={{ display: "block", marginTop: 6 }}>{j.type}</span>
                  </span>
                </summary>
                <div style={{ paddingBottom: 28 }}>
                  <p style={{ paddingBottom: 16 }}>{j.summary}</p>
                  <ul className="pg-ticks">
                    {j.you.map((y) => <li key={y}>{y}</li>)}
                  </ul>
                  <a className="btn btn-s btn-sm" style={{ marginTop: 22 }} href={`mailto:${site.email}?subject=${encodeURIComponent(`Application: ${j.title}`)}`}>
                    Apply by email <span className="ar" aria-hidden="true">→</span>
                  </a>
                </div>
              </details>
            ))}
          </div>
          <p className="pg-note rv">Placeholder roles — confirm open positions before launch.</p>
        </div>
      </section>
      <CtaBand title={<>Don&apos;t see your role? <em>Write to us anyway.</em></>} href={`mailto:${site.email}?subject=Careers`} label="Email us" />
    </PageShell>
  );
}
