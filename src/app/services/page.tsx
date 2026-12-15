import Link from "next/link";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { PageShell, PageHead, CtaBand } from "@/components/layout/PageShell";
import { services } from "@/content/site";
import { serviceDetails } from "@/content/pages";

export const metadata: Metadata = pageMeta({ title: "Services", description: "Custom AI & automation, websites & web apps, mobile apps, e-commerce, brand & video, and SEO & ads — one team that reviews all of it.", path: "/services/" });

export default function ServicesPage() {
  return (
    <PageShell>
      <PageHead
        eyebrow="Services"
        title={<>Six disciplines. One team that <em>reviews</em> all of them.</>}
        lede="Most projects need more than one of these. You get one team, one plan and one person accountable."
      />
      <section className="pg-sec" aria-label="All services">
        <div className="wrap">
          <ol className="pg-rows">
            {services.map((s, i) => (
              <li key={s.key} className="rv" style={{ ["--d" as string]: `${i * 0.05}s` }}>
                <Link className="pg-row" href={`/services/${serviceDetails[s.key].slug}/`}>
                  <span className="pg-row-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pg-row-t">{s.title}</span>
                  <span className="pg-row-d">{s.summary}</span>
                  <span className="pg-row-ar" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <CtaBand title={<>Not sure which one you need? <em>Ask us.</em></>} />
    </PageShell>
  );
}
