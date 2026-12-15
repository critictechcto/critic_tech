import Link from "next/link";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { PageShell, PageHead } from "@/components/layout/PageShell";
import { posts } from "@/content/pages";

export const metadata: Metadata = pageMeta({ title: "Blog", description: "Notes from critic tech on building websites, stores, apps and AI tools that hold up.", path: "/blog/" });

const fmtDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function BlogPage() {
  return (
    <PageShell>
      <PageHead eyebrow="Blog" title={<>Notes from the <em>review</em> table.</>} lede="What we've learned building for real businesses — written plainly." />
      <section className="pg-sec" aria-label="Posts">
        <div className="wrap pg-grid g3">
          {posts.map((p, i) => (
            <Link key={p.slug} className="pg-card rv" style={{ ["--d" as string]: `${i * 0.08}s` }} href={`/blog/${p.slug}/`}>
              <span className="pg-meta">{p.tag} · <time dateTime={p.date}>{fmtDate(p.date)}</time></span>
              <h2>{p.title}</h2>
              <p>{p.excerpt}</p>
              <span className="pg-more">Read →</span>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
