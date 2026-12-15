import Link from "next/link";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { notFound } from "next/navigation";
import { PageShell, PageHead, CtaBand } from "@/components/layout/PageShell";
import { services, work } from "@/content/site";
import { caseStudies, serviceDetails } from "@/content/pages";

const find = (slug: string) => services.find((s) => serviceDetails[s.key].slug === slug);

export function generateStaticParams() {
  return services.map((s) => ({ slug: serviceDetails[s.key].slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const s = find((await params).slug);
  return s ? pageMeta({ title: s.title, description: s.summary, path: `/services/${(await params).slug}/` }) : {};
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const s = find((await params).slug);
  if (!s) notFound();
  const d = serviceDetails[s.key];
  const related = work.filter((w) => caseStudies[w.key].services.includes(s.key));

  return (
    <PageShell>
      <PageHead eyebrow="Service" title={s.title} lede={d.intro} crumbs={[{ label: "Services", href: "/services/" }]} />

      <section className="pg-sec">
        <div className="wrap pg-two">
          <h2 className="pg-h2 rv">Who it&apos;s <em>for</em></h2>
          <ul className="pg-ticks rv">
            {d.for.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </div>
      </section>

      <section className="pg-sec">
        <div className="wrap pg-two">
          <h2 className="pg-h2 rv">What&apos;s <em>included</em></h2>
          <div className="rv">
            <ul className="pg-ticks">
              {s.caps.map((c) => <li key={c}>{c}</li>)}
            </ul>
            <p className="pg-meta" style={{ marginTop: 24 }}>{s.stack}</p>
          </div>
        </div>
      </section>

      <section className="pg-sec">
        <div className="wrap">
          <h2 className="pg-h2 rv">How we <em>work</em></h2>
          <ol className="pg-steps rv">
            {d.process.map((p, i) => (
              <li key={p.t} className={p.t === "Critique" ? "crit" : undefined}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {related.length > 0 && (
        <section className="pg-sec">
          <div className="wrap">
            <h2 className="pg-h2 rv">Related <em>work</em></h2>
            <div className="pg-grid g3">
              {related.map((w) => (
                <Link key={w.key} className="pg-card rv" href={`/work/${caseStudies[w.key].slug}/`}>
                  <span className="pg-meta">{w.sector}</span>
                  <h3>{w.name}</h3>
                  <p>{w.built}</p>
                  <span className="pg-more">Read the case →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="pg-sec">
        <div className="wrap pg-two">
          <h2 className="pg-h2 rv">Questions</h2>
          <div className="pg-faq rv">
            {d.faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title={<>Tell us what you&apos;re building. We&apos;ll tell you what we&apos;d <em>change</em>.</>} />
    </PageShell>
  );
}
