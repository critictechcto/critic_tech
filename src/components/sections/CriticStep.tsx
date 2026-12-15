"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useBrief } from "@/components/brief/BriefContext";
import { buildDraft, EDIT_LABEL, reviewedText, type DraftLine } from "./critic-step-draft";
import "./critic-step.css";

// 02 — The critic step. The visitor's brief (from <BriefBuilder/>) becomes a first-draft
// proposal, then the critic's red pen goes through it: vague → specific, cut, missing.
// Ported from design/concept-5-ask.html (#critique), restyled for the dark system.

type Play = { on: number; typed: number; logged: number; done: boolean };
const START: Play = { on: 0, typed: 0, logged: 0, done: false };
const final = (n: number): Play => ({ on: n, typed: Infinity, logged: n, done: true });

type Edit = Exclude<DraftLine, { k: "k" }>;
const insOf = (e: Edit) => (e.k === "v" ? e.ins : e.k === "a" ? e.text : "");
const logOf = (e: Edit) => (e.k === "v" ? `“${e.del}” → specific scope` : e.k === "c" ? e.why : e.text);

export function CriticStep() {
  const { brief, touched, reviewTick, sentence } = useBrief();
  const { type, industry, goal } = brief;
  const draft = useMemo(() => buildDraft({ type, industry, goal }), [type, industry, goal]);
  const edits = useMemo(() => draft.lines.filter((l): l is Edit => l.k !== "k"), [draft]);
  const n = edits.length;

  // Server HTML (and no-JS) = the reviewed version; motion visitors get the draft on mount.
  const [p, setP] = useState<Play>(() => final(n));
  const [live, setLive] = useState("");

  const docRef = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const visible = useRef(false);
  const played = useRef(false);
  const draftRef = useRef(draft);
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  const stop = useCallback(() => {
    run.current++;
    timers.current.forEach(clearTimeout);
    timers.current.clear();
  }, []);

  const play = useCallback(() => {
    stop();
    played.current = true;
    const id = run.current;
    const d = draftRef.current;
    const list = d.lines.filter((l): l is Edit => l.k !== "k");
    const summary = `Reviewed version, ${list.length} edits. ${reviewedText(d)}`;
    if (reduced()) {
      setP(final(list.length));
      setLive(summary);
      return;
    }
    setP(START);
    setLive("");
    const alive = () => id === run.current;
    const wait = (ms: number) =>
      new Promise<void>((res) => {
        const t = setTimeout(() => {
          timers.current.delete(t);
          res();
        }, ms);
        timers.current.add(t);
      });
    (async () => {
      await wait(500);
      for (let i = 0; i < list.length; i++) {
        if (!alive()) return;
        setP((s) => ({ ...s, on: i + 1, typed: 0 }));
        await wait(300);
        if (!alive()) return;
        setP((s) => ({ ...s, logged: i + 1 }));
        await wait(list[i].k === "c" ? 300 : 260);
        const text = insOf(list[i]);
        for (let c = 2; c < text.length + 2; c += 2) {
          if (!alive()) return;
          setP((s) => ({ ...s, typed: c }));
          await wait(18);
        }
        await wait(520);
      }
      if (!alive()) return;
      setP((s) => ({ ...s, typed: Infinity, done: true }));
      setLive(summary);
    })();
  }, [stop]);

  // mount: show the first draft (motion) and play when the document scrolls into view
  useEffect(() => {
    // show the first draft on the next frame (SSR markup is the final version)
    const raf = reduced() ? 0 : requestAnimationFrame(() => setP(START));
    const el = docRef.current;
    if (!el) return () => cancelAnimationFrame(raf);
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (e.isIntersecting && !played.current) play();
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      stop();
    };
  }, [play, stop]);

  // brief changed: replay now if visible, otherwise reset and play on the next visit
  const firstBrief = useRef(true);
  useEffect(() => {
    if (firstBrief.current) {
      firstBrief.current = false;
      return;
    }
    if (visible.current) {
      play();
      return;
    }
    stop();
    played.current = false;
    setLive("");
    setP(reduced() ? final(draftRef.current.lines.filter((l) => l.k !== "k").length) : START);
  }, [draft, play, stop]);

  // "Review this brief" in <BriefBuilder/> scrolls here and bumps reviewTick
  useEffect(() => {
    if (reviewTick === 0) return;
    played.current = true;
    stop();
    const t = setTimeout(play, 650);
    return () => clearTimeout(t);
  }, [reviewTick, play, stop]);

  let ei = -1;
  const status = p.done ? `reviewed · ${n} edits` : p.on === 0 ? "first draft" : `reviewing · edit ${p.on} of ${n}`;

  return (
    <section id="critic-step" className="sec cs" aria-labelledby="cs-h">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow live">
              <span className="num">01</span> — The critic step
            </p>
            <h2 className="h2" id="cs-h" tabIndex={-1}>
              Your brief, <em>reviewed</em> before you send it.
            </h2>
          </div>
          <p className="lede">
            Every proposal gets a second pass before it reaches you. Here is a first draft for the brief above, reviewed by the
            rules we use on client work: be specific, cut what isn’t needed, add what’s missing.
          </p>
        </div>

        <div className="cs-grid">
          <div className="cs-side">
            <div className="cs-q">
              <b>{touched ? "Your brief" : "Example brief"}</b>
              <span>{sentence}</span>
              <a href="#brief" className="cs-q-edit">
                Change it <span aria-hidden="true">↑</span>
              </a>
            </div>
            <div className="cs-rest">
              <ol className="cs-log" aria-label="Edits made">
                {edits.slice(0, p.logged).map((e, i) => (
                  <li key={i}>
                    <b className={`cs-log-k cs-k-${e.k}`}>{EDIT_LABEL[e.k]}</b>
                    <span>{logOf(e)}</span>
                  </li>
                ))}
              </ol>
              <div className="cs-act">
                <button className="btn btn-s" type="button" onClick={play}>
                  Replay the review
                </button>
                <a className="btn btn-p" href="#contact">
                  Send the reviewed brief <span className="ar" aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>

          <div className="cs-doc" ref={docRef} aria-labelledby="cs-doc-h">
            <div className="cs-bar">
              <span>{draft.name}</span>
              <span className={`cs-st${p.done ? " done" : ""}`}>{status}</span>
            </div>
            <div className="cs-body">
              <h3 className="cs-doc-h" id="cs-doc-h">
                What we’d propose
              </h3>
              <ol className="cs-list">
                {draft.lines.map((l, li) => {
                  if (l.k === "k") {
                    return (
                      <li key={li} className={`cs-dl cs-keep${p.done ? " on" : ""}`}>
                        <div className="cs-t">{l.text}</div>
                        <p className="cs-note cs-note-ok">
                          <b>kept</b>specific already
                        </p>
                      </li>
                    );
                  }
                  ei++;
                  const on = ei < p.on;
                  const full = insOf(l);
                  const typing = on && ei === p.on - 1 && !p.done && p.typed < full.length;
                  const ins = !on ? "" : ei < p.on - 1 || p.done ? full : full.slice(0, p.typed);
                  return (
                    <li key={li} className={`cs-dl cs-${l.k}${on ? " on" : ""}`}>
                      <div className="cs-t">
                        {l.k === "v" && (
                          <>
                            {l.pre}
                            <del className="cs-del">{l.del}</del>
                            <ins className={`cs-ins${typing ? " typing" : ""}`}>{ins}</ins>
                            {l.post}
                          </>
                        )}
                        {l.k === "c" && <del className="cs-del">{l.text}</del>}
                        {l.k === "a" && (
                          <>
                            <span className="cs-plus" aria-hidden="true">
                              +
                            </span>
                            <ins className={`cs-ins${typing ? " typing" : ""}`}>{ins}</ins>
                          </>
                        )}
                      </div>
                      <p className="cs-note">
                        <b>{EDIT_LABEL[l.k]}</b>
                        {l.why}
                      </p>
                    </li>
                  );
                })}
              </ol>
              <p className={`cs-verdict${p.done ? " on" : ""}`}>
                <span className="cs-tick" aria-hidden="true" />
                <span>
                  <strong>Reviewed version — this is what we’d actually propose.</strong> Struck lines are gone; lime text is what
                  replaced them.
                </span>
              </p>
            </div>
          </div>
        </div>
        <p className="sr" role="status" aria-live="polite">
          {live}
        </p>
      </div>
    </section>
  );
}
