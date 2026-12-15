"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { useBrief, type BriefType } from "@/components/brief/BriefContext";
import { site } from "@/content/site";
import "./contact-letter.css";

// Contact — concept 1's "letter to the editor" mad-libs form, restyled for the dark system.
// Pre-fills from the shared brief once the visitor has touched the builder.

const CHIPS = [
  { key: "website", label: "website" },
  { key: "store", label: "store" },
  { key: "app", label: "app" },
  { key: "ai", label: "AI" },
  { key: "brand", label: "brand" },
  { key: "growth", label: "growth" },
  { key: "unsure", label: "not sure" },
] as const;
type ChipKey = (typeof CHIPS)[number]["key"];

const BRIEF_TO_CHIP: Record<BriefType, ChipKey> = { website: "website", store: "store", app: "app", ai: "ai" };

type Field = "name" | "contact";
type Errors = Partial<Record<Field, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Web3Forms access key (public by design; set NEXT_PUBLIC_WEB3FORMS_KEY at build time). Without it the form
// says so and offers the same letter on WhatsApp, so a lead is never silently lost.
const FORM_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";
const FORM_URL = "https://api.web3forms.com/submit";

const isPhone = (v: string) => /^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 7;

export function ContactLetter({ heading = "h2" }: { heading?: "h1" | "h2" }) {
  const Heading = heading;
  const { brief, touched, sentence } = useBrief();

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [when, setWhen] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [chips, setChips] = useState<ChipKey[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [fallback, setFallback] = useState(""); // prefilled WhatsApp link, shown when sending fails
  const [fromBrief, setFromBrief] = useState(false);

  const msgDirty = useRef(false); // the visitor typed their own message — never overwrite it
  const autoChip = useRef<ChipKey | null>(null); // chip we pre-selected from the brief (until the visitor toggles it)
  const nameRef = useRef<HTMLInputElement>(null);
  const botRef = useRef<HTMLInputElement>(null); // Web3Forms bot trap: people never see or tick it
  const contactRef = useRef<HTMLInputElement>(null);

  // Pre-fill from the brief builder.
  useEffect(() => {
    if (!touched) return;
    const next = BRIEF_TO_CHIP[brief.type];
    setChips((cur) => {
      let out = cur.filter((c) => c !== autoChip.current || c === next);
      if (!out.includes(next)) out = [...out, next];
      return out;
    });
    autoChip.current = next;
    if (!msgDirty.current) {
      setMessage(sentence);
      setFromBrief(true);
    }
  }, [touched, brief.type, sentence]);

  const toggleChip = (k: ChipKey) => {
    if (autoChip.current === k) autoChip.current = null;
    setChips((cur) => (cur.includes(k) ? cur.filter((c) => c !== k) : [...cur, k]));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!name.trim()) e.name = "Add your name, so we know who we're writing back to.";
    const c = contact.trim();
    if (!c) e.contact = "Add an email or phone number we can reach you on.";
    else if (!EMAIL.test(c) && !isPhone(c)) e.contact = "That doesn't look like an email or phone number yet.";
    return e;
  };

  const letterText = () =>
    [
      `Name: ${name.trim()}`,
      company.trim() && `Company: ${company.trim()}`,
      chips.length > 0 && `Needs: ${chips.map((k) => CHIPS.find((c) => c.key === k)?.label).join(", ")}`,
      when.trim() && `When: ${when.trim()}`,
      `Contact: ${contact.trim()}`,
      message.trim() && `\n${message.trim()}`,
    ].filter(Boolean).join("\n");

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (sending) return;
    const e = validate();
    setErrors(e);
    if (e.name || e.contact) {
      setSent(false);
      const n = (e.name ? 1 : 0) + (e.contact ? 1 : 0);
      const blank = (e.name ? 1 : 0) + (e.contact && !contact.trim() ? 1 : 0);
      setStatus(blank === n ? (n === 2 ? "Almost — two blanks still need filling." : "Almost — one blank still needs filling.") : "Almost — check the highlighted detail.");
      (e.name ? nameRef : contactRef).current?.focus();
      return;
    }
    const wa = `${site.whatsapp.href}?text=${encodeURIComponent("Hi critic tech,\n\n" + letterText())}`;
    const fail = (why: string) => {
      setSent(false);
      setFallback(wa);
      setStatus(`${why} Send the same letter on WhatsApp, or email ${site.email}.`);
    };
    if (botRef.current?.checked) { setSent(true); setStatus("Brief received — we'll reply soon."); return; }
    if (!FORM_KEY) return fail("The form can't send right now.");
    setSending(true);
    setFallback("");
    setStatus("Sending…");
    try {
      const res = await fetch(FORM_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: FORM_KEY,
          subject: `New brief from ${name.trim()}${company.trim() ? ` (${company.trim()})` : ""}`,
          from_name: "critictech.com",
          name: name.trim(),
          company: company.trim(),
          needs: chips.join(", "),
          when: when.trim(),
          contact: contact.trim(),
          ...(EMAIL.test(contact.trim()) ? { email: contact.trim() } : {}),
          message: message.trim(),
          botcheck: false,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean };
      if (!res.ok || data.success === false) throw new Error(String(res.status));
      setSent(true);
      setStatus("Brief received — we'll reply soon.");
    } catch {
      fail("That didn't go through.");
    } finally {
      setSending(false);
    }
  };

  // clear a field's error as soon as it is fixed
  const fix = (f: Field) => {
    if (!errors[f]) return;
    setErrors((cur) => ({ ...cur, [f]: undefined }));
    setStatus("");
  };

  const errAttrs = (f: Field) =>
    errors[f] ? { "aria-invalid": true as const, "aria-describedby": `cl-err-${f}` } : {};

  return (
    <section id="contact" className="sec cl" aria-labelledby="cl-h">
      <div className="wrap cl-grid">
        <div className="cl-side">
          <p className="eyebrow live rv">Start a project</p>
          <Heading className="h2 rv" id="cl-h" style={{ "--d": ".06s" } as CSSProperties}>
            Tell us what you&rsquo;re building. We&rsquo;ll tell you what we&rsquo;d <em>change</em>.
          </Heading>
          <p className="lede rv" style={{ "--d": ".12s" } as CSSProperties}>
            Fill in the blanks — a few lines is enough. You&rsquo;ll hear back from a person, not a sales sequence.
          </p>
          <ul className="cl-direct rv" style={{ "--d": ".16s" } as CSSProperties}>
            <li><span>WhatsApp</span><a href={site.whatsapp.href} rel="noopener">{site.whatsapp.display}</a></li>
            <li><span>Email</span><a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li><span>Based in</span><p>{site.location}</p></li>
          </ul>
        </div>

        <form className={`cl-letter rv${sent ? " is-sent" : ""}`} method="post" action={FORM_URL} noValidate onSubmit={onSubmit} style={{ "--d": ".1s" } as CSSProperties} aria-labelledby="cl-form-h">
          <h3 className="sr" id="cl-form-h">Write to <span>critic tech</span></h3>
          {FORM_KEY && <input type="hidden" name="access_key" value={FORM_KEY} />}
          <input ref={botRef} type="checkbox" name="botcheck" tabIndex={-1} aria-hidden="true" style={{ display: "none" }} />
          <div className="cl-stamp" aria-hidden="true">Received</div>

          <div className="cl-body">
            <p>
              Dear <span className="cl-name-brand">critic tech</span>,
            </p>
            <p>
              my name is{" "}
              <label htmlFor="cl-name" className="sr">Your name (required)</label>
              <input
                id="cl-name" ref={nameRef} name="name" type="text" autoComplete="name" required
                placeholder="your name" size={10} value={name}
                onChange={(e) => { setName(e.target.value); fix("name"); }}
                {...errAttrs("name")}
              />
              , from{" "}
              <label htmlFor="cl-co" className="sr">Company (optional)</label>
              <input
                id="cl-co" name="company" type="text" autoComplete="organization"
                placeholder="company" size={10} value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
              . We need{" "}
              <span className="cl-chips" role="group" aria-label="What you need">
                {CHIPS.map((c) => (
                  <button
                    key={c.key} type="button" className="cl-chip"
                    aria-pressed={chips.includes(c.key)} onClick={() => toggleChip(c.key)}
                  >
                    {c.label}
                  </button>
                ))}
              </span>
              … we&rsquo;d like to start{" "}
              <label htmlFor="cl-when" className="sr">When you&rsquo;d like to start (optional)</label>
              <input
                id="cl-when" name="when" type="text" placeholder="when" size={9} value={when}
                onChange={(e) => setWhen(e.target.value)}
              />
              . Reach me at{" "}
              <label htmlFor="cl-contact" className="sr">Email or phone (required)</label>
              <input
                id="cl-contact" ref={contactRef} name="contact" type="text" inputMode="email" autoComplete="email" required
                placeholder="email or phone" size={15} value={contact}
                onChange={(e) => { setContact(e.target.value); fix("contact"); }}
                {...errAttrs("contact")}
              />
              .
            </p>
          </div>

          <div className="cl-msg">
            <div className="cl-msg-head">
              <label htmlFor="cl-message">Anything else? <span>(optional)</span></label>
              {fromBrief && <span className="cl-attached">Brief attached from the builder</span>}
            </div>
            <textarea
              id="cl-message" name="message" rows={3} value={message}
              placeholder="What are you building, and what's getting in the way?"
              onChange={(e) => { msgDirty.current = true; setFromBrief(false); setMessage(e.target.value); }}
            />
          </div>

          {(errors.name || errors.contact) && (
            <ul className="cl-errs">
              {errors.name && <li id="cl-err-name">{errors.name}</li>}
              {errors.contact && <li id="cl-err-contact">{errors.contact}</li>}
            </ul>
          )}

          <div className="cl-sign">
            <span className="cl-yours">Yours, <em>{name.trim() || "—"}</em></span>
            <button className="btn btn-p" type="submit" disabled={sending} aria-busy={sending}>
              {sending ? "Sending" : "Send letter"} <span className="ar" aria-hidden="true">→</span>
            </button>
          </div>
          <p className={`cl-status${sent ? " ok" : ""}`} role="status">{status}</p>
          {fallback && !sent && (
            <a className="btn btn-s cl-wa" href={fallback} target="_blank" rel="noopener">
              Send it on WhatsApp <span className="ar" aria-hidden="true">↗</span>
            </a>
          )}
        </form>
      </div>
    </section>
  );
}
