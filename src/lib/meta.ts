import type { Metadata } from "next";
import { site } from "@/content/site";

/* Per-page metadata: own title, description, canonical URL and social-preview tags.
   (Without this, every page inherited the home page's og:url / og:title.)
   A page-level openGraph replaces the inherited one, so the shared image (app/opengraph-image.png) is set here too. */
export function pageMeta({
  title,
  description,
  path,
  type = "website",
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  noindex?: boolean;
}): Metadata {
  const full = `${title} · ${site.name}`;
  const image = { url: "/opengraph-image.png", width: 1200, height: 630, alt: `${site.name} — ${site.tagline}` };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, siteName: site.name, type, locale: "en_IN", images: [image] },
    twitter: { card: "summary_large_image", title: full, description, images: [image] },
    ...(noindex ? { robots: { index: false } } : {}),
  };
}
