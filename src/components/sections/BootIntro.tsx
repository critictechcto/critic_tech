"use client";

import { useEffect, useRef, useState } from "react";
import "./intro.css";

/*
 * Boot scan — plays on every load (~2.6 s). Only the visible "Skip intro" button ends it early.
 * html.intro-on / intro-lock / intro-still are set before first paint by the inline script in layout.tsx
 * (?nointro skips it; a 4.5 s failsafe there covers the case where this component never hydrates).
 * Hand-off: window CustomEvent "ct:intro-done" (+ html[data-intro-done]); detail.line, when present,
 * returns the scan line's viewport y so the hero lens can boot exactly where the line folds into it.
 */

export type IntroDoneDetail = { line?: () => number | null };

const WORD = "critic tech";
const G = "{}<>/;=()[]*+#&|$_:01".split("");
const CHECKS = ["design", "code", "speed", "accessibility"];
const TOTAL = 2600;
const DOWN = 1300;
const WIPE = 760;
const WIPE_AT = TOTAL - WIPE;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function handoff(line?: () => number | null) {
  const root = document.documentElement;
  if (root.dataset.introDone) return;
  root.dataset.introDone = "1";
  dispatchEvent(new CustomEvent<IntroDoneDetail>("ct:intro-done", { detail: { line } }));
}

export function BootIntro() {
  const [gone, setGone] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const root = document.documentElement;
    const w = window as Window & { __ctIntroFS?: number };

    // Hydrated late (slow network): the CSS failsafe has already shown the intro for ~3.6 s and is fading it out.
    // Don't bring it back for a second full run; hand off straight to the page.
    const late = performance.now() > 3300;
    if (!el || !root.classList.contains("intro-on") || late) {
      if (late) clearTimeout(w.__ctIntroFS);
      root.classList.remove("intro-on", "intro-lock", "intro-still");
      setGone(true);
      handoff();
      return;
    }

    // this component now owns the timing: cancel the head-script and CSS failsafes
    clearTimeout(w.__ctIntroFS);
    el.classList.add("intro-live");

    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const still = RM || root.classList.contains("intro-still");
    const $ = <T extends Element>(s: string) => el.querySelector<T>(s)!;
    const line = $<HTMLElement>(".intro-line");
    const hot = $<HTMLElement>(".intro-hot");
    const pct = $<HTMLElement>(".intro-pct");
    const skipBtn = $<HTMLButtonElement>(".intro-skip");

    // page behind is not reachable while the intro plays
    const behind = [...document.body.children].filter(
      (n): n is HTMLElement => n instanceof HTMLElement && n !== el && !n.contains(el) && n.tagName !== "SCRIPT" && !n.inert,
    );
    behind.forEach((n) => (n.inert = true));

    const rg = () => G[(Math.random() * G.length) | 0];
    const cells = [...el.querySelectorAll<HTMLElement>(".intro-c:not(.intro-sp)")].map((c) => ({
      c,
      g: c.querySelector<HTMLElement>(".intro-g")!,
      at: 430 + Number(c.dataset.i) * 72,
    }));
    const ticks = [...el.querySelectorAll<HTMLElement>(".intro-checks li")].map((li, i) => ({ li, at: 640 + i * 270 }));
    const allOn = () => {
      cells.forEach((o) => o.c.classList.add("intro-ok"));
      ticks.forEach((o) => o.li.classList.add("intro-ok"));
    };

    let raf = 0;
    let fr = 0;
    let ended = false;
    let leaving = false;
    let lineY = innerHeight;
    const timers: number[] = [];
    const T0 = performance.now();

    function end() {
      if (ended) return;
      ended = true;
      cancelAnimationFrame(raf);
      const hadFocus = el!.contains(document.activeElement);
      behind.forEach((n) => (n.inert = false));
      root.classList.remove("intro-on", "intro-lock", "intro-still");
      handoff();
      if (hadFocus) document.querySelector<HTMLElement>(".mark")?.focus({ preventScroll: true });
      setGone(true);
    }
    function skip() {
      if (ended || leaving) return;
      leaving = true;
      allOn();
      handoff();
      if (still) return end();
      el!.classList.add("intro-out");
      timers.push(window.setTimeout(end, 420));
    }
    skipBtn.addEventListener("click", skip);

    if (still) {
      // reduced motion: the finished frame, held for the same time, then removed without animation
      allOn();
      pct.textContent = "scan 100%";
      timers.push(window.setTimeout(end, TOTAL));
    } else {
      const frame = (now: number) => {
        if (ended || leaving) return;
        const t = now - T0;
        const vh = innerHeight;
        const wp = clamp((t - WIPE_AT) / WIPE, 0, 1);
        const we = ease(wp);
        const y = (t < WIPE_AT ? ease(clamp(t / DOWN, 0, 1)) : 1 - we) * (vh - 1);
        lineY = wp > 0 ? y : vh;
        line.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
        hot.style.transform = `translate3d(0,${(y - 160).toFixed(1)}px,0)`;
        hot.style.backgroundPosition = `0 ${(160 - y).toFixed(1)}px`;
        if (wp > 0) el!.style.clipPath = `inset(0 0 ${(we * 100).toFixed(2)}% 0)`;
        const cycle = ++fr % 3 === 0;
        cells.forEach((o) => {
          if (o.c.classList.contains("intro-ok")) return;
          if (t >= o.at) o.c.classList.add("intro-ok");
          else if (cycle) o.g.textContent = rg();
        });
        ticks.forEach((o) => t >= o.at && o.li.classList.add("intro-ok"));
        pct.textContent = `scan ${String(Math.round(clamp(t / WIPE_AT, 0, 1) * 100)).padStart(3, "0")}%`;
        // hand over to the hero: it starts its entrance now and boots the lens when the line reaches it
        if (t >= WIPE_AT - 120) handoff(() => (ended || leaving ? null : lineY));
        if (wp >= 1) end();
        else raf = requestAnimationFrame(frame);
      };
      timers.push(window.setTimeout(end, TOTAL + 700)); // safety net if animation frames are throttled
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      skipBtn.removeEventListener("click", skip);
      if (!ended) behind.forEach((n) => (n.inert = false));
    };
  }, []);

  if (gone) return null;

  let ci = -1;
  return (
    <div className="intro" id="intro" ref={ref}>
      <div className="intro-hot" aria-hidden="true" />
      <div className="intro-line" aria-hidden="true" />
      <p className="intro-top" aria-hidden="true">
        <span className="intro-name">critic tech</span> / pre-ship review
      </p>
      <button className="intro-skip" type="button">
        Skip intro
      </button>
      <div className="intro-mid" aria-hidden="true">
        <p className="intro-word">
          {[...WORD].map((ch, i) => {
            if (ch === " ") return <span key={i} className="intro-c intro-sp intro-ok" />;
            ci++;
            return (
              <span key={i} className="intro-c" data-i={i}>
                <span className="intro-ch">{ch}</span>
                <span className="intro-g">{G[(ci * 5 + 3) % G.length]}</span>
              </span>
            );
          })}
        </p>
        <ul className="intro-checks">
          {CHECKS.map((c) => (
            <li key={c}>
              {c}
              <b>
                <span className="intro-dot">·</span>
                <span className="intro-tick">✓</span>
              </b>
            </li>
          ))}
          <li className="intro-pass">— review passed</li>
        </ul>
      </div>
      <p className="intro-pct" aria-hidden="true">
        scan 000%
      </p>
    </div>
  );
}
