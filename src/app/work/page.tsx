import Link from "next/link";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { PageShell, PageHead, CtaBand } from "@/components/layout/PageShell";
import { work } from "@/content/site";
import { caseStudies } from "@/content/pages";

export const metadata: Metadata = pageMeta({ title: "Work", description: "Live websites critic tech has built for businesses in Tamil Nadu and beyond — a villa stay, travel operators, an IT hardware supplier and a solar dealer.", path: "/work/" });

export default function WorkPage() {
  return (
    <PageShell>
      <PageHead
        eyebrow="Selected work"
        title={<>Recent work, built to be <em>looked at</em> closely.</>}
        lede="Results belong to our clients, so we let them share the numbers. Every site here is live — open any of them."
      />
      <section className="pg-sec" aria-label="Case studies">
        <div className="wrap">
          <ol className="pg-rows">
            {work.map((w, i) => (
              <li key={w.key} className="rv" style={{ ["--d" as string]: `${i * 0.05}s` }}>
                <Link className="pg-row" href={`/work/${caseStudies[w.key].slug}/`}>
                  <span className="pg-row-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pg-row-t">{w.name}</span>
                  <span className="pg-row-d">{w.sector}{w.place ? ` · ${w.place}` : ""} · {w.built}</span>
                  <span className="pg-row-ar" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <CtaBand title={<>Your project could be <em>next</em>.</>} />
    </PageShell>
  );
}
