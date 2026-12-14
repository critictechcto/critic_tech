"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { work } from "@/content/site";
import "./works.css";

export function Works() {
  const list = useRef<HTMLOListElement>(null);
  const peek = useRef<HTMLDivElement>(null);

  // Floating preview that follows the pointer — fine pointers only (CSS also hides it on touch).
  useEffect(() => {
    const ls = list.current;
    const pk = peek.current;
    if (!ls || !pk || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const arts = [...pk.querySelectorAll<HTMLElement>(".wk-art")];
    // screenshots load on the first hover, not with the page
    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      pk.querySelectorAll<HTMLImageElement>("img[data-src]").forEach((im) => (im.src = im.dataset.src!));
    };
    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, shown = false;

    const show = (k: string | undefined) => {
      load();
      arts.forEach((el) => el.classList.toggle("on", el.dataset.k === k));
      pk.classList.add("show");
      shown = true;
    };
    const hide = () => {
      pk.classList.remove("show");
      shown = false;
    };
    const loop = () => {
      const f = rm ? 1 : 0.16;
      x += (tx - x) * f;
      y += (ty - y) * f;
      pk.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      raf = Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    const moveTo = (nx: number, ny: number, jump?: boolean) => {
      tx = clamp(nx, 12, innerWidth - 340);
      ty = clamp(ny, 76, innerHeight - 240);
      if (jump || !shown) {
        x = tx;
        y = ty;
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const caseOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>(".wk-case") : null);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const c = caseOf(e.target);
      if (!c) return;
      moveTo(e.clientX + 28, e.clientY - 110);
      show(c.dataset.k);
    };
    const onFocusIn = (e: FocusEvent) => {
      const c = caseOf(e.target);
      if (!c) return;
      const r = c.getBoundingClientRect();
      moveTo(r.right - 340, r.bottom + 12, true);
      show(c.dataset.k);
    };
    const onScroll = () => {
      if (shown && !ls.matches(":hover")) hide();
    };

    ls.addEventListener("pointermove", onMove);
    ls.addEventListener("pointerleave", hide);
    ls.addEventListener("focusin", onFocusIn);
    ls.addEventListener("focusout", hide);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ls.removeEventListener("pointermove", onMove);
      ls.removeEventListener("pointerleave", hide);
      ls.removeEventListener("focusin", onFocusIn);
      ls.removeEventListener("focusout", hide);
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="sec" id="work" aria-labelledby="wk-h">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow rv">Selected work</p>
            <h2 className="h2 rv" id="wk-h">
              Recent work, built to be <em>looked at</em> closely.
            </h2>
          </div>
          <p className="lede rv">
            Results belong to our clients, so we let them share the numbers. Every site here is live — open any of them.
          </p>
        </div>
        <ol className="wk-cases" ref={list}>
          {work.map((w, i) => (
            <li className="rv" key={w.key}>
              <Link className="wk-case" href={`/work/${w.key}/`} data-k={w.key}>
                <span className="wk-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="wk-name">{w.name}</span>
                <span className="wk-sec">
                  {w.sector}
                  {w.place ? ` · ${w.place}` : ""}
                </span>
                <span className="wk-built">{w.built}</span>

                <span className="wk-arr" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <div className="wk-peek" ref={peek} aria-hidden="true">
        <div className="wk-peek-in">
          {work.map((w) => (
            <div key={w.key} className="wk-art" data-k={w.key}>
              {/* eslint-disable-next-line @next/next/no-img-element -- decorative, src set on first hover */}
              <img data-src={`/work/${w.key}-sm.webp`} alt="" width={640} height={400} />
              <span className="wk-art-cap">{w.host}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
