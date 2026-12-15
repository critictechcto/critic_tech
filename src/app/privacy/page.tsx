import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { PageShell, PageHead } from "@/components/layout/PageShell";
import { site } from "@/content/site";

export const metadata: Metadata = pageMeta({ title: "Privacy", description: "How critic tech handles what you send through this site: the contact form, the chat assistant and WhatsApp.", path: "/privacy/", noindex: true });

export default function PrivacyPage() {
  return (
    <PageShell>
      <PageHead eyebrow="Legal" title="Privacy" />
      <section className="pg-sec">
        <div className="wrap">
          <article className="pg-article">
            <p className="pg-upd">Last updated 15 December 2026</p>
            <p>This site is run by {site.legalName} ({site.address}, India), trading as critic tech. This page explains what happens to the information you send us through it. Questions or requests: {site.email}.</p>

            <h2>What we collect, and why</h2>
            <ul>
              <li><strong>Contact form.</strong> Your name, company, how to reach you, what you need, when, and your message. We use it only to reply about your project. The form is delivered to our inbox by a form-email service.</li>
              <li><strong>Chat assistant.</strong> The chat button opens our own assistant, run on our server at chat.critictech.com. What you type is stored there so we can answer and follow up. Don&apos;t share passwords or payment details in the chat.</li>
              <li><strong>WhatsApp and email.</strong> If you message us on WhatsApp or by email, those services handle your message under their own privacy policies.</li>
            </ul>

            <h2>What we don&apos;t do</h2>
            <ul>
              <li>No analytics or advertising trackers, and no tracking cookies.</li>
              <li>We don&apos;t sell your details or add you to marketing lists without asking.</li>
            </ul>

            <h2>Stored in your browser</h2>
            <p>Your light / dark theme choice is saved in your browser&apos;s local storage so the site remembers it. It never leaves your device.</p>

            <h2>Hosting</h2>
            <p>The site is hosted on GitHub Pages. Like any web host, GitHub may log technical details such as your IP address to keep the service secure.</p>

            <h2>How long we keep it, and your rights</h2>
            <p>We keep enquiries only as long as needed to reply and, if we work together, for the project and our legal records. You can ask us to show, correct or delete what we hold about you at {site.email}.</p>
          </article>
        </div>
      </section>
    </PageShell>
  );
}
