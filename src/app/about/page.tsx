import type { Metadata } from "next";
import { PageShell, PageHead, CtaBand } from "@/components/layout/PageShell";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  description: "Why we're called critic tech: every project passes three reviews before it reaches you.",
};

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
          <ol className="pg-steps rv" style={{ gridTemplateColumns: undefined }}>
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
            <p>Designers, engineers, an AI and automation lead, a video and motion team, and growth specialists — one team, so nothing gets lost between agencies.</p>
            <p className="pg-note">Placeholder — team members, photos and roles will be added in phase 2.</p>
          </div>
        </div>
      </section>
      <CtaBand title={<>Want us to look closely at <em>yours</em>?</>} />
    </PageShell>
  );
}
