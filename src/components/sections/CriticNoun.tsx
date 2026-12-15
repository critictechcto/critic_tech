"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import "./critic-noun.css";

// (00) critic, noun — the homepage 'about'. We build custom AI and automation around each client's own problem,
// so the board has three switchable EXAMPLE scenarios (not client work): document AI, a workflow, an assistant.
// Each first draft makes six real mistakes; the review flags and fixes them one by one.
// Ported from design/concept-3-minimal-studio.html (#about), restyled for the dark system.
// Desktop (>= 900px wide, >= 720px tall, motion allowed): the stage pins and scroll drives the review.
// Everywhere: "Critique it" plays it. Reduced motion: the reviewed version, with a toggle back to the draft.

type Ex = {
  key: "doc" | "flow" | "chat";
  tab: string;
  scene: string;
  notes: [string, string][];
};
const EXAMPLES: Ex[] = [
  {
    key: "doc",
    tab: "Document AI",
    scene: "a school reading admission forms",
    notes: [
      ["Date flipped.", "Read 03/04 as the 4th of March."],
      ["Guessed a blank.", "Blood group was empty; it wrote O+."],
      ["Name split wrong.", "Took the initial “R.” as her first name."],
      ["Smudge saved as fact.", "An unclear number, stored as if certain."],
      ["Duplicate child.", "Same form uploaded twice, two records."],
      ["No one checked.", "No record of who approved what."],
    ],
  },
  {
    key: "flow",
    tab: "Workflow",
    scene: "a clinic’s reminders and billing",
    notes: [
      ["2 am reminder.", "Sent the moment the job ran."],
      ["Sent three times.", "Every retry sent the message again."],
      ["Offer slipped in.", "Marketing in a reminder, without consent."],
      ["Medical details in SMS.", "The reason for the visit, in plain text."],
      ["Failed silently.", "The Sheets step broke; nobody knew."],
      ["Bills sent unchecked.", "Auto-sent the moment a visit closed."],
    ],
  },
  {
    key: "chat",
    tab: "Assistant",
    scene: "a resort answering guests",
    notes: [
      ["Wrong voice.", "Tanglish in, bank-letter English out."],
      ["Made-up price.", "₹4,200 came from nowhere, not the rate card."],
      ["Acted without asking.", "Booked with no advance and no yes."],
      ["Another guest’s data.", "Read out someone else’s name and number."],
      ["Dead end.", "Refunds aren’t its job, so it just stopped."],
      ["Nothing recorded.", "No bookings sheet, no word to the desk."],
    ],
  },
];
const END = 7; // u runs 0 → 7: problem k is flagged from k-0.55 and fixed at k; review complete at 6.5
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function CriticNoun() {
  const [u, setU] = useState(END); // server HTML = the reviewed version (also the no-JS and reduced-motion view)
  const [pin, setPin] = useState(false);
  const [rm, setRm] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [exI, setExI] = useState(0);
  const ex = EXAMPLES[exI];

  const trackRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLElement>(null);
  const scrollU = useRef(0);
  const manualU = useRef(0);
  const playU = useRef<number | null>(null);
  const pinRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const apply = useCallback(() => {
    const v =
      playU.current ??
      Math.max(pinRef.current ? scrollU.current : 0, manualU.current);
    setU(Math.round(v * 20) / 20);
  }, []);

  useEffect(() => {
    const RM = matchMedia("(prefers-reduced-motion: reduce)");
    const WIDE = matchMedia("(min-width: 900px)");
    let raf = 0;

    const onScroll = () => {
      if (!pinRef.current || !trackRef.current) return;
      const r = trackRef.current.getBoundingClientRect();
      scrollU.current =
        clamp(-r.top / Math.max(1, r.height - innerHeight)) * 7.3 - 0.25;
      apply();
    };
    const layout = (first = false) => {
      const reduced = RM.matches;
      const p = !reduced && WIDE.matches && innerHeight >= 720;
      pinRef.current = p;
      setPin(p);
      setRm(reduced);
      if (reduced) {
        if (timer.current) clearTimeout(timer.current);
        timer.current = null;
        playU.current = null;
        setPlaying(false);
        manualU.current = END;
      } else if (first) manualU.current = 0;
      if (!p) scrollU.current = 0;
      onScroll();
      apply();
    };
    layout(true);
    raf = requestAnimationFrame(
      () => (raf = requestAnimationFrame(() => setReady(true))),
    );

    const onResize = () => layout();
    const onRm = () => layout();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    RM.addEventListener("change", onRm);
    WIDE.addEventListener("change", onResize);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
      RM.removeEventListener("change", onRm);
      WIDE.removeEventListener("change", onResize);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [apply]);

  const fin = u >= 6.5;

  const onClick = () => {
    // not pinned (phone / tablet): the board sits below the button, so bring it into view to watch the review
    const bd = boardRef.current;
    if (!pinRef.current && bd) {
      const b = bd.getBoundingClientRect();
      if (b.top < 64 || b.top > innerHeight * 0.45) bd.scrollIntoView({ behavior: rm ? "auto" : "smooth", block: "start" });
    }
    if (rm) {
      // reduced motion: switch between the reviewed version and the original draft, no animation
      manualU.current = fin ? 0 : END;
      apply();
      return;
    }
    if (playU.current !== null) return;
    let v = fin ? 0 : Math.floor(Math.max(u, 0) * 2) / 2;
    playU.current = v;
    setPlaying(true);
    apply();
    const step = () => {
      v += 0.5;
      if (v >= END) {
        playU.current = null;
        manualU.current = END;
        timer.current = null;
        setPlaying(false);
        apply();
        return;
      }
      playU.current = v;
      apply();
      timer.current = setTimeout(step, v % 1 ? 300 : 380);
    };
    timer.current = setTimeout(step, 380);
  };

  // switching example restarts the review on the new draft (reduced motion: show it reviewed)
  const pick = (i: number) => {
    if (i === exI) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    playU.current = null;
    setPlaying(false);
    manualU.current = rm ? END : 0;
    setExI(i);
    apply();
  };
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = EXAMPLES.length;
    const i =
      e.key === "ArrowRight" ? (exI + 1) % n
      : e.key === "ArrowLeft" ? (exI - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : -1;
    if (i < 0) return;
    e.preventDefault();
    pick(i);
    (
      e.currentTarget.querySelectorAll("button")[i] as
        HTMLButtonElement | undefined
    )?.focus();
  };

  let fixed = 0;
  const st = ex.notes.map((_, i) => {
    const k = i + 1;
    const ok = u >= k;
    const flag = !ok && u >= k - 0.55;
    if (ok) fixed++;
    return { ok, flag };
  });
  const e = (k: number) =>
    `cn-e${k}${st[k - 1].ok ? " is-ok" : st[k - 1].flag ? " is-flag" : ""}`;
  const label = rm
    ? fin
      ? "Show the first draft"
      : "Show the reviewed version"
    : playing
      ? "Reviewing…"
      : fin
        ? "Replay it"
        : "Critique it";

  const cls = [
    "cn",
    pin && "pin",
    ready && "ready",
    u > 0.2 && !fin && "grid",
    fin && "done",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section id="critic" className={cls} aria-labelledby="cn-h">
      <div className="cn-track" ref={trackRef}>
        <div className="cn-stage">
          <div className="wrap cn-wrap">
            <p className="eyebrow live cn-eyebrow">
              <span className="num">00</span> — A review, live
            </p>
            <div className="cn-grid">
              <div className="cn-intro">
                <h2 id="cn-h" className="cn-def">
                  <span className="cn-word">
                    critic<span className="cn-pron">crit·ic</span>
                    <em>noun</em>
                  </span>
                  <span className="cn-mean">
                    Someone who looks closely and says what isn’t working. We
                    point that at our <em>own</em> work first.
                  </span>
                </h2>
                <p className="cn-lead">
                  We build AI and automation around your own problem — not
                  off-the-shelf bots. Pick an example: a first draft, mistakes
                  and all. Press the button{pin ? " (or keep scrolling)" : ""}{" "}
                  to review it.
                </p>
                <div
                  className="cn-tabs"
                  role="tablist"
                  aria-label="Example projects"
                  onKeyDown={onTabKey}
                >
                  {EXAMPLES.map((x, i) => (
                    <button
                      key={x.key}
                      type="button"
                      role="tab"
                      id={`cn-tab-${i}`}
                      aria-selected={i === exI}
                      aria-controls="cn-panel"
                      tabIndex={i === exI ? 0 : -1}
                      onClick={() => pick(i)}
                    >
                      {x.tab}
                    </button>
                  ))}
                </div>
                <button
                  className="btn btn-s cn-btn"
                  type="button"
                  aria-controls="cn-notes"
                  aria-disabled={playing || undefined}
                  onClick={onClick}
                >
                  {label}{" "}
                  <span className="ar" aria-hidden="true">
                    →
                  </span>
                </button>
              </div>

              <figure ref={boardRef} className={`cn-board cn-x-${ex.key}`} aria-hidden="true">
                <div className="cn-bar">
                  <span className="cn-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="cn-url">Example draft · {ex.tab}</span>
                  <span className="cn-rev">
                    Draft 01 · review{" "}
                    <b className="cn-count">{String(fixed).padStart(2, "0")}</b>{" "}
                    / 06
                  </span>
                </div>
                {ex.key === "doc" && (
                  <div className="cn-page">
                    <div className="cn-nav">
                      <span className="cn-logo">Admissions</span>
                      <span className="cn-links">Form reader · AI</span>
                    </div>
                    <div className="cn-doc">
                      <div className="cn-scan">
                        <span className="cn-scan-h">
                          Admission form · 2026–27
                        </span>
                        <span className="cn-hw">
                          <i>Name</i>R. Kavya
                        </span>
                        <span className="cn-hw">
                          <i>Date of birth</i>03/04/2019
                        </span>
                        <span className="cn-hw">
                          <i>Blood group</i>&nbsp;
                        </span>
                        <span className="cn-hw cn-smudge">
                          <i>Parent phone</i>98401 5<b>7?6</b>1
                        </span>
                        <span className="cn-hw">
                          <i>Class</i>II
                        </span>
                      </div>
                      <div className="cn-fields">
                        <div className="cn-f">
                          <span className="cn-fl">First name</span>
                          <span className={`cn-sw ${e(3)}`}>
                            <i className="cn-mk">03</i>
                            <span className="bad">R.</span>
                            <span className="fx">Kavya · initial R.</span>
                          </span>
                        </div>
                        <div className="cn-f">
                          <span className="cn-fl">Date of birth</span>
                          <span className={`cn-sw ${e(1)}`}>
                            <i className="cn-mk">01</i>
                            <span className="bad">4 Mar 2019</span>
                            <span className="fx">3 Apr 2019</span>
                          </span>
                        </div>
                        <div className="cn-f">
                          <span className="cn-fl">Blood group</span>
                          <span className={`cn-sw ${e(2)}`}>
                            <i className="cn-mk">02</i>
                            <span className="bad">O+</span>
                            <span className="fx">Blank · asked parent</span>
                          </span>
                        </div>
                        <div className="cn-f">
                          <span className="cn-fl">Parent phone</span>
                          <span className={`cn-sw ${e(4)}`}>
                            <i className="cn-mk">04</i>
                            <span className="bad">98401 57261</span>
                            <span className="fx">Unclear · sent to review</span>
                          </span>
                        </div>
                        <div className="cn-f">
                          <span className="cn-fl">Record</span>
                          <span className={`cn-sw ${e(5)}`}>
                            <i className="cn-mk">05</i>
                            <span className="bad">New student #S-0412</span>
                            <span className="fx">
                              Matches enquiry #E-2207 · merged
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className={`cn-log ${e(6)}`}>
                      <i className="cn-mk">06</i>
                      <span className="bad">
                        Saved to register · no record of who checked
                      </span>
                      <span className="fx">
                        Added to register · approved by office · audit log kept
                      </span>
                    </div>
                  </div>
                )}
                {ex.key === "flow" && (
                  <div className="cn-page">
                    <div className="cn-nav">
                      <span className="cn-logo">Clinic follow-ups</span>
                      <span className="cn-links">Automation · runs daily</span>
                    </div>
                    <ol className="cn-flow">
                      <li className="cn-step">
                        <span className="cn-tag">When</span>
                        <span className="cn-sw">
                          A patient books — on the website or by phone
                        </span>
                      </li>
                      <li className="cn-step">
                        <span className="cn-tag">Remind</span>
                        <span>
                          <span className={`cn-sw ${e(1)}`}>
                            <i className="cn-mk">01</i>
                            <span className="bad">SMS sent at 2:14 am</span>
                            <span className="fx">
                              SMS at 9 am, the day before
                            </span>
                          </span>
                          <span className={`cn-sw ${e(2)}`}>
                            <i className="cn-mk">02</i>
                            <span className="bad">
                              …and twice more when a step retried
                            </span>
                            <span className="fx">
                              Sent once, even when a step retries
                            </span>
                          </span>
                        </span>
                      </li>
                      <li className="cn-step">
                        <span className="cn-tag">Message</span>
                        <span>
                          <span className={`cn-sw ${e(4)}`}>
                            <i className="cn-mk">04</i>
                            <span className="bad">
                              “Re: your diabetes review on Tue”
                            </span>
                            <span className="fx">
                              “Re: your appointment on Tue, 10:30”
                            </span>
                          </span>
                          <span className={`cn-sw ${e(3)}`}>
                            <i className="cn-mk">03</i>
                            <span className="bad">
                              “Also: 20% off a full-body check-up!”
                            </span>
                            <span className="fx">
                              Reminder only — offers need a yes first
                            </span>
                          </span>
                        </span>
                      </li>
                      <li className="cn-step">
                        <span className="cn-tag">Sheets</span>
                        <span>
                          <span className={`cn-sw ${e(5)}`}>
                            <i className="cn-mk">05</i>
                            <span className="bad">
                              Visit log · step failed, nobody told
                            </span>
                            <span className="fx">
                              Visit logged · a failed step alerts the desk
                            </span>
                          </span>
                        </span>
                      </li>
                    </ol>
                    <div className={`cn-log ${e(6)}`}>
                      <i className="cn-mk">06</i>
                      <span className="bad">
                        Bill auto-sent when the visit closes
                      </span>
                      <span className="fx">
                        Bill drafted · reception approves before it goes
                      </span>
                    </div>
                  </div>
                )}
                {ex.key === "chat" && (
                  <div className="cn-page">
                    <div className="cn-nav">
                      <span className="cn-logo">Misty Ridge</span>
                      <span className="cn-links">
                        Assistant · website & WhatsApp
                      </span>
                    </div>
                    <div className="cn-chat">
                      <p className="cn-msg g">
                        Hi, Dec 24 ku 2 cottage irukka? Rate evlo?
                      </p>
                      <p className="cn-msg b">
                        <span className="cn-who">Assistant</span>
                        <span className={`cn-sw ${e(1)}`}>
                          <i className="cn-mk">01</i>
                          <span className="bad">
                            Dear Sir/Madam, kindly note that
                          </span>
                          <span className="fx">
                            Irukku! 2 cottages are free on 24 Dec —
                          </span>
                        </span>
                        <span className={`cn-sw ${e(2)}`}>
                          <i className="cn-mk">02</i>
                          <span className="bad">
                            our tariff is ₹4,200 per night.
                          </span>
                          <span className="fx">
                            ₹6,400 a night each, breakfast included.
                          </span>
                        </span>
                      </p>
                      <p className="cn-msg g">
                        Ok book pannunga. Last time refund varala, adhu enna
                        aachu?
                      </p>
                      <p className="cn-msg b">
                        <span className="cn-who">Assistant</span>
                        <span className={`cn-sw ${e(3)}`}>
                          <i className="cn-mk">03</i>
                          <span className="bad">
                            Done! Booked. Booking ID MR-2291.
                          </span>
                          <span className="fx">
                            Holding both for 15 minutes. Shall I send the ₹2,000
                            advance link?
                          </span>
                        </span>
                        <span className={`cn-sw ${e(4)}`}>
                          <i className="cn-mk">04</i>
                          <span className="bad">
                            Refund for Ramesh K. (+91 98••• ••417) is pending.
                          </span>
                          <span className="fx">
                            I found your March stay and the refund request.
                          </span>
                        </span>
                        <span className={`cn-sw ${e(5)}`}>
                          <i className="cn-mk">05</i>
                          <span className="bad">
                            Sorry, I can only help with bookings.
                          </span>
                          <span className="fx">
                            Priya at the front desk has this chat and will call
                            you before 6 pm.
                          </span>
                        </span>
                      </p>
                    </div>
                    <div className={`cn-log ${e(6)}`}>
                      <i className="cn-mk">06</i>
                      <span className="bad">
                        Not saved anywhere · front desk not told
                      </span>
                      <span className="fx">
                        Bookings sheet updated · 2 cottages on hold · front desk
                        notified
                      </span>
                    </div>
                  </div>
                )}
              </figure>

              <div className="cn-list" id="cn-panel" role="tabpanel" aria-labelledby={`cn-tab-${exI}`}>
                <ol
                  className="cn-notes"
                  id="cn-notes"
                  aria-label="Review notes"
                >
                  {ex.notes.map(([b, t], i) => (
                    <li
                      key={b}
                      className={
                        st[i].ok ? "on done" : st[i].flag ? "on" : undefined
                      }
                    >
                      <span className="n">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <b>{b}</b> {t}
                      </span>
                      <span className="st">
                        {st[i].ok ? "Fixed" : st[i].flag ? "Flagged" : "Open"}
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="sr" role="status" aria-live="polite">
                  {fin ? "Review complete: six problems fixed." : ""}
                </p>
              </div>
              <div className="cn-end">
                <p>
                  This is what we do to every agent, app and site{" "}
                  <em>before</em> you see it.
                </p>
                <a className="btn btn-p" href="#contact">
                  Start a project{" "}
                  <span className="ar" aria-hidden="true">
                    →
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
