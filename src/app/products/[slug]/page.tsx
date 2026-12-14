import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell, PageHead, CtaBand } from "@/components/layout/PageShell";
import { products } from "@/content/site";
import { productDetails } from "@/content/pages";

const find = (slug: string) => products.find((p) => p.key === slug);

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.key }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const p = find((await params).slug);
  return p ? { title: p.name, description: `${p.for} ${p.desc}` } : {};
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const p = find((await params).slug);
  if (!p) notFound();
  const d = productDetails[p.key];

  return (
    <PageShell>
      <PageHead
        eyebrow={`Product · ${p.status}`}
        title={p.name}
        lede={p.for}
        crumbs={[{ label: "Products", href: "/products/" }]}
      />
      <section className="pg-sec">
        <div className="wrap pg-two">
          <h2 className="pg-h2 rv">What it <em>does</em></h2>
          <div className="pg-prose rv">
            <p>{d.long}</p>
            <p>{p.desc}</p>
            <p className="pg-meta" style={{ marginTop: 24 }}>{p.domain} · {p.status.toLowerCase()}</p>
          </div>
        </div>
      </section>
      <section className="pg-sec">
        <div className="wrap pg-two">
          <h2 className="pg-h2 rv">Features</h2>
          <ul className="pg-ticks rv">
            {d.features.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </div>
      </section>
      <section className="pg-sec">
        <div className="wrap pg-two">
          <h2 className="pg-h2 rv">Pricing</h2>
          <div className="rv">
            {d.pricing.length > 0 ? (
              <>
                <div className="pg-grid g3">
                  {d.pricing.map((t) => (
                    <div key={t.plan} className="pg-card">
                      <span className="pg-meta">{t.plan}</span>
                      <h3>{t.price}<span style={{ fontSize: 15, color: "var(--fog)" }}> / month</span></h3>
                      <p>{t.note}</p>
                    </div>
                  ))}
                </div>
                <p className="pg-note">{d.pricingNote}</p>
              </>
            ) : d.pricingNote ? (
              <div className="pg-prose">
                <p>{d.pricingNote}</p>
              </div>
            ) : (
              <div className="pg-prose">
                <p>Pricing will be announced at launch. Leave your details and we&apos;ll tell you first.</p>
                <p className="pg-note">Placeholder — {p.name} details to be confirmed by the team before launch.</p>
              </div>
            )}
          </div>
        </div>
      </section>
      <CtaBand title={<>Interested in <em>{p.name}</em>?</>} label={p.cta} {...(p.href.startsWith("http") ? { href: p.href } : {})} />
    </PageShell>
  );
}
