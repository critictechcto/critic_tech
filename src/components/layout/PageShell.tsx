import Link from "next/link";
import type { ReactNode } from "react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { RevealObserver } from "@/components/ui/RevealObserver";
import "./inner.css";

/** Inner pages: nav + footer around content, with a page header. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav home={false} />
      <main id="main" className="pg">{children}</main>
      <Footer />
      <RevealObserver />
    </>
  );
}

export function PageHead({
  eyebrow,
  title,
  lede,
  crumbs,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  crumbs?: { label: string; href: string }[];
}) {
  return (
    <header className="pg-head">
      <div className="wrap">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="pg-crumbs">
            <ol>
              <li><Link href="/">Home</Link></li>
              {crumbs.map((c) => (
                <li key={c.href}><Link href={c.href}>{c.label}</Link></li>
              ))}
            </ol>
          </nav>
        )}
        <p className="eyebrow live">{eyebrow}</p>
        <h1 className="pg-h1">{title}</h1>
        {lede && <p className="lede pg-lede">{lede}</p>}
      </div>
    </header>
  );
}

export function CtaBand({ title, href = "/contact/", label = "Start a project" }: { title: ReactNode; href?: string; label?: string }) {
  return (
    <section className="pg-cta" aria-label="Start a project">
      <div className="wrap pg-cta-in">
        <h2 className="h2">{title}</h2>
        {href.startsWith("/") ? (
          <Link className="btn btn-p" href={href}>
            {label} <span className="ar" aria-hidden="true">→</span>
          </Link>
        ) : (
          <a className="btn btn-p" href={href}>
            {label} <span className="ar" aria-hidden="true">→</span>
          </a>
        )}
      </div>
    </section>
  );
}
