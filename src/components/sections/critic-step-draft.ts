// Draft-proposal generator for <CriticStep/>.
// Composes a first draft + the critic's edits from per-type, per-industry and per-goal
// fragments, so every brief.type × brief.industry × brief.goal combination reads specifically.
import type { Brief, BriefGoal, BriefIndustry, BriefType } from "@/components/brief/BriefContext";

/** v = vague phrase struck + replaced, c = cut, a = missing item added, k = kept as written */
export type DraftLine =
  | { k: "v"; pre: string; del: string; ins: string; post: string; why: string }
  | { k: "c"; text: string; why: string }
  | { k: "a"; text: string; why: string }
  | { k: "k"; text: string };

export type Draft = { name: string; lines: DraftLine[] };

const BIZ: Record<BriefIndustry, string> = {
  resort: "your resort",
  maker: "your company",
  shop: "your shop",
  travel: "your agency",
  clinic: "your clinic",
};

const TYPE_NAME: Record<BriefType, string> = { website: "website", store: "online store", app: "mobile app", ai: "AI assistant" };

// 1 — the main scope: vague per type, specific per type × industry
const MAIN_DEL: Record<BriefType, string> = {
  website: "a modern, user-friendly website",
  store: "a beautiful e-commerce experience",
  app: "a feature-rich app",
  ai: "AI-powered automation across the business",
};
const MAIN_INS: Record<BriefType, Record<BriefIndustry, string>> = {
  website: {
    resort: "a 6–8 page site with cottages, rates and direct booking, built to load fast on hill-station mobile data",
    maker: "a catalogue with specs and downloadable PDFs dealers use",
    shop: "a site with your ranges, prices, timings and directions on the first screen",
    travel: "package pages with prices, inclusions and a day-by-day itinerary",
    clinic: "a site with doctors, timings and appointment booking on the first screen",
  },
  store: {
    resort: "a store that sells stays, gift vouchers and local tea and spice packs, with GST invoices",
    maker: "a dealer order portal with your price tiers, minimum quantities and GST invoices",
    shop: "a store with filters by size, colour and price, UPI and card payments, and automatic GST invoices",
    travel: "a checkout for ready packages with part-payment by UPI and the cancellation policy in plain words",
    clinic: "a store for health-check packages and lab tests, with prescription upload",
  },
  app: {
    resort: "an app guests use during their stay: room service, activity slots and checkout",
    maker: "an app for your field sales team: the catalogue offline, dealer orders and stock checks",
    shop: "an app for regulars: reorder in two taps, loyalty balance and store pickup",
    travel: "an app with the trip itinerary, tickets and an emergency contact that work offline",
    clinic: "an app that does three things well: book, remind and show reports",
  },
  ai: {
    resort: "an assistant that answers room, rate and availability questions on WhatsApp from your live calendar",
    maker: "an assistant that reads dealer enquiries and drafts quotes from your own price list",
    shop: "an assistant that answers stock and price questions on WhatsApp from your billing data",
    travel: "an assistant that drafts itineraries and quotes from your own package sheets",
    clinic: "an assistant that handles appointment requests and rescheduling on WhatsApp",
  },
};

// 2 — the cut: something the draft added that the goal doesn't need (type × goal)
const CUT: Record<BriefType, Record<BriefGoal, [string, string]>> = {
  website: {
    bookings: ["Add an AI chatbot to answer visitor questions.", "we don't need a chatbot here — fix the booking flow first"],
    enquiries: ["Add an AI chatbot to qualify leads.", "a short form does this better, and nobody gets stuck talking to a bot"],
    sales: ["Add a blog with three posts a week.", "fewer, better product pages sell more than filler posts"],
    time: ["Add a members' login area.", "nobody asked for accounts — it's one more thing your staff support"],
  },
  store: {
    bookings: ["Launch with a loyalty points programme.", "make the first booking easy first; points can come later"],
    enquiries: ["Add an AI chatbot for product questions.", "put the answers on the product page: specs, sizes, delivery"],
    sales: ["Add a spin-the-wheel discount pop-up.", "it teaches people to wait for discounts — fix checkout first"],
    time: ["Connect five marketplaces at launch.", "start with your own store and one marketplace, then add more once stock syncs cleanly"],
  },
  app: {
    bookings: ["Build separate native apps for Android and iOS.", "one shared codebase — half the upkeep, same experience"],
    enquiries: ["Add a social feed inside the app.", "people open it to ask and book, not to scroll"],
    sales: ["Send a push notification every day.", "daily pushes get apps uninstalled; send only the ones people asked for"],
    time: ["Build separate native apps for Android and iOS.", "one shared codebase — half the upkeep, same experience"],
  },
  ai: {
    bookings: ["Let the assistant confirm bookings on its own.", "it suggests, a person confirms — until it has earned that trust"],
    enquiries: ["Train a custom AI model from scratch.", "an existing model reading your own documents does the job for a fraction of the cost"],
    sales: ["Let the assistant offer discounts to close a sale.", "prices and discounts stay with your team"],
    time: ["Remove the manual review step entirely.", "keep a person signing off anything the assistant is unsure about"],
  },
};

// 3 — the goal: vague per goal, specific per goal × industry
const GOAL_DEL: Record<BriefGoal, string> = {
  bookings: "drive more bookings",
  enquiries: "generate lots of leads",
  sales: "boost online sales",
  time: "streamline your operations",
};
const GOAL_INS: Record<BriefGoal, Record<BriefIndustry, string>> = {
  bookings: {
    resort: "show live availability and take direct bookings with a UPI advance, so fewer guests come through booking apps",
    maker: "let buyers book a factory visit or a sample run from any product page",
    shop: "let customers book a fitting, a demo or a pickup slot",
    travel: "hold a package date with a part-payment, and show honestly how many seats are left",
    clinic: "let patients pick a doctor and a 15-minute slot in under a minute",
  },
  enquiries: {
    resort: "send every group, wedding and corporate enquiry to your phone with dates and headcount filled in",
    maker: "put a quote request on every product that asks only for quantity, location and timeline",
    shop: "turn “do you have this?” questions into WhatsApp chats with the product link attached",
    travel: "ask for dates, group size and budget up front, so every enquiry can be quoted the same day",
    clinic: "send treatment questions to the right department, with a call-back time the patient chooses",
  },
  sales: {
    resort: "sell add-ons — bonfires, treks, meals — before guests arrive, not just the room",
    maker: "let regular dealers reorder from their past orders in three taps",
    shop: "show real stock, delivery dates by pincode and COD where you offer it",
    travel: "sell ready packages at fixed prices instead of quoting every trip by hand",
    clinic: "sell health-check packages and lab tests with home sample collection",
  },
  time: {
    resort: "send booking, arrival and checkout messages automatically, so the front desk stops copying details by hand",
    maker: "keep enquiries, quotes and order status in one list instead of three spreadsheets",
    shop: "update stock and prices once, from the billing counter, instead of on every channel",
    travel: "build quotes from saved package blocks instead of retyping itineraries",
    clinic: "send reminders and reports automatically, so reception takes fewer “is it ready?” calls",
  },
};

// 4 — a line the critic keeps as written (per type)
const KEEP: Record<BriefType, string> = {
  website: "Every page tested on a mid-range Android phone over a slow connection before launch.",
  store: "Test orders with real payments, a refund and a cancelled delivery before launch.",
  app: "A clickable prototype on your phone in the first two weeks, before any build.",
  ai: "A trial run on a sample of your real messages before it answers a single customer.",
};

// 5 — the missing item (industry × goal)
const ADD: Record<BriefIndustry, Record<BriefGoal, string>> = {
  resort: {
    bookings: "WhatsApp booking confirmations, and a reminder the day before arrival.",
    enquiries: "A WhatsApp alert to you the moment a group or wedding enquiry comes in.",
    sales: "Gift codes guests can redeem at the front desk.",
    time: "A morning arrivals list sent to housekeeping and the kitchen.",
  },
  maker: {
    bookings: "Directions, gate timings and a contact name sent with every visit confirmation.",
    enquiries: "Enquiries tagged by region, so each one reaches the right salesperson.",
    sales: "Dealer price lists that update when your rates change.",
    time: "Order status a dealer can check without calling your office.",
  },
  shop: {
    bookings: "A WhatsApp reminder an hour before the slot, with a map pin.",
    enquiries: "A Google Business Profile with photos, hours and replies to every review.",
    sales: "Delivery charges and dates shown before checkout, not after.",
    time: "A low-stock alert before a bestseller runs out.",
  },
  travel: {
    bookings: "The full itinerary and tickets in one WhatsApp message after payment.",
    enquiries: "A WhatsApp reply to every enquiry, with the itinerary attached.",
    sales: "Seasonal prices that change in one place, across every package.",
    time: "Traveller documents collected once, not chased over email.",
  },
  clinic: {
    bookings: "WhatsApp appointment reminders the evening before.",
    enquiries: "Doctor profiles with qualifications and the days they consult.",
    sales: "A clear price for every package — no “call for price”.",
    time: "Lab reports sent to patients as soon as they're signed off.",
  },
};

export function buildDraft({ type, industry, goal }: Brief): Draft {
  const [cutText, cutWhy] = CUT[type][goal];
  return {
    name: `draft-01 · ${TYPE_NAME[type]} proposal`,
    lines: [
      { k: "v", pre: `For ${BIZ[industry]}, we'll build `, del: MAIN_DEL[type], ins: MAIN_INS[type][industry], post: ".", why: "everyone says this — name the scope" },
      { k: "c", text: cutText, why: cutWhy },
      { k: "v", pre: "It will ", del: GOAL_DEL[goal], ins: GOAL_INS[goal][industry], post: ".", why: "name what it will actually do" },
      { k: "k", text: KEEP[type] },
      { k: "a", text: ADD[industry][goal], why: "the brief forgot this" },
    ],
  };
}

export const EDIT_LABEL = { v: "too vague", c: "cut", a: "missing" } as const;

/** Plain-text reviewed version, for the aria-live summary and the contact hand-off. */
export function reviewedText(d: Draft): string {
  const keep: string[] = [];
  const cut: string[] = [];
  for (const l of d.lines) {
    if (l.k === "v") keep.push(l.pre + l.ins + l.post);
    else if (l.k === "k") keep.push(l.text);
    else if (l.k === "a") keep.push("Added: " + l.text);
    else cut.push(l.text.replace(/\.$/, ""));
  }
  return `${keep.join(" ")} Cut from the draft: ${cut.join("; ")}.`;
}
