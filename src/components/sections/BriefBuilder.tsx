"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import {
  BRIEF_LABELS,
  useBrief,
  type Brief,
  type BriefGoal,
  type BriefIndustry,
  type BriefType,
} from "@/components/brief/BriefContext";
import "./brief-builder.css";

// Use cases — the brief builder from concept 1's hero, restyled for the dark system.
// Brief state lives in BriefContext (shared with CriticStep + ContactLetter).

/* ---------- data maps (ported from design/concept-1-newspaper.html) ---------- */
type Ind = {
  name: string; domain: string; bg: string; fg: string; acc: string; h: string; sub: string;
  items: [string, string][]; q: string; a: string;
};
const IND: Record<BriefIndustry, Ind> = {
  resort: { name: "SUNRISE BAY", domain: "sunrisebay.in", bg: "#F4EBDD", fg: "#0F3D3A", acc: "#C85A24", h: "Wake up where the sand meets the sea.", sub: "Twelve private villas, one quiet beach.", items: [["Sea villa", "₹9,800 / night"], ["Garden room", "₹6,400 / night"], ["Sea-view suite", "₹12,500 / night"]], q: "Is breakfast included if we check in early?", a: "Yes — breakfast runs from 7 am, and early check-in from 10 am is free on weekdays. Shall I hold Friday for you?" },
  maker: { name: "NORTHLINE HEATERS", domain: "northline.in", bg: "#EEF1F4", fg: "#0E2236", acc: "#D42E27", h: "Hot water in three minutes. Every morning.", sub: "Storage and instant heaters, made in Tamil Nadu.", items: [["25 L storage", "₹9,200"], ["15 L storage", "₹7,450"], ["3 L instant", "₹3,990"]], q: "Which heater suits a family of four?", a: "The 25 L storage model — enough for four back-to-back showers. Want the nearest dealer?" },
  shop: { name: "BYTE BAZAAR", domain: "bytebazaar.in", bg: "#111318", fg: "#F2F2F2", acc: "#1E9E5A", h: "Build the PC you actually need.", sub: "Parts, pre-built rigs, same-day dispatch.", items: [["Graphics card 16 GB", "₹54,999"], ["32 GB DDR5 kit", "₹8,499"], ["1 TB NVMe SSD", "₹6,299"]], q: "Will this RAM work with my B650 board?", a: "Yes — it is on the B650 compatibility list. Add it and I will check your CPU too." },
  travel: { name: "WANDER SOUTH", domain: "wandersouth.in", bg: "#FFF7EC", fg: "#2B1B0E", acc: "#0B7A6B", h: "Kerala backwaters in five unhurried days.", sub: "Small groups, local guides, no tourist traps.", items: [["Backwater escape", "₹18,900"], ["Hill tea trail", "₹14,500"], ["Temple circuit", "₹11,200"]], q: "Can you plan this for two adults in March?", a: "Of course — March is lovely there. I have held three dates for you. Want the itinerary by email?" },
  clinic: { name: "NALAM CLINIC", domain: "nalamclinic.in", bg: "#F1F7F5", fg: "#12322B", acc: "#1F66D1", h: "See a doctor today, without the waiting room.", sub: "Book in 30 seconds. Reminders on WhatsApp.", items: [["General check-up", "₹500"], ["Dental cleaning", "₹1,200"], ["Physiotherapy", "₹800"]], q: "Is a dentist free this evening?", a: "Dr. Priya has 6:30 pm and 7:15 pm open today. Shall I book 6:30 for you?" },
};

type Goal = { cta: string; bar: [string, string, string, string, string, string, string]; notes: [string, string] };
const GOAL: Record<BriefGoal, Goal> = {
  bookings: { cta: "Check availability", bar: ["Check-in", "Fri, 19 Dec", "Check-out", "Mon, 22 Dec", "Guests", "2 adults", "Book"], notes: ["booking takes 4 steps. make it 1.", "no prices shown = no bookings."] },
  enquiries: { cta: "Get a quote", bar: ["Name", "Your name", "Phone", "+91", "Need", "Select…", "Send"], notes: ["contact form hidden in the footer.", "say who you are in 5 words."] },
  sales: { cta: "Add to cart", bar: ["Delivery", "Tomorrow", "Payment", "UPI · Card", "Returns", "7 days", "Buy now"], notes: ["checkout wants an account. why?", "product photos load in 6s."] },
  time: { cta: "Ask our assistant", bar: ["Answered", "24 × 7", "Languages", "EN · தமிழ்", "Hand-off", "to staff", "Ask"], notes: ["staff answer the same questions daily.", "no search. nobody finds anything."] },
};

const TYPE_NOTE: Record<BriefType, string> = { website: "", store: "", app: "7 taps to do anything. make it 2.", ai: "bot never answers the real question." };

const USE_CASES: { label: string; tag: string; brief: Brief }[] = [
  { label: "Beach resort", tag: "bookings", brief: { type: "website", industry: "resort", goal: "bookings" } },
  { label: "Manufacturer", tag: "dealer enquiries", brief: { type: "website", industry: "maker", goal: "enquiries" } },
  { label: "PC parts store", tag: "online sales", brief: { type: "store", industry: "shop", goal: "sales" } },
  { label: "Travel agency", tag: "enquiries", brief: { type: "ai", industry: "travel", goal: "enquiries" } },
  { label: "Clinic", tag: "less admin", brief: { type: "app", industry: "clinic", goal: "time" } },
];

/* ---------- mock site renderers ---------- */
function BookBar({ g, i }: { g: Goal; i: Ind }) {
  return (
    <div className="bb-ms-book">
      <div>{g.bar[0]}<b>{g.bar[1]}</b></div>
      <div>{g.bar[2]}<b>{g.bar[3]}</b></div>
      <div>{g.bar[4]}<b>{g.bar[5]}</b></div>
      <span style={{ background: i.fg, color: i.bg }}>{g.bar[6]}</span>
    </div>
  );
}

function MsNav({ i }: { i: Ind }) {
  return (
    <div className="bb-ms-nav">
      <span className="bb-ms-logo">{i.name}</span>
      <span className="bb-ms-links"><span>About</span><span>Offers</span><span>Contact</span></span>
    </div>
  );
}

function FinalSite({ type, i, g }: { type: BriefType; i: Ind; g: Goal }) {
  if (type === "website")
    return (
      <>
        <MsNav i={i} />
        <div className="bb-ms-hero">
          <div>
            <h3>{i.h}</h3>
            <p>{i.sub}</p>
            <span className="bb-ms-cta" style={{ background: i.acc }}>{g.cta}</span>
          </div>
          <div className="bb-ms-img" style={{ background: i.fg }} />
        </div>
        <BookBar g={g} i={i} />
      </>
    );
  if (type === "store")
    return (
      <>
        <MsNav i={i} />
        <div className="bb-ms-head">
          <h3>{i.h}</h3>
          <span className="bb-ms-cta" style={{ background: i.acc }}>Cart · 2</span>
        </div>
        <div className="bb-ms-grid">
          {i.items.map(([n, p]) => (
            <div className="bb-ms-card" key={n}>
              <i style={{ background: i.acc }} />
              <b>{n}</b>{p}<br />
              <span style={{ color: i.acc, fontWeight: 700 }}>{g.cta} →</span>
            </div>
          ))}
        </div>
        <BookBar g={g} i={i} />
      </>
    );
  if (type === "app")
    return (
      <div className="bb-ms-phone-wrap">
        <div className="bb-ms-phone" style={{ background: i.bg, color: i.fg }}>
          <div className="bb-ph-top">{i.name}</div>
          {i.items.map(([n, p]) => (
            <div className="bb-ph-card" key={n}><b>{n}</b><br />{p}</div>
          ))}
          <div className="bb-ph-btn" style={{ background: i.acc }}>{g.cta}</div>
          <div className="bb-ph-tabs"><span /><span /><span /><span /></div>
        </div>
        <div className="bb-ms-side">
          <h3>{i.h}</h3>
          <p>{i.sub}</p>
          <span className="bb-ms-cta" style={{ background: i.acc }}>Get the app</span>
        </div>
      </div>
    );
  return (
    <div className="bb-ms-chat">
      <div className="bb-chat-title">{i.name} · Assistant</div>
      <div className="bb-bub bb-u" style={{ background: i.acc }}>{i.q}</div>
      <div className="bb-bub bb-a">{i.a}</div>
      <div className="bb-chips2"><span>{g.cta}</span><span>Talk to a person</span></div>
      <div className="bb-inp">Ask anything… <b style={{ background: i.fg, color: i.bg }}>Send</b></div>
    </div>
  );
}

const Box = ({ w, h, style }: { w: string; h: string; style?: CSSProperties }) => (
  <span className="bb-box" style={{ display: "inline-block", width: w, height: h, ...style }} />
);

function DraftSite({ type }: { type: BriefType }) {
  if (type === "website")
    return (
      <>
        <div className="bb-ms-nav"><Box w="110px" h="24px" /><span className="bb-ms-links"><Box w="40px" h="14px" /><Box w="40px" h="14px" /><Box w="40px" h="14px" /></span></div>
        <div className="bb-ms-hero">
          <div>
            <h3><s>Welcome to our website</s></h3>
            <p>Text goes here. More text here.</p>
            <Box w="140px" h="40px" />
          </div>
          <div className="bb-box" style={{ height: "100%", minHeight: 150 }} />
        </div>
        <div className="bb-ms-book bb-box" style={{ height: 56 }} />
      </>
    );
  if (type === "store")
    return (
      <>
        <div className="bb-ms-nav"><Box w="110px" h="24px" /><Box w="60px" h="24px" /></div>
        <div className="bb-ms-head"><h3><s>Our Products</s></h3></div>
        <div className="bb-ms-grid">
          <div className="bb-ms-card" style={{ height: 150 }} />
          <div className="bb-ms-card" style={{ height: 150 }} />
          <div className="bb-ms-card" style={{ height: 150 }} />
        </div>
      </>
    );
  if (type === "app")
    return (
      <div className="bb-ms-phone-wrap">
        <div className="bb-ms-phone bb-ph-draft">
          <div className="bb-ph-top">Home</div>
          <div className="bb-ph-card" style={{ height: 50 }} />
          <div className="bb-ph-card" style={{ height: 50 }} />
          <div className="bb-ph-card" style={{ height: 50 }} />
        </div>
        <div className="bb-ms-side"><h3><s>Download our app</s></h3></div>
      </div>
    );
  return (
    <div className="bb-ms-chat">
      <div className="bb-bub bb-u">Is it open today?</div>
      <div className="bb-bub bb-a"><s>Sorry, I didn&rsquo;t understand. Please rephrase.</s></div>
      <div className="bb-bub bb-a" style={{ height: 40 }} />
    </div>
  );
}

/* ---------- inline dropdown (custom listbox; native select popups can't be styled) ---------- */
function Pick<K extends string>({
  label, value, options, onChange,
}: { label: string; value: K; options: Record<K, string>; onChange: (v: K) => void }) {
  const keys = Object.keys(options) as K[];
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLSpanElement>(null);
  const id = useId();

  const show = () => { setActive(Math.max(0, keys.indexOf(value))); setOpen(true); };
  const close = (refocus = true) => { setOpen(false); if (refocus) btn.current?.focus(); };
  const choose = (k: K) => { onChange(k); close(); };

  useEffect(() => {
    if (!open || !list.current) return;
    const ul = list.current;
    ul.focus({ preventScroll: true });
    // keep the menu inside the viewport on narrow screens
    ul.style.translate = "0";
    const r = ul.getBoundingClientRect();
    const over = r.right - (document.documentElement.clientWidth - 12);
    if (over > 0) ul.style.translate = `${-Math.min(over, r.left - 12)}px 0`;
    const out = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", out);
    return () => removeEventListener("pointerdown", out);
  }, [open]);

  const onListKey = (e: KeyboardEvent) => {
    const n = keys.length;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % n); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + n) % n); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(n - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(keys[active]); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") close(false);
  };

  return (
    <span className={`bb-pick${open ? " open" : ""}`} ref={wrap}>
      <button
        ref={btn}
        type="button"
        className="bb-pick-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={`${label}: ${options[value]}`}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); } }}
      >
        {options[value]}
        <svg className="bb-chev" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5 11 1.5" /></svg>
      </button>
      {open && (
        <span
          id={id}
          ref={list}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${id}-${active}`}
          className="bb-menu"
          onKeyDown={onListKey}
        >
          {keys.map((k, i) => (
            <span
              key={k}
              id={`${id}-${i}`}
              role="option"
              aria-selected={k === value}
              className={i === active ? "act" : undefined}
              onPointerEnter={() => setActive(i)}
              onClick={() => choose(k)}
            >
              {options[k]}
              {k === value && <svg viewBox="0 0 14 10" aria-hidden="true"><path d="M1 5.2 5 9 13 1" /></svg>}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}

/* ---------- section ---------- */
const START = 38; // resting slider position (% of the draft shown)
const START_NARROW = 52; // phones: show more of the draft so its notes fit
const SWEEP_FROM = 86;

export function BriefBuilder() {
  const { brief, setBrief, requestReview } = useBrief();
  const [pos, setPos] = useState(START);
  const cmp = useRef<HTMLDivElement>(null);
  const sweepRaf = useRef(0);
  const sweepDone = useRef(false);

  const i = IND[brief.industry];
  const g = GOAL[brief.goal];
  const notes: [string, string] = [g.notes[0], TYPE_NOTE[brief.type] || g.notes[1]];

  // Initial sweep: draft slides back from 86% to the resting position when the figure first
  // scrolls into view. Stops as soon as the visitor touches the slider. Skipped for reduced motion.
  useLayoutEffect(() => {
    const el = cmp.current;
    if (!el) return;
    const stop = () => { sweepDone.current = true; cancelAnimationFrame(sweepRaf.current); };
    const rest = el.clientWidth < 520 ? START_NARROW : START;
    if (rest !== START) { setPos(rest); el.style.setProperty("--pos", `${rest}%`); }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { sweepDone.current = true; return; }
    el.style.setProperty("--pos", `${SWEEP_FROM}%`);
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting) || sweepDone.current) return;
      io.disconnect();
      const t0 = performance.now() + 500;
      const step = (now: number) => {
        if (sweepDone.current) return;
        const k = Math.min(Math.max((now - t0) / 1400, 0), 1);
        const e = 1 - Math.pow(1 - k, 4);
        el.style.setProperty("--pos", `${SWEEP_FROM + (rest - SWEEP_FROM) * e}%`);
        if (k < 1) sweepRaf.current = requestAnimationFrame(step);
        else sweepDone.current = true;
      };
      sweepRaf.current = requestAnimationFrame(step);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); stop(); };
  }, []);

  const onSlide = (v: number) => {
    sweepDone.current = true;
    cancelAnimationFrame(sweepRaf.current);
    setPos(v);
    cmp.current?.style.setProperty("--pos", `${v}%`);
  };
  const stopSweep = () => {
    if (sweepDone.current) return;
    sweepDone.current = true;
    cancelAnimationFrame(sweepRaf.current);
    cmp.current?.style.setProperty("--pos", `${pos}%`);
  };

  const scrollTo = (id: string) => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const onReview = () => {
    requestReview();
    scrollTo("critic-step");
    setTimeout(() => document.getElementById("cs-h")?.focus({ preventScroll: true }), 700);
  };

  const onSend = () => {
    setBrief({}); // marks the brief as touched so the contact letter picks it up
    scrollTo("contact");
    setTimeout(() => document.getElementById("cl-name")?.focus({ preventScroll: true }), 700);
  };

  const same = (b: Brief) => b.type === brief.type && b.industry === brief.industry && b.goal === brief.goal;
  const L = BRIEF_LABELS;

  return (
    <section id="brief" className="sec bb" aria-labelledby="bb-h">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow live rv">Use cases</p>
            <h2 className="h2 rv" id="bb-h" style={{ "--d": ".06s" } as CSSProperties}>
              See what we&rsquo;d build for a business like <em>yours</em>.
            </h2>
          </div>
          <p className="lede rv" style={{ "--d": ".12s" } as CSSProperties}>
            Pick a business like yours, or change the lime words. The preview rebuilds as you choose — drag the line to see what our review changes.
          </p>
        </div>

        <div className="bb-cases rv" role="group" aria-label="Example use cases">
          {USE_CASES.map((c) => (
            <button
              key={c.label}
              type="button"
              className="bb-case"
              aria-pressed={same(c.brief)}
              onClick={() => setBrief(c.brief)}
            >
              <span className="bb-case-l">{c.label}</span>
              <span className="bb-case-t">{c.tag}</span>
            </button>
          ))}
        </div>

        <div className="bb-grid">
          <div className="bb-lead rv">
            <p className="bb-sentence">
              We build{" "}
              <Pick label="What to build" value={brief.type} options={L.type} onChange={(v) => setBrief({ type: v })} />{" "}
              for{" "}
              <Pick label="Your business" value={brief.industry} options={L.industry} onChange={(v) => setBrief({ industry: v })} />{" "}
              that{" "}
              <Pick label="Your goal" value={brief.goal} options={L.goal} onChange={(v) => setBrief({ goal: v })} />.
            </p>
            <p className="bb-deck">
              Every brief goes through the same review before anything ships. See what we&rsquo;d question first — or send it to us as it is.
            </p>
            <div className="bb-actions">
              <button type="button" className="btn btn-p" onClick={onReview}>
                Review this brief <span className="ar" aria-hidden="true">→</span>
              </button>
              <a className="btn btn-s" href="#contact" onClick={(e) => { e.preventDefault(); onSend(); }}>
                Send this brief
              </a>
            </div>
          </div>

          <figure className="bb-fig rv" style={{ "--d": ".1s" } as CSSProperties}>
            <div className="bb-frame">
              <div className="bb-chrome" aria-hidden="true">
                <span className="bb-tag">◂ Before</span>
                <span className="bb-url">{brief.type === "app" ? "app preview" : `${i.domain}${brief.type === "store" ? "/shop" : ""}`}</span>
                <span className="bb-tag bb-tag-r">After ▸</span>
              </div>
              <div
                className="bb-cmp"
                ref={cmp}
                style={{ "--pos": `${pos}%` } as CSSProperties}
                onPointerDown={stopSweep}
              >
                <div className={`bb-ms bb-ms-final bb-t-${brief.type}`} style={{ background: i.bg, color: i.fg }} aria-hidden="true">
                  <FinalSite type={brief.type} i={i} g={g} />
                </div>
                <div className={`bb-ms bb-ms-draft bb-t-${brief.type}`} aria-hidden="true">
                  <DraftSite type={brief.type} />
                  <span className="bb-scrib" style={{ left: "3%", top: "11%" }}>{notes[0]}</span>
                  <span className="bb-scrib" style={{ left: "3%", bottom: "22%" }}>{notes[1]}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={pos}
                  onChange={(e) => onSlide(+e.target.value)}
                  onKeyDown={stopSweep}
                  aria-label="Compare first draft and reviewed final design"
                  aria-valuetext={`${pos}% first draft, ${100 - pos}% reviewed design`}
                />
                                <div className="bb-handle" aria-hidden="true" />
                <span className="bb-knob" aria-hidden="true"><svg viewBox="0 0 20 10"><path d="M6 1 2 5l4 4M14 1l4 4-4 4" /></svg></span>
              </div>
            </div>
            <figcaption aria-live="polite">
              Preview: {L.type[brief.type]} for {L.industry[brief.industry]}. Left of the line, a typical first draft — right, after our review.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
