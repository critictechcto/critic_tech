// Placeholder long-form content for inner pages. Phase 2 swaps in real copy here only.
// Rule: no invented metrics, testimonials or client quotes — describe what was built, not results.

import { chatbot, type WorkKey, type ServiceKey } from "./site";

export const serviceDetails: Record<
  ServiceKey,
  { slug: string; intro: string; for: string[]; process: { t: string; d: string }[]; faq: { q: string; a: string }[] }
> = {
  website: {
    slug: "websites",
    intro: "A company website is usually the first thing a buyer checks before they call you. We build sites that load fast on a cheap phone, say clearly what you do, and make the next step obvious.",
    for: ["Companies whose current site is slow or hard to update", "Manufacturers who need a proper product catalogue", "Service businesses that live on enquiries and bookings"],
    process: [
      { t: "Listen", d: "A call and a short questionnaire: who visits, what they need to find, what counts as a good enquiry." },
      { t: "Draft", d: "Wireframes with your real content — not placeholder text — reviewed on desktop and on a budget Android phone." },
      { t: "Critique", d: "Speed, accessibility and copy reviewed by someone who didn't build it. Anything that only passes as 'good enough' goes back." },
      { t: "Ship", d: "Launch checklist, analytics, backups, and a handover so your team can edit pages without us." },
    ],
    faq: [
      { q: "Can we edit the site ourselves?", a: "Yes. We set up a CMS sized to your team — usually a simple editor for pages, products and posts — and show you how to use it." },
      { q: "Do you write the content?", a: "We can. Most clients give us the facts and we shape them into copy; you approve every page before launch." },
      { q: "What happens after launch?", a: "You own the code and the hosting account. We offer an optional monthly plan for updates, monitoring and small changes." },
    ],
  },
  store: {
    slug: "e-commerce",
    intro: "An online store has to do more than look good: payments, stock, GST invoices and shipping all have to work on a Monday morning rush. We build stores that hold up.",
    for: ["Retailers moving from WhatsApp orders to a real store", "Brands outgrowing a template store", "Shops that need GST-compliant invoicing per order"],
    process: [
      { t: "Listen", d: "How orders arrive today, what goes wrong, which payment methods your buyers actually use." },
      { t: "Draft", d: "Catalogue structure, product page and checkout flows, tested with real products and prices." },
      { t: "Critique", d: "We place test orders — UPI, card, COD, failed payments, returns — and fix whatever breaks." },
      { t: "Ship", d: "Payment gateway live, invoices checked by your accountant, courier sync switched on." },
    ],
    faq: [
      { q: "Shopify or custom?", a: "Whichever fits. Shopify suits most catalogues; custom makes sense for unusual pricing, B2B rules or deep integrations." },
      { q: "Which payment methods?", a: "UPI, cards, net banking, wallets and COD through Razorpay or Stripe, depending on your business." },
    ],
  },
  app: {
    slug: "mobile-apps",
    intro: "Apps for staff and customers, built once for Android and iOS, and designed for the network your users really have — not office Wi-Fi.",
    for: ["Businesses whose customers book or reorder often", "Field teams that work offline", "Products that need push notifications or payments"],
    process: [
      { t: "Listen", d: "Who opens the app, how often, and on what phone. That decides almost everything else." },
      { t: "Draft", d: "Clickable prototype tested with real users before development starts." },
      { t: "Critique", d: "Offline, slow network and low-memory testing; store review requirements checked early." },
      { t: "Ship", d: "Play Store and App Store releases handled, crash reporting and analytics in place." },
    ],
    faq: [
      { q: "Do we need an app at all?", a: "Often not. If a fast mobile website does the job, we'll tell you — it's cheaper to build and to keep running." },
    ],
  },
  ai: {
    slug: "ai-automation",
    intro: "No two businesses lose time in the same place, so we don't sell a ready-made bot. We study your problem first, then build the AI or automation that fixes it — reading your paperwork, joining up your tools, or answering your customers — with a person reviewing anything that matters.",
    for: ["Clinics drowning in appointments, reminders and billing", "Schools retyping admission forms, fees and circulars", "Service businesses answering the same questions all day", "Any team that copies data from one place to another by hand"],
    process: [
      { t: "Listen", d: "We sit with the people doing the work and measure where the time actually goes." },
      { t: "Draft", d: "A small working pilot on your real documents, not a demo dataset." },
      { t: "Critique", d: "We test it against the messy cases — bad scans, missing fields, tricky questions — and add review queues." },
      { t: "Ship", d: "Rolled out to the team with logs, limits and a clear owner on your side." },
    ],
    faq: [
      { q: "Is our data safe?", a: "We use providers that do not train on your data, keep documents in your own cloud account where possible, and log every action." },
      ...(chatbot.enabled ? [{ q: "Can we try one?", a: "Yes — the chat button on this site is our own assistant, running on our own server. Yours would be built around your questions, your data and your tools." }] : []),
      { q: "Will it replace staff?", a: "It removes the dull part of the job. Your team still checks and approves — that is how it stays accurate." },
    ],
  },
  brand: {
    slug: "brand-video-motion",
    intro: "Identity, film and motion that make a small company look as careful as it is.",
    for: ["New companies that need a name to look trustworthy", "Products launching with a promo film", "Teams who need a reusable social content kit"],
    process: [
      { t: "Listen", d: "What you want people to feel, and who you're up against." },
      { t: "Draft", d: "Two or three directions, shown in real use — signage, invoices, app icons — not just on a white page." },
      { t: "Critique", d: "Legibility, small sizes, dark mode, print — every direction is stress-tested." },
      { t: "Ship", d: "Brand files, guidelines and templates your team can use without us." },
    ],
    faq: [{ q: "Do you shoot video on location?", a: "Yes, across Tamil Nadu; elsewhere by arrangement." }],
  },
  growth: {
    slug: "seo-ads",
    intro: "Search and ads run like engineering: measured, written down, and adjusted each month — with reports you can read in five minutes.",
    for: ["Local businesses that should appear on Google Maps", "Stores paying for ads without knowing what works", "Sites that dropped in search after a redesign"],
    process: [
      { t: "Listen", d: "Your goals, your current numbers, and what a customer is worth to you." },
      { t: "Draft", d: "A written plan: technical fixes, pages to create, campaigns to test." },
      { t: "Critique", d: "Every month we review what moved, what didn't, and stop what isn't paying for itself." },
      { t: "Ship", d: "Changes made on your site and accounts — you keep full ownership of both." },
    ],
    faq: [{ q: "How long before SEO works?", a: "Technical fixes show quickly; content usually takes months. We will tell you honestly which is which for your site." }],
  },
};

export const productDetails = {
  upchatz: {
    slug: "upchatz",
    long: "UpChatz lets Indian businesses message customers and sell on WhatsApp through the official WhatsApp Business API — not the QR-code workarounds that get numbers banned. Connect your own number and share one inbox with your team.",
    features: [
      "Connect your own number through Meta's Embedded Signup",
      "Shared team inbox with roles",
      "Campaigns — send now or schedule",
      "Keyword, welcome and away automations, plus chatbot flows",
      "Contacts with opt-in / opt-out consent records and CSV import",
      "A store inside the chat: catalogue, cart, orders, bookings, offer codes and payment links (Razorpay, Cashfree or cash on delivery)",
      "Reports on what was sent, read and bought",
    ],
    pricing: [
      { plan: "Marketer", price: "₹999", note: "Campaigns and automations · 1 number · 3 team members" },
      { plan: "Seller", price: "₹1,499", note: "Store in chat and chatbot flows · 1 number · 3 team members" },
      { plan: "Complete", price: "₹1,999", note: "Everything · 2 numbers · 5 team members" },
    ],
    pricingNote: "Launch pricing per month, 14-day free trial, unlimited contacts. Meta's message fees are passed on at cost. Subject to change before launch.",
    link: "https://upchatz.com",
  },
  internroll: {
    slug: "internroll",
    long: "internroll.in gives students real work experience before they graduate: online internships built around actual projects, guided by mentors, and finished with a certificate an employer can check.",
    features: [
      "Internships in development, marketing, creative work and AI / data",
      "Real projects with mentor support — beginner friendly",
      "30-day programmes, 100% online and self-paced",
      "Offer letter and a completion certificate you can verify online",
      "Free and paid courses, tracked from a student dashboard",
    ],
    pricing: [] as { plan: string; price: string; note: string }[],
    pricingNote: "A one-time fee per internship programme — most are ₹699 to ₹1,999 for 30 days — and some courses are free. Current prices are on internroll.in.",
    link: "https://internroll.in",
  },
} as const;

/* Case notes describe only what is on each client's live site — no invented results or numbers. */
export const caseStudies: Record<WorkKey, { slug: string; services: ServiceKey[]; brief: string; built: string[] }> = {
  "vamsis-woodside": {
    slug: "vamsis-woodside",
    services: ["website"],
    brief: "A private three-bedroom villa in the ‘Lake Forest’ area of Yercaud, hosting families and groups.",
    built: [
      "A full-screen aerial video of the villa and its forest as the opening",
      "Room, hall and bathroom pages, and an amenities list — bonfire area, full kitchen, Wi-Fi, smart TV, CCTV",
      "Gallery, house rules and policies, and a guide to the area",
      "WhatsApp, phone and social links one tap away",
    ],
  },
  "rb-travels": {
    slug: "rb-travels",
    services: ["website"],
    brief: "A Chennai travel operator running tour packages across South India and renting cars with drivers.",
    built: [
      "Tour packages from a Chennai city tour to Ooty, Rameswaram, Kanyakumari, Wayanad and Coorg, each with a booking button",
      "The vehicle fleet, and a tariff table by hours and kilometres",
      "WhatsApp and call buttons that stay on screen",
    ],
  },
  "leadz-and-leadz": {
    slug: "leadz-and-leadz",
    services: ["website"],
    brief: "A Chennai supplier of OEM IT infrastructure hardware for offices, labs and institutions.",
    built: [
      "The product range by category — computers, printers and projectors, audio-video, networking, UPS, passive cabling, accessories",
      "The brands behind each category, listed upfront",
      "A requirement form and a book-a-call option",
      "Customer reviews and FAQs",
    ],
  },
  "salice-exim": {
    slug: "salice-exim",
    services: ["website"],
    brief: "A Chennai dealer of solar water heaters, heat pumps and rooftop solar, based in Parrys.",
    built: [
      "A product range filtered by type — solar water heaters, heat pumps, water-level controllers, rooftop solar",
      "PM Surya Ghar scheme details, with bank loan and subsidy information",
      "Photos from the dealer's own installations",
      "A quote request in the header of every page",
    ],
  },
  "advent-tours": {
    slug: "advent-tours",
    services: ["website"],
    brief: "A tour operator offering curated trips across Tamil Nadu, Kerala, Rajasthan and Lakshadweep.",
    built: [
      "Curated trip pages — Timeless Tamil Nadu, Kerala, Vibrant Rajasthan, Lakshadweep",
      "A photo-led home page built around the destinations",
      "WhatsApp and phone contact from the first screen",
    ],
  },
};

export const jobs = [
  {
    slug: "frontend-engineer",
    title: "Front-end engineer",
    type: "Full-time · On-site / hybrid, Tamil Nadu",
    summary: "Build fast, accessible interfaces in React and Next.js — and review other people's work as carefully as your own.",
    you: ["Comfortable with TypeScript, React and CSS", "Care about speed on low-end phones", "Happy to have your code reviewed — and to review others'"],
  },
  {
    slug: "ui-ux-designer",
    title: "UI/UX designer",
    type: "Full-time · On-site / hybrid, Tamil Nadu",
    summary: "Design websites and apps with real content from day one, and test them on the phones our clients' customers actually use.",
    you: ["A portfolio showing your process, not only final screens", "Figma fluency", "Comfortable explaining why a design works"],
  },
  {
    slug: "seo-ads-specialist",
    title: "SEO & ads specialist",
    type: "Full-time · Hybrid, Tamil Nadu",
    summary: "Run search and ad campaigns like experiments, and write monthly reports a busy owner can read in five minutes.",
    you: ["Hands-on with Search Console, GA4 and Google Ads", "Clear writer", "Honest about what isn't working"],
  },
];

export const posts = [
  {
    slug: "why-we-test-on-a-budget-phone",
    title: "Why we test every site on a budget phone",
    date: "2026-12-14",
    tag: "Process",
    excerpt: "Most of your visitors are not on a new laptop. Here is how a cheap Android phone changes the way we design and build.",
    body: [
      "Most websites are reviewed on the device they were built on: a fast laptop with a large screen and office Wi-Fi. Most visitors are not on that device.",
      "So before any site leaves us, someone opens it on a budget Android phone over a mobile connection. Pages that felt instant on the laptop often take several seconds to become usable.",
      "The fixes are rarely glamorous: smaller images, fewer fonts, less JavaScript, and buttons large enough for a thumb. But they are the difference between a visitor who enquires and one who gives up.",
    ],
  },
  {
    slug: "gst-invoices-online-store",
    title: "GST invoices for an online store: what to get right",
    date: "2026-12-14",
    tag: "E-commerce",
    excerpt: "Invoice numbering, CGST/SGST vs IGST and returns — the details that matter when your store starts taking real orders.",
    body: [
      "An online store is not finished when the checkout works. Every order needs a correct GST invoice, and mistakes are tedious to fix later.",
      "The common traps: invoice numbers that aren't sequential, applying CGST and SGST to an inter-state order that needs IGST, and returns that never produce a credit note.",
      "Set these rules up before launch and have your accountant review a few sample invoices. It is a small job now and a long one later. (This is general information, not tax advice.)",
    ],
  },
  {
    slug: "when-not-to-build-an-app",
    title: "When not to build an app",
    date: "2026-12-14",
    tag: "Opinion",
    excerpt: "An app is expensive to build and to keep alive. Sometimes a fast mobile website is the better answer.",
    body: [
      "An app is often requested when the real need is a website that works well on a phone.",
      "An app makes sense when people use it often, need it offline, or rely on notifications. If customers visit once or twice, a fast mobile site is cheaper, easier to find and simpler to update.",
      "We would rather recommend the thing that works, even when it is the smaller project.",
    ],
  },
];
