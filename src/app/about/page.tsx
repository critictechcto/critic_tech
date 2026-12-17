import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { PageShell, PageHead, CtaBand } from "@/components/layout/PageShell";
import { catalogue, site } from "@/content/site";

export const metadata: Metadata = pageMeta({ title: "About", description: "Why we're called critic tech: every project passes three reviews before it reaches you.", path: "/about/" });

const passes = [
  { n: "Pass 01", t: "Design review", d: "Real content, real devices, real edge cases — before a line of production code." },
  { n: "Pass 02", t: "Code review", d: "Every change read by a second engineer. Tests, types and accessibility checks on merge." },
  { n: "Pass 03", t: "Launch review", d: "Speed, SEO, security headers, backups, analytics. A checklist nobody gets to skip." },
];

export default function AboutPage() {
  return (
    <PageShell>
      <PageHead
        eyebrow="Company"
        title={<>A critic looks closely and says what isn&apos;t working. We do that to our <em>own</em> work first.</>}
        lede={`critic tech is a software studio and product company in ${site.location}. We build custom AI, automation and software around each client's own problem — and a few products of our own.`}
      />
      <section className="pg-sec">
        <div className="wrap pg-two">
          <h2 className="pg-h2 rv">Why the <em>name</em></h2>
          <div className="pg-prose rv">
            <p>Most problems on a website or in an app are visible to anyone who looks closely: a slow page, a confusing button, a form that loses what you typed. They ship because nobody was asked to look.</p>
            <p>So we made looking someone&apos;s job. Every project — and every one of our own products — is reviewed by a person who didn&apos;t build it, before you ever see it.</p>
          </div>
        </div>
      </section>
      <section className="pg-sec">
        <div className="wrap">
          <h2 className="pg-h2 rv">Three reviews, <em>every</em> project</h2>
          <ol className="pg-steps pg-steps-3 rv">
            {passes.map((p) => (
              <li key={p.n}>
                <b>{p.n}</b>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="pg-sec">
        <div className="wrap pg-two">
          <h2 className="pg-h2 rv">The <em>team</em></h2>
          <div className="pg-prose rv">
            <p>A small team covering design, engineering, AI and automation, video and growth — one team, so nothing gets lost between agencies.</p>
          </div>
        </div>
      </section>
      {catalogue.enabled && (
      <section className="pg-sec">
        <div className="wrap pg-two">
          <h2 className="pg-h2 rv">The <em>catalogue</em></h2>
          <div className="pg-prose rv">
            <p>Everything we do and the products we run, in one file to keep or forward to your team.</p>
            <p className="cs-visit">
              <a className="btn btn-s" href={catalogue.href} download>
                Download the {catalogue.label.toLowerCase()} <span aria-hidden="true">↓</span>
              </a>
              <span>{catalogue.meta}</span>
            </p>
          </div>
        </div>
      </section>
      )}
      <CtaBand title={<>Want us to look closely at <em>yours</em>?</>} />
    </PageShell>
  );
}
