import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { notFound } from "next/navigation";
import { PageShell, PageHead, CtaBand } from "@/components/layout/PageShell";
import { services, work } from "@/content/site";
import { caseStudies, serviceDetails } from "@/content/pages";

const find = (slug: string) => work.find((w) => caseStudies[w.key].slug === slug);

export function generateStaticParams() {
  return work.map((w) => ({ slug: caseStudies[w.key].slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const w = find((await params).slug);
  return w ? pageMeta({ title: w.name, description: `${w.built} for ${w.name} — a live website by critic tech.`, path: `/work/${w.key}/` }) : {};
}

export default async function CasePage({ params }: PageProps<"/work/[slug]">) {
  const w = find((await params).slug);
  if (!w) notFound();
  const c = caseStudies[w.key];
  const used = services.filter((s) => c.services.includes(s.key));

  return (
    <PageShell>
      <PageHead eyebrow={w.place ? `${w.sector} · ${w.place}` : w.sector} title={w.name} lede={c.brief} crumbs={[{ label: "Work", href: "/work/" }]} />
      <section className="pg-sec">
        <div className="wrap">
          <figure className="cs-shot">
            <div className="cs-bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span>{w.host}</span>
            </div>
            <Image src={`/work/${w.key}.webp`} alt={`Screenshot of the ${w.host} home page`} width={1280} height={800} sizes="(min-width: 1240px) 1160px, 94vw" priority />
          </figure>
          <p className="cs-visit rv">
            <a className="btn btn-s" href={w.url} target="_blank" rel="noopener">
              Visit {w.host} <span aria-hidden="true">↗</span>
              <span className="sr"> (opens in a new tab)</span>
            </a>
            <span>Screenshot from the live site, December 2026.</span>
          </p>
        </div>
      </section>
      <section className="pg-sec">
        <div className="wrap pg-two">
          <h2 className="pg-h2 rv">What we <em>built</em></h2>
          <div className="rv">
            <ul className="pg-ticks">
              {c.built.map((b) => <li key={b}>{b}</li>)}
            </ul>
            <p className="pg-meta" style={{ marginTop: 24 }}>
              {used.map((s, i) => (
                <span key={s.key}>
                  {i > 0 && " · "}
                  <Link href={`/services/${serviceDetails[s.key].slug}/`}>{s.title}</Link>
                </span>
              ))}
            </p>
          </div>
        </div>
      </section>
      <CtaBand title={<>Need something <em>similar</em>?</>} />
    </PageShell>
  );
}
