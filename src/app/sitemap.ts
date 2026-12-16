import type { MetadataRoute } from "next";
import { site, services, visibleProducts, work } from "@/content/site";
import { caseStudies, posts, serviceDetails } from "@/content/pages";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${site.url}${p}`;
  return [
    "/", "/services/", "/products/", "/work/", "/about/", "/careers/", "/blog/", "/contact/",
    ...services.map((s) => `/services/${serviceDetails[s.key].slug}/`),
    ...visibleProducts.map((p) => `/products/${p.key}/`),
    ...work.map((w) => `/work/${caseStudies[w.key].slug}/`),
    ...posts.map((p) => `/blog/${p.slug}/`),
  ].map((p) => ({ url: u(p) }));
}
