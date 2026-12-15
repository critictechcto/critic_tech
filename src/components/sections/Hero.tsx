"use client";

import { useEffect, useRef, type CSSProperties, type Ref } from "react";
import { site } from "@/content/site";
import type { IntroDoneDetail } from "./BootIntro";
import "./hero.css";

const d = (v: string) => ({ "--d": v }) as CSSProperties;

/** The hero copy. Rendered twice: the real copy, and an inert wireframe twin shown inside the x-ray lens. */
function HeroCopy({ xr, innerRef }: { xr?: boolean; innerRef: Ref<HTMLDivElement> }) {
  const tab = xr ? -1 : undefined;
  return (
    <div className={`wrap hero-in${xr ? " hero-xr-in" : ""}`} ref={innerRef}>
      <p className="eyebrow live hero-hv">Software studio &amp; product company · {site.location}</p>
      <h1 id={xr ? undefined : "hero-h"} className="hero-hv" style={d(".06s")}>
        Software that survives <em>scrutiny</em>.
      </h1>
      <p className="lede hero-hv" style={d(".2s")}>
        {site.description}
      </p>
      <div className="hero-ctas hero-hv" style={d(".3s")}>
        <a className="btn btn-p" href="#contact" tabIndex={tab}>
          Start a project <span className="ar" aria-hidden="true">→</span>
        </a>
        <a className="btn btn-s" href="#products" tabIndex={tab}>
          Explore products
        </a>
      </div>
    </div>
  );
}

const CH = ["{", "}", "<", ">", "/", ";", "=", "0", "1", "(", ")", "[", "]", "*", "+", "#", "&", "|", "$", "_", ":", "."];
const WD = ["const", "fn", "let", "=>", "if", "0x", "//", "&&", "null", "true", "!=", "{}"];
const GAP = 22;
const M = 1.16;
const HALO = 90;
const BOOT = 850;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const hinRef = useRef<HTMLDivElement>(null);
  const clRef = useRef<HTMLDivElement>(null);
  const xyRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hero = heroRef.current, cv = cvRef.current, hin = hinRef.current, cl = clRef.current, xy = xyRef.current;
    const ctx = cv?.getContext("2d");
    if (!hero || !cv || !hin || !cl || !xy || !ctx) return;
    const doc = document, root = doc.documentElement;
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const MONO = getComputedStyle(xy).fontFamily || "ui-monospace, monospace";
    const L = { x: 0, y: 0, tx: 0, ty: 0 };
    let W = 0, H = 0, R = 160, running = false, raf = 0, ptr = false, last = 0, n = 0, bootT = -1, settled = false;
    let xa = 0, xrOn = false, block = false, overTag = "", inView = false, alive = true;
    let rects: { x: number; y: number; w: number; h: number }[] = [];
    let lineFn: (() => number | null) | null = null;
    const timers: number[] = [];
    // canvas colours come from the theme (hero.css --hero-*), re-read whenever the theme changes
    const P = { dot: "", halo: "", glyph: "", tag: "", lens: "", ring: "" };
    const palette = () => {
      const cs = getComputedStyle(hero);
      const v = (k: string) => cs.getPropertyValue("--hero-" + k).trim();
      P.dot = v("dot"); P.halo = v("halo"); P.glyph = v("glyph"); P.tag = v("tag"); P.lens = v("lens"); P.ring = v("ring");
    };

    const hash = (i: number, j: number) => {
      let h = Math.imul(i, 73856093) ^ Math.imul(j, 19349663);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return (h ^ (h >>> 16)) >>> 0;
    };
    const tok = (i: number, j: number, t: number) => {
      const hv = hash(i, j), step = Math.floor(t / 1900 + (hv % 997) / 997), k = hash(hv & 0xffff, step);
      return k % 9 === 0 ? WD[k % WD.length] : CH[k % CH.length];
    };
    const focal = () => (W >= 1000 ? { x: W * 0.7, y: H * 0.48 } : { x: W * 0.5, y: H * 0.3 });
    const pad = (v: number) => String(Math.max(0, Math.round(v))).padStart(4, "0");
    const kBoot = (t: number) => (RM || settled ? 1 : bootT < 0 ? 0 : 1 - Math.pow(1 - clamp((t - bootT) / BOOT, 0, 1), 3));

    // the x-ray twin is annotated with the real copy's live CSS
    const SEL = [".eyebrow", "h1", ".lede", ".hero-ctas"], TAG = ["p.eyebrow", "h1", "p.lede", ".hero-ctas"];
    const SRC = SEL.map((s) => hin.querySelector<HTMLElement>(s)!), CLN = SEL.map((s) => cl.querySelector<HTMLElement>(s)!);
    const rgb = (s: string) => (s.match(/[\d.]+/g) || ["0", "0", "0"]).slice(0, 3).map(Number);
    const lum = (c: number[]) => {
      const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
      return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    };
    const hex = (c: number[]) => "#" + c.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("").toUpperCase();
    function annotate() {
      const hc = getComputedStyle(SRC[1]), fs = parseFloat(hc.fontSize);
      const lh = parseFloat(hc.lineHeight) / fs, ls = parseFloat(hc.letterSpacing) / fs;
      const lc = getComputedStyle(SRC[2]), fg = rgb(lc.color), bg = rgb(getComputedStyle(doc.body).backgroundColor);
      const a = lum(fg), b = lum(bg), cr = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      CLN[0].dataset.x = "p.eyebrow · mono 12px · caps";
      CLN[1].dataset.x = `<h1> · Geist 500 · ${Math.round(fs)}px / ${lh.toFixed(2)} · ${isNaN(ls) ? "0" : ls.toFixed(2)}em`;
      CLN[1].querySelector<HTMLElement>("em")!.dataset.x = `<em> · Instrument Serif italic · ${hex(rgb(getComputedStyle(SRC[1].querySelector("em")!).color))}`;
      CLN[2].dataset.x = `p.lede · ${Math.round(parseFloat(lc.fontSize))}px · ${hex(fg)} on ${hex(bg)} · ${cr.toFixed(1)}:1 ${cr >= 7 ? "AAA" : cr >= 4.5 ? "AA" : "fail"}`;
      CLN[3].dataset.x = "2 × a.btn · 46px tap targets · focus-visible";
    }
    function measure() {
      const hr = hero!.getBoundingClientRect(), rg = doc.createRange();
      rects = SRC.map((e) => {
        rg.selectNodeContents(e);
        const r = rg.getBoundingClientRect();
        return { x: r.left - hr.left - 6, y: r.top - hr.top - 6, w: r.width + 12, h: r.height + 12 };
      });
    }
    const inRect = (x: number, y: number) => rects.some((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
    const hit = (x: number, y: number, rad: number) => {
      let best = -1, bd = 1e9;
      rects.forEach((r, k) => {
        const nx = clamp(x, r.x, r.x + r.w), ny = clamp(y, r.y, r.y + r.h), dd = Math.hypot(x - nx, y - ny);
        if (dd < rad && dd < bd) { bd = dd; best = k; }
      });
      return best;
    };

    function size() {
      const r = hero!.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = r.width; H = r.height;
      cv!.width = Math.round(W * dpr); cv!.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = W < 640 ? 110 : 160;
      const f = focal();
      if (RM || !L.x) { L.x = L.tx = f.x; L.y = L.ty = f.y; }
      if (RM) xy!.textContent = `lens x ${pad(L.x)} · y ${pad(L.y)}`;
      palette(); annotate(); measure();
      if (RM || !running) draw(performance.now());
    }

    function draw(t: number) {
      const c = ctx!;
      c.clearRect(0, 0, W, H);
      const kb = kBoot(t), lx = L.x, ly = L.y, Rr = R * kb, outer = kb > 0 ? Rr + HALO * kb : 0, inner = Rr / M;
      // base dots + halo
      c.fillStyle = P.dot;
      for (let y = GAP / 2; y < H; y += GAP) for (let x = GAP / 2; x < W; x += GAP) {
        const dx = x - lx, dy = y - ly;
        if (dx * dx + dy * dy < outer * outer) continue;
        c.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
      }
      if (kb <= 0) return;
      c.fillStyle = P.halo;
      for (let y = GAP / 2; y < H; y += GAP) {
        if (Math.abs(y - ly) > outer) continue;
        for (let x = GAP / 2; x < W; x += GAP) {
          const dx = x - lx, dy = y - ly, dd = Math.sqrt(dx * dx + dy * dy);
          if (dd < Rr || dd >= outer) continue;
          c.globalAlpha = 0.28 + 0.62 * (1 - (dd - Rr) / (HALO * kb));
          c.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
        }
      }
      c.globalAlpha = 1;
      // lens body
      c.fillStyle = P.lens;
      c.beginPath(); c.arc(lx, ly, Rr, 0, Math.PI * 2); c.fill();
      // glyphs (magnified); dimmed where the x-ray of the copy is showing
      c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = P.glyph;
      const i0 = Math.max(0, Math.floor((lx - inner) / GAP) - 1), i1 = Math.ceil((lx + inner) / GAP) + 1;
      const j0 = Math.max(0, Math.floor((ly - inner) / GAP) - 1), j1 = Math.ceil((ly + inner) / GAP) + 1;
      for (let pass = 0; pass < 2; pass++) {
        c.font = pass ? `400 12px ${MONO}` : `500 14px ${MONO}`;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const x = GAP / 2 + i * GAP, y = GAP / 2 + j * GAP, dx = x - lx, dy = y - ly, dd = Math.sqrt(dx * dx + dy * dy);
          if (dd >= inner) continue;
          const q = (dd * M) / Rr;
          if ((q < 0.5) === !!pass) continue;
          if (tok(i - 1, j, t).length > 2) continue; // previous cell holds a word
          const px = lx + dx * M, py = ly + dy * M;
          c.globalAlpha = Math.min(1, (1 - q) * 6) * (1 - 0.45 * q) * kb * (xa > 0 && inRect(px, py) ? 1 - 0.88 * xa : 1);
          c.fillText(tok(i, j, t), px, py);
        }
      }
      c.globalAlpha = 1;
      // ring: during boot it is the scan line, folding into a circle
      c.strokeStyle = P.ring; c.lineWidth = 1;
      c.beginPath();
      if (kb < 1) c.ellipse(lx, ly, R + (W * 0.62 - R) * (1 - kb), Math.max(0.5, Rr), 0, 0, Math.PI * 2);
      else c.arc(lx, ly, R, 0, Math.PI * 2);
      c.stroke();
      if (kb < 0.9) return;
      c.beginPath();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2, co = Math.cos(a), s = Math.sin(a);
        c.moveTo(lx + co * (R + 5), ly + s * (R + 5)); c.lineTo(lx + co * (R + 13), ly + s * (R + 13));
      }
      c.stroke();
      c.font = `500 10px ${MONO}`; c.textAlign = "left"; c.fillStyle = xa > 0.5 ? P.glyph : P.tag;
      const tag = xa > 0.5 && overTag ? "X-RAY · " + overTag : "X-RAY";
      c.fillText(tag, Math.max(8, Math.min(lx + R * 0.72 + 10, W - c.measureText(tag).width - 8)), ly - R * 0.72 - 6);
    }

    function xray(t: number) {
      const k = kBoot(t) >= 1 && !block ? hit(L.x, L.y, R) : -1;
      if (k >= 0) overTag = TAG[k];
      xa += ((k >= 0 ? 1 : 0) - xa) * 0.14;
      if (k < 0 && xa < 0.01) xa = 0;
      const h = hero!;
      if (xa > 0) {
        const s = h.style, ox = hin!.offsetLeft, oy = hin!.offsetTop;
        if (!xrOn) { xrOn = true; h.classList.add("hero-xr-on"); }
        s.setProperty("--lx", L.x.toFixed(1) + "px"); s.setProperty("--ly", L.y.toFixed(1) + "px");
        s.setProperty("--mx", (L.x - ox).toFixed(1) + "px"); s.setProperty("--my", (L.y - oy).toFixed(1) + "px");
        s.setProperty("--xr", (R * xa).toFixed(1) + "px");
      } else if (xrOn) { xrOn = false; h.classList.remove("hero-xr-on"); }
    }

    function loop(t: number) {
      if (!running) return;
      // the intro's scan line folds into the lens when it reaches it
      if (lineFn) {
        const y = lineFn();
        if (y == null || y <= hero!.getBoundingClientRect().top + L.y) boot();
      }
      if (!ptr || t - last > 5000) {
        ptr = false;
        if (W >= 1000) {
          // wide: drift across the right half and regularly over the headline
          L.tx = W * (0.6 + 0.19 * Math.sin(t * 0.00019));
          L.ty = H * (0.48 + 0.2 * Math.sin(t * 0.00031 + 1));
        } else {
          const f = focal();
          L.tx = f.x + W * (W < 640 ? 0.16 : 0.28) * Math.sin(t * 0.00019);
          L.ty = f.y + H * 0.14 * Math.sin(t * 0.00031 + 1);
        }
      }
      L.x += (L.tx - L.x) * 0.085; L.y += (L.ty - L.y) * 0.085;
      xray(t);
      draw(t);
      if (++n % 6 === 0) xy!.textContent = `lens x ${pad(L.x)} · y ${pad(L.y)}`;
      raf = requestAnimationFrame(loop);
    }
    const start = () => { if (RM || running || doc.hidden) return; running = true; raf = requestAnimationFrame(loop); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    // hand-off from the boot intro
    let started = false;
    function boot() {
      lineFn = null;
      if (bootT < 0) bootT = performance.now();
    }
    function heroGo() {
      if (started) return;
      started = true;
      const h = hero!;
      // the no-JS CSS fallback has already shown the copy: pin the final state instead of replaying the entrance
      if (parseFloat(getComputedStyle(SRC[1]).opacity) > 0.5) h.classList.add("hero-settled");
      h.classList.add("hero-go");
      // entrance takes ~1.4 s; after that the final state is pinned, even if animation frames were starved
      timers.push(window.setTimeout(() => {
        if (!alive) return;
        h.classList.add("hero-settled"); settled = true; lineFn = null; measure(); draw(performance.now());
      }, 1600));
    }
    const onIntroDone = (e: Event) => {
      heroGo();
      const line = (e as CustomEvent<IntroDoneDetail | undefined>).detail?.line;
      if (typeof line === "function" && !RM) {
        lineFn = line;
        timers.push(window.setTimeout(boot, 1200)); // in case the lens loop isn't running
      } else boot();
    };

    const onMove = (e: PointerEvent) => {
      block = !!(e.target as Element).closest?.("a,button");
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      L.tx = e.clientX - r.left; L.ty = e.clientY - r.top; ptr = true; last = performance.now();
    };
    const onLeave = () => { ptr = false; block = false; };
    const onFocusIn = () => { block = true; };
    const onFocusOut = () => { block = false; };
    let rz = 0;
    // iOS fires resize while the URL bar collapses; the 100svh hero keeps its size, so skip the canvas rebuild then
    const onResize = () => {
      cancelAnimationFrame(rz);
      rz = requestAnimationFrame(() => {
        const r = hero!.getBoundingClientRect();
        if (Math.round(r.width) !== Math.round(W) || Math.round(r.height) !== Math.round(H)) size();
      });
    };
    const onVis = () => (doc.hidden ? stop() : inView && start());
    // theme switch: new canvas colours now; the annotations read the body colour once its 0.4 s transition is over
    const onTheme = () => {
      palette();
      if (RM || !running) draw(performance.now());
      timers.push(window.setTimeout(() => { if (alive) annotate(); }, 450));
    };

    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    hin.addEventListener("focusin", onFocusIn);
    hin.addEventListener("focusout", onFocusOut);
    addEventListener("resize", onResize);
    doc.addEventListener("visibilitychange", onVis);
    addEventListener("ct:theme", onTheme);
    size();
    doc.fonts?.ready.then(() => { if (!alive) return; annotate(); measure(); if (RM || !running) draw(performance.now()); });
    const io = new IntersectionObserver((es) => es.forEach((en) => { inView = en.isIntersecting; if (inView) start(); else stop(); }), { threshold: 0 });
    io.observe(hero);

    if (root.dataset.introDone || !root.classList.contains("intro-on")) { heroGo(); boot(); }
    else {
      addEventListener("ct:intro-done", onIntroDone);
      timers.push(window.setTimeout(() => { heroGo(); if (!lineFn) boot(); }, 5000)); // never wait forever
    }

    return () => {
      alive = false;
      stop();
      cancelAnimationFrame(rz);
      timers.forEach(clearTimeout);
      io.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      hin.removeEventListener("focusin", onFocusIn);
      hin.removeEventListener("focusout", onFocusOut);
      removeEventListener("resize", onResize);
      removeEventListener("ct:intro-done", onIntroDone);
      doc.removeEventListener("visibilitychange", onVis);
      removeEventListener("ct:theme", onTheme);
    };
  }, []);

  return (
    <section className="hero" id="top" aria-labelledby="hero-h" ref={heroRef}>
      <canvas className="hero-canvas" ref={cvRef} aria-hidden="true" />
      <HeroCopy innerRef={hinRef} />
      <div className="hero-xr" aria-hidden="true" inert>
        <HeroCopy xr innerRef={clRef} />
      </div>
      <div className="wrap hero-foot">
        <a href="#teardown">Scroll for the teardown ↓</a>
        <span className="hero-lens-xy" aria-hidden="true" ref={xyRef}>
          lens x 0000 · y 0000
        </span>
      </div>
    </section>
  );
}
