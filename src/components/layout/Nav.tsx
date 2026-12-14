"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { nav } from "@/content/site";
import { Mark } from "./Mark";
import { ThemeSwitch } from "./ThemeSwitch";
import "./layout.css";

export function Nav({ home = true }: { home?: boolean }) {
  const href = (l: (typeof nav)[number]) => (home ? l.anchor : l.page);
  const cta = home ? "#contact" : "/contact/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(scrollY > 12);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`nav${scrolled ? " scrolled" : ""}${open ? " open" : ""}`} id="nav">
      <div className="wrap nav-in">
        <Link className="mark" href={home ? "#top" : "/"} aria-label="critic tech, home" onClick={close}>
          <Mark />
          critic tech
        </Link>
        <nav aria-label="Primary">
          <ul className="nav-links">
            {nav.map((l) => (
              <li key={l.label}>
                <Link href={href(l)}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeSwitch className="nav-theme" />
        <Link className="btn btn-p btn-sm nav-cta" href={cta}>
          Start a project
        </Link>
        <button
          className="menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </div>
      <div className="m-panel" id="mobile-menu" hidden={!open}>
        <ul>
          {nav.map((l, i) => (
            <li key={l.label}>
              <Link href={href(l)} onClick={close}>
                {l.label} <span>{String(i + 1).padStart(2, "0")}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="m-theme">
          <span>Theme</span>
          <ThemeSwitch labels />
        </div>
        <Link className="btn btn-p" href={cta} onClick={close}>
          Start a project <span className="ar" aria-hidden="true">→</span>
        </Link>
      </div>
    </header>
  );
}
