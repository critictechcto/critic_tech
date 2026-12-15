"use client";

import { useEffect } from "react";

/** Homepage only: sections above (the pinned critic scene, draft → reviewed swaps) change height after hydration,
 *  so a link like /#contact lands in the wrong place. Re-scroll to the hash once the page has settled
 *  (after the intro, when it runs). Mount once, after the sections. */
export function HashScroll() {
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    let raf = 0;
    let t = 0;
    const go = () => {
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" }));
      });
    };
    const settle = () => { go(); t = window.setTimeout(go, 600); }; // once more after late layout (fonts, images)
    const root = document.documentElement;
    if (root.classList.contains("intro-on") && !root.dataset.introDone) {
      addEventListener("ct:intro-done", settle, { once: true });
    } else settle();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
      removeEventListener("ct:intro-done", settle);
    };
  }, []);
  return null;
}
