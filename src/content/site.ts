// Placeholder company content. Phase 2 replaces values here only — components read from this file.

export const site = {
  name: "critic tech",
  tagline: "Software that survives scrutiny.",
  description:
    "critic tech builds custom AI, automation and software around each business's own problems — plus a few products of our own. Nothing ships until it has been reviewed, screen by screen and line by line.",
  /* search/share snippet (≤ 160 characters) */
  metaDescription: "critic tech builds custom AI, automation and software around your own problems — and reviews every screen and line before it ships.",
  location: "Tamil Nadu, India",
  email: "hello@critictech.com",
  whatsapp: { display: "+91 94440 20862", href: "https://wa.me/919444020862" },
  url: "https://critictech.com",
  replyPromise: "within 1 working day", // TODO(phase 2): confirm with the team
  legalName: "Critictech Solutions Private Limited",
  address: "Maduravoyal, Chennai, Tamil Nadu",
};

// anchor = where the link scrolls on the homepage; page = the inner page used everywhere else
export const nav = [
  { label: "Services", anchor: "#services", page: "/services/" },
  { label: "Products", anchor: "#products", page: "/products/" },
  { label: "Work", anchor: "#work", page: "/work/" },
  { label: "Use cases", anchor: "#brief", page: "/#brief" },
  { label: "Company", anchor: "#critic", page: "/about/" },
  { label: "Blog", anchor: "/blog/", page: "/blog/" },
];

export type ServiceKey = "website" | "store" | "app" | "ai" | "brand" | "growth";

export const services: {
  key: ServiceKey;
  title: string;
  summary: string;
  caps: string[];
  stack: string;
}[] = [
  {
    key: "ai",
    title: "Custom AI & automation",
    summary: "Built around your own problem: paperwork read for you, your tools joined up, customers answered.",
    caps: ["Document AI: forms, invoices and reports read into clean records", "Workflow automation across email, Sheets, your CRM, billing and Tally", "Assistants and agents on your website, app or WhatsApp, that answer from your own information", "A person approves what matters; every step is logged"],
    stack: "Claude · OpenAI · Python · n8n",
  },
  {
    key: "website",
    title: "Websites & web apps",
    summary: "Fast company sites and web apps that stay fast after launch.",
    caps: ["Company sites on Next.js or Astro", "Customer portals and internal dashboards", "A CMS your team can actually edit", "Speed, SEO and accessibility audits"],
    stack: "Next.js · Astro · Laravel · Postgres",
  },
  {
    key: "store",
    title: "E-commerce",
    summary: "Stores that handle payments, stock and GST without a spreadsheet on the side.",
    caps: ["Shopify, WooCommerce or fully custom", "UPI, cards and COD through Razorpay or Stripe", "GST-compliant invoices, generated per order", "Inventory, shipping and courier sync"],
    stack: "Shopify · WooCommerce · Medusa · Razorpay",
  },
  {
    key: "app",
    title: "Mobile apps",
    summary: "Android and iOS from one codebase, built for patchy networks.",
    caps: ["React Native or Flutter", "Offline-first data sync", "Push notifications and in-app payments", "Play Store and App Store releases handled"],
    stack: "React Native · Flutter · Expo · Firebase",
  },
  {
    key: "brand",
    title: "Brand, video & motion",
    summary: "Identities, product films and motion that make a small company look considered.",
    caps: ["Logo and identity systems", "Product and promo video", "Motion graphics and UI animation", "Social content kits your team can reuse"],
    stack: "Figma · After Effects · DaVinci Resolve",
  },
  {
    key: "growth",
    title: "Growth: SEO & ads",
    summary: "Search and ads run like engineering — measured, written down, adjusted monthly.",
    caps: ["Technical and on-page SEO", "Local SEO and Google Business Profile", "Google and Meta ad campaigns", "Monthly reports in plain language"],
    stack: "Search Console · GA4 · Google Ads · Meta Ads",
  },
];

// Real products. UpChatz: from its own repo docs (pre-launch). internroll.in: live; copy from the live site (Dec 2026).
export const products = [
  {
    key: "upchatz",
    name: "UpChatz",
    domain: "upchatz.com",
    status: "Launching soon",
    tone: "pilot",
    for: "WhatsApp messaging for Indian businesses, done properly.",
    desc: "The official WhatsApp Business API with a shared team inbox, campaigns, automations and a store inside the chat — with 0% markup on Meta's message fees.",
    cta: "Tell me when it launches",
    href: "#contact",
    hidden: false,
  },
  {
    key: "internroll",
    name: "internroll.in",
    domain: "internroll.in",
    status: "Live",
    tone: "live",
    for: "Online internships for students — real projects, a verified certificate.",
    desc: "Project-based internships in development, marketing, creative work and AI — 30 days, online and self-paced, with mentor support, an offer letter and a certificate anyone can verify. Free courses too.",
    cta: "Visit internroll.in",
    href: "https://internroll.in",
    hidden: true, // hidden at user request Dec 2026; set to false to bring back
  },
] as const;

/** Products shown on the site (lists, product pages, sitemap). Hidden ones keep their content but are not rendered or routed. */
export const visibleProducts = products.filter((p) => !p.hidden);

export type WorkKey = "vamsis-woodside" | "rb-travels" | "leadz-and-leadz" | "salice-exim" | "advent-tours";

/* Client sites that are live (checked 2026-12-14). Screenshots in public/work/ are taken from the live sites.
   Not listed: sites that no longer load (elbencs, venusheatpumpwaterheater, dccchennai, niranjanatraders,
   sanjayfashion) and live ones that don't show the work well yet (sathurafoods, thamizhpower, webman). */
export const work: { key: WorkKey; name: string; sector: string; place?: string; built: string; url: string; host: string }[] = [
  { key: "vamsis-woodside", name: "Vamsi’s Woodside", sector: "Hospitality", place: "Yercaud", built: "Villa stay website", url: "https://vamsiswoodside.com", host: "vamsiswoodside.com" },
  { key: "rb-travels", name: "RB Travels", sector: "Travel", place: "Chennai", built: "Tour packages, fleet & tariffs", url: "https://rbtravels.site", host: "rbtravels.site" },
  { key: "leadz-and-leadz", name: "Leadz and Leadz", sector: "IT hardware", place: "Chennai", built: "Product range & enquiries", url: "https://leadzandleadz.in", host: "leadzandleadz.in" },
  { key: "salice-exim", name: "Salice Exim", sector: "Solar & water heating", place: "Chennai", built: "Products, schemes & quotes", url: "https://saliceexim.com", host: "saliceexim.com" },
  { key: "advent-tours", name: "Advent Tours", sector: "Travel", built: "Curated trips website", url: "https://adventtours.co.in", host: "adventtours.co.in" },
];

/* Company catalogue (Canva export, 7 pages) — public/critic-tech-catalogue.pdf
   Turned off at user request Dec 2026: the links are hidden and the PDF is parked in assets/ so its URL is not served.
   To bring back: set enabled: true and move assets/critic-tech-catalogue.pdf back to public/. */
export const catalogue = { enabled: false, href: "/critic-tech-catalogue.pdf", label: "Company catalogue", meta: "PDF · 7 pages · 23 MB" };

export const footerLinks = {
  work: [
    { label: "Services", href: "/services/" },
    { label: "Products", href: "/products/" },
    { label: "Work", href: "/work/" },
    { label: "Use cases", href: "/#brief" },
  ],
  company: [
    { label: "About", href: "/about/" },
    { label: "Careers", href: "/careers/" },
    { label: "Blog", href: "/blog/" },
    { label: "Privacy", href: "/privacy/" },
    { label: "Terms", href: "/terms/" },
  ],
};

/* Our own assistant (self-hosted Typebot at chat.critictech.com).
   ON (user, 2026-12-14) — the user is rewriting the flow and theme in the Typebot editor.
   Preview it on any page with ?bot in the URL. */
export const chatbot = {
  enabled: false, // turned off at user request Dec 2026; set to true to bring the chat bubble back
  typebot: "faq-zjapkmw",
  apiHost: "https://chat.critictech.com",
};
