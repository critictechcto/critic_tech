"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import "./teardown.css";

/* The teardown: a sticky scroll scene that separates a product into four layers and reassembles it. */

const LAYERS = [
  {
    name: "Design",
    text: "Wireframes and UI with your real content, checked on a budget Android phone — not just a big monitor.",
    sr: " Delivered: wireframes with real content, a UI kit with design tokens, tests on a budget Android phone, sign-off before code.",
    spec: ["Wireframes with your real content", "UI kit and design tokens", "Tested on a budget Android phone", "Signed off before any code"],
  },
  {
    name: "Front-end",
    text: "Typed, component-based code. Accessibility checks, speed budgets and a second engineer's review on every merge.",
    sr: " Delivered: TypeScript components, WCAG 2.2 AA checks, a speed budget, a second engineer's review.",
    spec: ["TypeScript components", "WCAG 2.2 AA checks on every merge", "Speed budget: LCP under 2.5 s", "A second engineer's review"],
  },
  {
    name: "API",
    text: "Documented endpoints with validation, auth and rate limits. Payments, GST and WhatsApp wired in properly.",
    sr: " Delivered: documented endpoints, auth and validation, UPI, GST and WhatsApp integrations, an audit log.",
    spec: ["Documented endpoints (OpenAPI)", "Auth, validation, rate limits", "UPI, GST and WhatsApp wired in", "Audit log of every change"],
  },
  {
    name: "Cloud",
    text: "Hosting, backups, monitoring and alerts — set up so nothing depends on one person's laptop.",
    sr: " Delivered: hosting and CDN, tested daily backups, uptime alerts, handover documents.",
    spec: ["Hosting and CDN", "Daily backups, restores tested", "Uptime alerts to a person", "Handover docs — no single laptop"],
  },
];
const DONE_LIST = ["Design signed off", "Code reviewed by a second engineer", "API documented", "Backups restored once, on purpose"];
const IDLE_LIST = ["Hover a layer to see what we deliver there", "Or pick L1–L4 from the list"];

const P0 = 0.17;
const STEP = 0.155;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const cssVars = (v: Record<string, string | number>) => v as CSSProperties;

type View = { scrollA: number; hovA: number; selA: number; done: boolean; state: string };

// prefers-reduced-motion as a subscribable store (server snapshot: full motion)
const RMQ = "(prefers-reduced-motion: reduce)";
const rmSubscribe = (cb: () => void) => { const m = matchMedia(RMQ); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };
const rmSnapshot = () => matchMedia(RMQ).matches;
const rmServer = () => false;

export function Teardown() {
  const tdRef = useRef<HTMLElement>(null);
  const rm = useSyncExternalStore(rmSubscribe, rmSnapshot, rmServer);
  const [v, setV] = useState<View>({ scrollA: -1, hovA: -1, selA: -1, done: false, state: "assembled — scroll to inspect" });

  useEffect(() => {
    const td = tdRef.current;
    if (!td || rm) return; // reduced motion: static, fully separated stack (see teardown.css)
    const update = () => {
      const r = td.getBoundingClientRect(), total = Math.max(1, r.height - innerHeight);
      const p = clamp(-r.top / total, 0, 1);
      const e = ss(0.03, P0, p) * (1 - ss(0.8, 0.9, p));
      const a = p >= P0 && p < P0 + STEP * 4 ? Math.min(3, Math.floor((p - P0) / STEP)) : -1;
      td.style.setProperty("--p", p.toFixed(4));
      td.style.setProperty("--e", e.toFixed(4));
      const dn = p >= 0.9;
      const s = p < 0.03 ? "assembled — scroll to inspect" : p < P0 ? "separating layers…" : a >= 0 ? `reviewing L${a + 1} · ${LAYERS[a].name}` : !dn ? "reassembling…" : "review passed — ready to ship";
      setV((prev) => (prev.scrollA === a && prev.done === dn && prev.state === s ? prev : { ...prev, scrollA: a, done: dn, state: s }));
    };
    let ticking = false, raf = 0;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      raf = requestAnimationFrame(() => { ticking = false; update(); });
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [rm]);

  const jump = useCallback((i: number) => {
    if (rm) {
      setV((p) => ({ ...p, selA: p.selA === i ? -1 : i }));
      return;
    }
    const td = tdRef.current;
    if (!td) return;
    const total = td.offsetHeight - innerHeight;
    scrollTo({ top: td.getBoundingClientRect().top + scrollY + total * (P0 + STEP * i + STEP / 2), behavior: "smooth" });
  }, [rm]);
  const hover = (i: number) => (e: RPointerEvent) => { if (e.pointerType !== "touch") setV((p) => ({ ...p, hovA: i })); };
  const unhover = (i: number) => () => setV((p) => (p.hovA === i ? { ...p, hovA: -1 } : p));

  const done = rm || v.done;
  const stateText = rm ? "four layers · each one reviewed" : v.state;
  const a = v.hovA >= 0 ? v.hovA : rm ? v.selA : v.scrollA;
  const now = a >= 0 ? LAYERS[a].text : done ? "Reassembled. Reviewed at every layer." : "Scroll, or pick a layer, to separate them.";
  const [head, tail, list, idle] =
    a >= 0 ? [`L${a + 1} · ${LAYERS[a].name}`, "4/4 passed", LAYERS[a].spec, false]
    : done ? ["All layers", "16/16 passed", DONE_LIST, false]
    : ["Inspector", "idle", IDLE_LIST, true];
  const on = (i: number) => (a === i ? "td-on" : undefined);
  const layerProps = (i: number, z: number, cls: string) => ({
    className: `td-layer ${cls}${a === i ? " td-on" : ""}`,
    style: cssVars({ "--i": z }),
    onPointerEnter: hover(i),
    onPointerLeave: unhover(i),
    onClick: () => jump(i),
  });

  return (
    <section
      className={`td${a >= 0 ? " td-has-active" : ""}${done ? " td-done" : ""}`}
      id="teardown"
      aria-labelledby="td-h"
      ref={tdRef}
    >
      <div className="td-sticky">
        <div className="wrap td-grid">
          <div className="td-copy">
            <p className="eyebrow live">The teardown</p>
            <h2 className="h2" id="td-h">
              Every product has four layers. We <em>inspect</em> all of them.
            </h2>
            <ol className="td-list">
              {LAYERS.map((l, i) => (
                <li key={l.name} className={on(i)}>
                  <h3>
                    <button
                      className="td-b"
                      type="button"
                      aria-current={a === i ? "step" : undefined}
                      onClick={() => jump(i)}
                      onPointerEnter={hover(i)}
                      onPointerLeave={unhover(i)}
                    >
                      <span className="td-n">L{i + 1}</span>
                      <span className="td-t">{l.name}</span>
                      <span className="td-go" aria-hidden="true">inspect →</span>
                      <span className="sr"> — inspect this layer</span>
                    </button>
                  </h3>
                  <p>
                    {l.text}
                    <span className="sr">{l.sr}</span>
                  </p>
                </li>
              ))}
            </ol>
            <p className="td-hint">Pick a layer to jump to it — or hover the stack to inspect.</p>
            <p className="td-now" aria-hidden="true">{now}</p>
          </div>

          <div className="td-stage">
            <div className="td-spec" aria-hidden="true">
              <p className="td-spec-h">
                <span>{head}</span>
                <span>{tail}</span>
              </p>
              <ul>
                {list.map((s, k) => (
                  <li key={`${head}-${k}`} className={idle ? "td-idle" : undefined} style={cssVars({ "--k": k })}>
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            <div className="td-stack" aria-hidden="true">
              <div {...layerProps(3, 0, "td-ly-cloud")}>
                <svg className="td-cloud" viewBox="0 0 420 280">
                  <g className="td-cl-wire" strokeDasharray="3 3">
                    <path d="M95 52 V118 M95 52 H226 V118 M150 133 H180 M120 148 V210 M282 133 H320 V88 M282 133 H320 V170 M370 103 V160 M346 186 V214" />
                  </g>
                  <g className="td-cl-node">
                    <rect x="40" y="36" width="110" height="32" rx="6" />
                    <rect x="40" y="118" width="110" height="30" rx="6" />
                    <rect x="180" y="118" width="102" height="30" rx="6" />
                    <rect x="320" y="72" width="88" height="30" rx="6" />
                    <rect x="320" y="158" width="88" height="30" rx="6" />
                    <rect x="290" y="214" width="118" height="30" rx="6" />
                    <rect x="40" y="210" width="130" height="30" rx="6" />
                  </g>
                  <circle className="td-cl-dot" cx="52" cy="52" r="3" />
                  <text x="62" y="56">edge · CDN</text>
                  <text x="54" y="137">app · 1</text>
                  <text x="194" y="137">app · 2</text>
                  <text x="332" y="91">postgres</text>
                  <text x="332" y="177">replica</text>
                  <text x="302" y="233">backups · daily</text>
                  <text x="54" y="229">alerts · uptime</text>
                </svg>
                <span className="td-tag">L4 · Cloud</span>
              </div>

              <div {...layerProps(2, 1, "td-ly-api")}>
                <div className="td-api">
                  <p><b>GET</b>/v1/orders<i>200</i></p>
                  <p><b>POST</b>/v1/orders<i>201</i></p>
                  <p><b>POST</b>/v1/payments/upi<i>200</i></p>
                  <p><b>GET</b>/v1/gst/summary?month=11<i>200</i></p>
                  <p><b>POST</b>/v1/notify/whatsapp<i>202</i></p>
                </div>
                <span className="td-api-foot">auth · validation · rate limits · audit log</span>
                <span className="td-tag">L3 · API</span>
              </div>

              <div {...layerProps(1, 2, "td-ly-front")}>
                <div className="td-wf" style={{ left: 8, right: 8, top: 6, height: 18, paddingTop: 2 }}>&lt;TopBar /&gt;</div>
                <div className="td-wf" style={{ left: 8, top: 32, bottom: 8, width: 52 }}>&lt;Nav /&gt;</div>
                <div className="td-wf" style={{ left: 70, right: 8, top: 36, height: 24 }}>&lt;PageHeader action={"{"}&lt;Button /&gt;{"}"} /&gt;</div>
                <div className="td-wf" style={{ left: 70, top: 68, width: "calc(50% - 43px)", height: 46 }}>&lt;Stat /&gt;</div>
                <div className="td-wf" style={{ right: 8, top: 68, width: "calc(50% - 43px)", height: 46 }}>&lt;Stat /&gt;</div>
                <div className="td-wf" style={{ left: 70, right: 8, top: 122, bottom: 38 }}>&lt;OrderTable rows={"{orders}"} /&gt;</div>
                <span className="td-tag">L2 · Front-end</span>
              </div>

              <div {...layerProps(0, 3, "td-ly-design")}>
                <div className="td-ui-top"><i /><i /><i /><span>sample · orders</span></div>
                <div className="td-ui-body">
                  <div className="td-ui-side"><b /><b /><b /><b /><b /></div>
                  <div className="td-ui-main">
                    <div className="td-ui-h">Orders <span className="td-ui-btn">New campaign</span></div>
                    <div className="td-ui-cards">
                      <div><small>Orders this week</small><strong>₹1,48,200</strong></div>
                      <div><small>Paid via UPI</small><strong>₹1,12,900</strong></div>
                    </div>
                    <div className="td-ui-rows">
                      <p><span>#1042 · 25L heater</span><span>Paid</span></p>
                      <p><span>#1041 · Room booking</span><span>COD</span></p>
                      <p><span>#1040 · 2 × filter</span><span>Paid</span></p>
                    </div>
                  </div>
                </div>
                <span className="td-tag">L1 · Design</span>
                <span className="td-stamp">REVIEW PASSED</span>
              </div>
            </div>

            <div className="td-end">
              <p className={`td-state${done && !rm ? " td-ok" : ""}`}>{stateText}</p>
              <a className="btn btn-p btn-sm td-cta" href="#contact">
                Start a project <span className="ar" aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
        <div className="td-bar"><i /></div>
      </div>
    </section>
  );
}
