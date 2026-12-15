import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { site } from "@/content/site";
import { ChatBubble } from "@/components/layout/ChatBubble";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const serif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.metaDescription,
  alternates: { canonical: "/" },
  openGraph: { title: `${site.name} — ${site.tagline}`, description: site.metaDescription, url: "/", siteName: site.name, type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image", title: `${site.name} — ${site.tagline}`, description: site.metaDescription },
};

// Runs before first paint: js flag + boot-scan intro on every load of the HOMEPAGE (?nointro skips it; reduced motion gets
// a still version). The 4.5 s failsafe frees the page if the BootIntro component never takes over.
const INTRO_PREPAINT = `(function(){var h=document.documentElement;h.classList.add('js');if(location.pathname!=='/'||location.search.indexOf('nointro')>=0)return;h.classList.add('intro-on','intro-lock');try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)h.classList.add('intro-still')}catch(e){}window.__ctIntroFS=setTimeout(function(){h.classList.remove('intro-on','intro-lock','intro-still');if(!h.dataset.introDone){h.dataset.introDone='1';try{dispatchEvent(new CustomEvent('ct:intro-done',{detail:{}}))}catch(e){}}},4500)})();`;

// Theme before first paint: the visitor's choice (light / dark / system, saved in localStorage "ct-theme";
// default system) resolves to html[data-theme=light|dark]. System mode follows the OS setting live.
// The browser toolbar colour (meta theme-color) follows the chosen theme too.
// window.__ctSetTheme(pref) is used by <ThemeSwitch/>; a "ct:theme" event tells canvases to repaint.
const THEME_PREPAINT = `(function(){var h=document.documentElement,m=window.matchMedia&&matchMedia('(prefers-color-scheme: light)');function pref(){try{var p=localStorage.getItem('ct-theme');return p==='light'||p==='dark'?p:'system'}catch(e){return'system'}}function tc(t){var c=t==='light'?'#F5F5F1':'#0A0B0D';document.querySelectorAll('meta[name=theme-color]').forEach(function(x){x.removeAttribute('media');x.content=c})}function apply(p){var t=p==='system'?(m&&m.matches?'light':'dark'):p;h.dataset.theme=t;tc(t);h.dataset.themePref=p;try{dispatchEvent(new CustomEvent('ct:theme',{detail:{theme:t,pref:p}}))}catch(e){}}apply(pref());document.addEventListener('DOMContentLoaded',function(){tc(h.dataset.theme)});if(m){var f=function(){if(pref()==='system')apply('system')};m.addEventListener?m.addEventListener('change',f):m.addListener(f)}window.__ctSetTheme=function(p){try{p==='system'?localStorage.removeItem('ct-theme'):localStorage.setItem('ct-theme',p)}catch(e){}apply(p)}})();`;

// Company details for search engines (schema.org), from site.ts.
const ORG_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  logo: `${site.url}/apple-icon.png`,
  email: site.email,
  telephone: site.whatsapp.display.replace(/\s/g, ""),
  address: { "@type": "PostalAddress", addressLocality: "Chennai", addressRegion: "Tamil Nadu", addressCountry: "IN" },
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F5F1" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0B0D" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the pre-paint scripts below set classes / data-theme on <html> before React hydrates
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_PREPAINT }} />
        <script dangerouslySetInnerHTML={{ __html: INTRO_PREPAINT }} />
      </head>
      <body>
        {children}
        <ChatBubble />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ORG_LD }} />
      </body>
    </html>
  );
}
