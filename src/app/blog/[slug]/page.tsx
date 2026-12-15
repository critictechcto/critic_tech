import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { notFound } from "next/navigation";
import { PageShell, PageHead, CtaBand } from "@/components/layout/PageShell";
import { posts } from "@/content/pages";

const fmtDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const find = (slug: string) => posts.find((p) => p.slug === slug);

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const p = find((await params).slug);
  return p ? pageMeta({ title: p.title, description: p.excerpt, path: `/blog/${p.slug}/`, type: "article" }) : {};
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const p = find((await params).slug);
  if (!p) notFound();
  return (
    <PageShell>
      <PageHead
        eyebrow={`${p.tag} · ${fmtDate(p.date)}`}
        title={p.title}
        lede={p.excerpt}
        crumbs={[{ label: "Blog", href: "/blog/" }]}
      />
      <section className="pg-sec">
        <div className="wrap">
          <article className="pg-article">
            {p.body.map((para) => <p key={para.slice(0, 24)}>{para}</p>)}
          </article>
        </div>
      </section>
      <CtaBand title={<>Want this kind of care on <em>your</em> project?</>} />
    </PageShell>
  );
}
