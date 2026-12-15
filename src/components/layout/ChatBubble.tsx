"use client";

import { useEffect } from "react";
import { chatbot } from "@/content/site";

const SDK = "https://cdn.jsdelivr.net/npm/@typebot.io/js@0.10.11/dist/web.js";

/* Loads our Typebot chat bubble after the page has settled: never during the intro on the home page,
   and only once per visit (the layout persists across client-side navigation).
   Colours and theme come from the bot's own Typebot settings. */
export function ChatBubble() {
  useEffect(() => {
    const preview = new URLSearchParams(location.search).has("bot");
    const w = window as typeof window & { __ctBot?: boolean };
    if ((!chatbot.enabled && !preview) || w.__ctBot) return;

    const inject = () => {
      if (w.__ctBot) return;
      w.__ctBot = true;
      const s = document.createElement("script");
      s.type = "module";
      s.textContent = `import Typebot from ${JSON.stringify(SDK)};
Typebot.initBubble({
  typebot: ${JSON.stringify(chatbot.typebot)},
  apiHost: ${JSON.stringify(chatbot.apiHost)},
});`;
      document.body.appendChild(s);
    };
    const delay = location.pathname === "/" ? 4000 : 1500;
    const t = setTimeout(() => {
      if ("requestIdleCallback" in window) requestIdleCallback(inject, { timeout: 3000 });
      else inject();
    }, delay);
    return () => clearTimeout(t);
  }, []);

  return null;
}
