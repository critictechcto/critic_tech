"use client";

import { useSyncExternalStore, type KeyboardEvent } from "react";

/* Light / dark / system switch. The real state lives on <html data-theme-pref> and is set before first
   paint by THEME_PREPAINT in app/layout.tsx; this only reads it and calls window.__ctSetTheme. */

type Pref = "light" | "dark" | "system";
const OPTS: { v: Pref; label: string; icon: React.ReactNode }[] = [
  {
    v: "light",
    label: "Light",
    icon: (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="3.6" />
        <path d="M10 1.8v2.1M10 16.1v2.1M1.8 10h2.1M16.1 10h2.1M4.2 4.2l1.5 1.5M14.3 14.3l1.5 1.5M4.2 15.8l1.5-1.5M14.3 5.7l1.5-1.5" />
      </svg>
    ),
  },
  {
    v: "dark",
    label: "Dark",
    icon: (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M16.6 12.4A7 7 0 0 1 7.6 3.4a7 7 0 1 0 9 9Z" />
      </svg>
    ),
  },
  {
    v: "system",
    label: "Auto",
    icon: (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <rect x="2.4" y="3.4" width="15.2" height="10.4" rx="1.6" />
        <path d="M7 17h6M10 13.8V17" />
      </svg>
    ),
  },
];

declare global {
  interface Window {
    __ctSetTheme?: (p: Pref) => void;
  }
}

const subscribe = (cb: () => void) => {
  addEventListener("ct:theme", cb);
  return () => removeEventListener("ct:theme", cb);
};
const read = (): Pref => {
  const p = document.documentElement.dataset.themePref;
  return p === "light" || p === "dark" ? p : "system";
};

export function ThemeSwitch({ labels = false, className = "" }: { labels?: boolean; className?: string }) {
  const pref = useSyncExternalStore(subscribe, read, () => "system" as Pref);
  const set = (p: Pref) => window.__ctSetTheme?.(p);

  // radio-group keys: arrows move and select
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = (OPTS.findIndex((o) => o.v === pref) + d + OPTS.length) % OPTS.length;
    set(OPTS[i].v);
    (e.currentTarget.querySelectorAll("button")[i] as HTMLButtonElement | undefined)?.focus();
  };

  return (
    <div
      className={`theme-sw${labels ? " theme-sw-l" : ""} ${className}`}
      role="radiogroup"
      aria-label="Colour theme"
      onKeyDown={onKey}
      suppressHydrationWarning
    >
      {OPTS.map((o) => {
        const on = pref === o.v;
        return (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            title={o.v === "system" ? "Auto (match device)" : o.label}
            aria-label={o.v === "system" ? "Auto, match device" : o.label}
            onClick={() => set(o.v)}
            suppressHydrationWarning
          >
            {o.icon}
            {labels && <span>{o.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
