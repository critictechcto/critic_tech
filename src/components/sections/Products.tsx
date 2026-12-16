"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from "react";
import { visibleProducts } from "@/content/site";
import "./products.css";

/* ── shared demo plumbing ── */

const RM_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeRM = (cb: () => void) => {
  const mq = matchMedia(RM_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
/** Reduced-motion preference, read at render. The server snapshot is `true`, so the prerendered HTML is each demo's final, still state. */
function useReducedMotion() {
  return useSyncExternalStore(subscribeRM, () => matchMedia(RM_QUERY).matches, () => true);
}

/**
 * Steps a demo through `durations.length` states (the last one is the finished state, held, then the loop restarts).
 * Runs only while the demo is on screen and motion is allowed; the first time it scrolls into view it starts from step 0.
 * With reduced motion (and on the server) it always returns the final step.
 */
function useStepLoop(ref: RefObject<HTMLElement | null>, durations: readonly number[], rm: boolean) {
  const end = durations.length - 1;
  const [step, setStep] = useState(end);
  const [inView, setInView] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting && !started.current) {
          started.current = true;
          setStep(0);
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  useEffect(() => {
    if (rm || !inView) return;
    const id = setTimeout(() => setStep((s) => (s >= end ? 0 : s + 1)), durations[step]);
    return () => clearTimeout(id);
  }, [rm, inView, step, durations, end]);

  return rm ? end : step;
}

const Check = () => (
  <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
    <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ── UpChatz: a shop bot sells a water heater inside a chat (sample) ── */

//                  0 empty · 1 ask · 2 typing · 3 product · 4 add · 5 cart · 6 pay link · 7 paying · 8 confirmed
const UC_STEPS = [700, 1100, 1000, 1900, 1000, 1600, 1600, 1200, 4200] as const;
const UC_RAIL: [string, number][] = [
  ["Customer asks", 1],
  ["Product card", 3],
  ["Cart", 5],
  ["UPI payment link", 6],
  ["Order confirmed", 8],
];

function UpchatzDemo({ rm, label }: { rm: boolean; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const s = useStepLoop(box, UC_STEPS, rm);
  const typing = s === 2 || s === 7;
  const current = UC_RAIL.reduce((a, [, at], i) => (s >= at ? i : a), -1);

  return (
    <div className="pd-demo pd-uc" ref={box} role="img" aria-label={label}>
      <div className="pd-uc-in" aria-hidden="true">
        <div className="pd-phone">
          <div className="pd-ph-head">
            <span className="pd-ph-av">S</span>
            <span>UpChatz · shop bot · sample chat</span>
          </div>
          <div className="pd-ph-msgs">
            {s >= 1 && <p className="pd-b me">Hi, do you have the 25L heater?</p>}
            {s >= 3 && (
              <div className="pd-b bot pd-prod">
                <span className="pd-prod-txt">Yes, in stock:</span>
                <div className="pd-prod-row">
                  <span className="pd-prod-img">25 L</span>
                  <span>
                    <b>Storage water heater · 25 L</b>
                    <em>₹7,490 · free delivery</em>
                  </span>
                </div>
                <div className="pd-prod-btns">
                  <span className={s >= 4 ? "on" : undefined}>Add to cart</span>
                  <span>More details</span>
                </div>
              </div>
            )}
            {s >= 4 && <p className="pd-b me">Add to cart</p>}
            {s >= 5 && (
              <div className="pd-b bot pd-cart">
                <b>Your cart · 1 item</b>
                <span>
                  <i>Water heater 25 L × 1</i>
                  <i>₹7,490</i>
                </span>
                <span>
                  <i>Delivery</i>
                  <i>Free</i>
                </span>
                <span className="tot">
                  <i>Total</i>
                  <i>₹7,490</i>
                </span>
              </div>
            )}
            {s >= 6 && (
              <div className="pd-b bot pd-pay">
                <span>Tap to pay securely.</span>
                <span className={s >= 7 ? "pd-pay-btn on" : "pd-pay-btn"}>Pay ₹7,490 via UPI</span>
              </div>
            )}
            {s >= 8 && (
              <div className="pd-b bot pd-done">
                <span className="pd-done-ic">
                  <Check />
                </span>
                <span>
                  <b>Order #1042 confirmed</b>
                  <em>Payment received via UPI</em>
                </span>
              </div>
            )}
            {typing && (
              <p className="pd-b bot pd-typing">
                <i />
                <i />
                <i />
              </p>
            )}
          </div>
          <div className="pd-ph-input">
            <span>Message</span>
          </div>
        </div>
        <ol className="pd-rail">
          {UC_RAIL.map(([t], i) => (
            <li key={t} className={i < current ? "done" : i === current ? "now" : undefined}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {t}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ── internroll.in (live): one student's online internship, from enrolment to a verifiable certificate (sample) ── */

//                  0 choosing · 1 enrolled · 2 offer letter · 3 project 1 · 4 project 2 · 5 certificate
const IR_STEPS = [900, 1500, 1400, 1400, 1600, 4200] as const;
const IR_STAGES = ["Enrolled", "Offer letter", "Project 1", "Project 2", "Certificate"];
const irShort = (t: string) => (t === "Offer letter" ? "Offer" : t === "Certificate" ? "Cert." : t);
const IR_LOG = [
  "Choosing a programme…",
  "Enrolled · Python Programming Internship",
  "Offer letter issued",
  "Project 1 submitted · mentor reviewed",
  "Project 2 submitted · mentor reviewed",
  "Certificate issued · verifiable online",
];
const IR_CHECKS = ["beginner friendly", "real projects", "certificate included"];

function InternrollDemo({ rm, label }: { rm: boolean; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const s = useStepLoop(box, IR_STEPS, rm);
  const projects = s >= 4 ? 2 : s >= 3 ? 1 : 0;

  return (
    <div className="pd-demo pd-ir" ref={box} role="img" aria-label={label}>
      <div className="pd-ir-in" aria-hidden="true">
        <div className="pd-ir-head">
          <span>internroll · sample</span>
          <span>student dashboard</span>
        </div>
        <div className="pd-ir-body">
          <div className="pd-ir-left">
            <div className="pd-ir-job">
              <b>Python Programming Internship</b>
              <span>Online · self-paced</span>
              <span>30 days · mentor support</span>
            </div>
            <div className={s >= 1 ? "pd-ir-scam on" : "pd-ir-scam"}>
              <span className="pd-ir-scam-ic">{s >= 1 ? <Check /> : null}</span>
              {s >= 1 ? "Enrolment confirmed" : "Enrolling…"}
            </div>
            <ul className="pd-ir-checks">
              {IR_CHECKS.map((c) => (
                <li key={c} className={s >= 1 ? "on" : undefined}>
                  <Check />
                  {c}
                </li>
              ))}
            </ul>
            <div className="pd-ir-port">
              <span>Portfolio</span>
              <b key={projects} className={s === 3 || s === 4 ? "bump" : undefined}>
                {projects}
              </b>
              <span>projects</span>
            </div>
          </div>
          <ol className="pd-ir-steps" style={{ "--p": Math.max(0, s - 1) / 4 } as CSSProperties}>
            {IR_STAGES.map((t, i) => {
              const at = i + 1;
              return (
                <li key={t} className={s > at || (s === at && at === 5) ? "done" : s === at ? "now" : undefined}>
                  <span className="dot">{s >= at ? <Check /> : null}</span>
                  {t === irShort(t) ? (
                    t
                  ) : (
                    <span>
                      <span className="lg">{t}</span>
                      <span className="sm">{irShort(t)}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
        <p className="pd-ir-log" key={s}>
          {IR_LOG[s]}
        </p>
      </div>
    </div>
  );
}

/* ── section ── */

const DEMO = {
  upchatz: {
    label:
      "Animated sample chat: a customer asks a shop bot for a 25-litre water heater, gets a product card, adds it to the cart, pays ₹7,490 through a UPI payment link and receives a confirmation for order 1042.",
    View: UpchatzDemo,
  },
  internroll: {
    label:
      "Animated sample: a student enrols in a 30-day online Python internship, receives an offer letter, submits two mentor-reviewed projects, and gets a certificate that can be verified online.",
    View: InternrollDemo,
  },
} as const;

export function Products() {
  const rm = useReducedMotion();
  return (
    <section className="sec" id="products" aria-labelledby="pr-h" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow rv">Products</p>
            <h2 className="h2 rv" id="pr-h">
              We build for clients. We also build for <em>ourselves</em>.
            </h2>
          </div>
          <p className="lede rv">
            {visibleProducts.length === 1
              ? "UpChatz, our own product, is launching soon for businesses that sell on WhatsApp. Building our own software keeps us honest about yours."
              : "Two products of our own: internroll.in, already live, gives students real online internships; UpChatz, launching soon, is for businesses that sell on WhatsApp. Running our own software keeps us honest about yours."}
          </p>
        </div>
        <div className={visibleProducts.length === 1 ? "pd-grid one" : "pd-grid"}>
          {visibleProducts.map((p, i) => {
            const { label, View } = DEMO[p.key];
            return (
              <article
                key={p.key}
                className="pd-card rv"
                style={i ? ({ "--d": `${i * 0.08}s` } as CSSProperties) : undefined}
                aria-labelledby={`pd-${p.key}`}
              >
                <div className="pd-top">
                  <h3 id={`pd-${p.key}`}>{p.name}</h3>
                  <span className={`pd-chip ${p.tone}`}>{p.status}</span>
                </div>
                <p className="pd-domain">
                  {p.domain} · {p.status.toLowerCase()}
                </p>
                <p className="pd-for">{p.for}</p>
                <p className="pd-desc">{p.desc}</p>
                <View rm={rm} label={label} />
                <div className="pd-foot">
                  <a href={p.href} {...(p.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
                    {p.cta} <span aria-hidden="true">→</span>
                  </a>
                  <Link href={`/products/${p.key}/`} className="pd-more">
                    Details<span className="sr"> about {p.name}</span> <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
