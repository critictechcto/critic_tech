import Link from "next/link";
import { footerLinks, site } from "@/content/site";
import { Mark } from "./Mark";
import "./layout.css";

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="f-grid">
          <div>
            <Link className="mark" href="/">
              <Mark />
              critic tech
            </Link>
            <p>Software studio and product company. Reviewed before it ships. {site.location}.</p>
          </div>
          <nav aria-label="What we do">
            <h3>Work</h3>
            <ul>
              {footerLinks.work.map((l) => (
                <li key={l.label}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Company">
            <h3>Company</h3>
            <ul>
              {footerLinks.company.map((l) => (
                <li key={l.label}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h3>Contact</h3>
            <ul>
              <li><Link href="/contact/">Start a project</Link></li>
              <li><a href={site.whatsapp.href} rel="noopener">WhatsApp {site.whatsapp.display}</a></li>
              <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            </ul>
          </div>
        </div>
        <div className="f-base">
          <span>© 2026 critic tech · {site.legalName}</span>
          <span>Made and reviewed in Tamil Nadu</span>
          <a href="#main">Back to top ↑</a>
        </div>
      </div>
      <div className="f-big" aria-hidden="true">critic tech</div>
    </footer>
  );
}
