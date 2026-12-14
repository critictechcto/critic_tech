"use client";

import { useRef, useState, type FocusEvent, type PointerEvent } from "react";
import { services } from "@/content/site";
import "./services.css";

type Service = (typeof services)[number];

/**
 * One expandable row. Behaviour ported from concept 2:
 * - mouse/pen hover opens, leaving closes (unless pinned by a click or keyboard-focused)
 * - focus opens, blur closes unless pinned
 * - click / tap toggles the pinned state
 */
function SvcRow({ s, i }: { s: Service; i: number }) {
  const [open, setOpen] = useState(false);
  const pinned = useRef(false);
  const li = useRef<HTMLLIElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const bodyId = `svc-body-${s.key}`;

  const onEnter = (e: PointerEvent) => {
    if (e.pointerType !== "touch") setOpen(true);
  };
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const b = btn.current;
    const kbFocused = !!b && !!li.current?.contains(document.activeElement) && b.matches(":focus-visible");
    setOpen(pinned.current || kbFocused);
  };
  const onBlur = (e: FocusEvent) => {
    if (li.current?.contains(e.relatedTarget as Node | null)) return;
    setOpen(pinned.current);
  };

  return (
    <li
      ref={li}
      className="svc rv"
      data-open={open ? "true" : "false"}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onFocus={() => setOpen(true)}
      onBlur={onBlur}
    >
      <button
        ref={btn}
        className="svc-head"
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => {
          pinned.current = !pinned.current;
          setOpen(pinned.current);
        }}
      >
        <span className="svc-n">{String(i + 1).padStart(2, "0")}</span>
        <span className="svc-t">{s.title}</span>
        <span className="svc-s">{s.summary}</span>
        <span className="svc-x" aria-hidden="true" />
      </button>
      <div className="svc-body" id={bodyId}>
        <div>
          <ul className="svc-caps">
            {s.caps.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p className="svc-stack">{s.stack}</p>
        </div>
      </div>
    </li>
  );
}

export function Services() {
  return (
    <section className="sec" id="services" aria-labelledby="svc-h">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow rv">Services</p>
            <h2 className="h2 rv" id="svc-h">
              Six disciplines. One team that <em>reviews</em> all of them.
            </h2>
          </div>
          <p className="lede rv">
            Most projects need more than one of these. You get one team, one plan and one person accountable — hover or
            tap a row for what&apos;s inside.
          </p>
        </div>
        <ol className="svc-list">
          {services.map((s, i) => (
            <SvcRow key={s.key} s={s} i={i} />
          ))}
        </ol>
      </div>
    </section>
  );
}
