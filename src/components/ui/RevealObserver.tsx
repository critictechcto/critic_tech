"use client";

import { useEffect } from "react";

/** Adds `.in` to every `.rv` element as it scrolls into view (also ones rendered later). Mount once. */
export function RevealObserver() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const watch = (root: ParentNode) =>
      root.querySelectorAll<HTMLElement>(".rv:not(.in)").forEach((el) => (reduce ? el.classList.add("in") : io.observe(el)));
    watch(document);
    const mo = new MutationObserver((muts) => {
      for (const m of muts) m.addedNodes.forEach((n) => n instanceof HTMLElement && watch(n.parentNode ?? n));
    });
    mo.observe(document.body, { childList: true, subtree: true });
    // safety: anything still hidden after 4s (e.g. observer never fired) becomes visible
    const t = setTimeout(() => document.querySelectorAll(".rv:not(.in)").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight) el.classList.add("in");
    }), 4000);
    return () => {
      io.disconnect();
      mo.disconnect();
      clearTimeout(t);
    };
  }, []);
  return null;
}
