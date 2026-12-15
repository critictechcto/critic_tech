import Link from "next/link";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { PageShell, PageHead, CtaBand } from "@/components/layout/PageShell";
import { products } from "@/content/site";

export const metadata: Metadata = pageMeta({ title: "Products", description: "UpChatz and internroll.in — software critic tech builds and runs itself.", path: "/products/" });

export default function ProductsPage() {
  return (
    <PageShell>
      <PageHead
        eyebrow="Products"
        title={<>We build for clients. We also build for <em>ourselves</em>.</>}
        lede="Two products of our own. Running our own software keeps us honest about yours."
      />
      <section className="pg-sec" aria-label="All products">
        <div className="wrap pg-grid">
          {products.map((p, i) => (
            <Link key={p.key} className="pg-card rv" style={{ ["--d" as string]: `${i * 0.08}s` }} href={`/products/${p.key}/`}>
              <span className={`pg-chip ${p.tone}`}>{p.status}</span>
              <h2>{p.name}</h2>
              <p>{p.for}</p>
              <p>{p.desc}</p>
              <span className="pg-more">See {p.name} →</span>
            </Link>
          ))}
        </div>
      </section>
      <CtaBand title={<>Want something like this for <em>your</em> business?</>} />
    </PageShell>
  );
}
