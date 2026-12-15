"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

// The visitor's project brief. Built in <BriefBuilder/> (use cases), reviewed live in
// <CriticStep/>, and pre-fills <ContactLetter/>. One source of truth for all three.

export type BriefType = "website" | "store" | "app" | "ai";
export type BriefIndustry = "resort" | "maker" | "shop" | "travel" | "clinic";
export type BriefGoal = "bookings" | "enquiries" | "sales" | "time";

export const BRIEF_LABELS = {
  type: { website: "a website", store: "an online store", app: "a mobile app", ai: "an AI assistant" },
  industry: { resort: "a beach resort", maker: "a manufacturer", shop: "a retail shop", travel: "a travel agency", clinic: "a clinic" },
  goal: { bookings: "gets more bookings", enquiries: "brings in enquiries", sales: "sells more online", time: "saves staff time" },
} as const;

export type Brief = { type: BriefType; industry: BriefIndustry; goal: BriefGoal };

type Ctx = {
  brief: Brief;
  setBrief: (patch: Partial<Brief>) => void;
  /** true once the visitor has touched the builder — CriticStep/Contact only personalise after this */
  touched: boolean;
  /** increments each time the visitor presses "Review this brief" — CriticStep replays on change */
  reviewTick: number;
  requestReview: () => void;
  /** one-line human sentence, e.g. "We build a website for a beach resort that gets more bookings." */
  sentence: string;
};

const BriefCtx = createContext<Ctx | null>(null);

export function BriefProvider({ children }: { children: ReactNode }) {
  const [brief, set] = useState<Brief>({ type: "website", industry: "resort", goal: "bookings" });
  const [touched, setTouched] = useState(false);
  const [reviewTick, setReviewTick] = useState(0);

  const value = useMemo<Ctx>(() => {
    const L = BRIEF_LABELS;
    return {
      brief,
      setBrief: (patch) => {
        setTouched(true);
        set((b) => ({ ...b, ...patch }));
      },
      touched,
      reviewTick,
      requestReview: () => {
        setTouched(true);
        setReviewTick((t) => t + 1);
      },
      sentence: `We build ${L.type[brief.type]} for ${L.industry[brief.industry]} that ${L.goal[brief.goal]}.`,
    };
  }, [brief, touched, reviewTick]);

  return <BriefCtx.Provider value={value}>{children}</BriefCtx.Provider>;
}

export function useBrief() {
  const c = useContext(BriefCtx);
  if (!c) throw new Error("useBrief must be used inside <BriefProvider>");
  return c;
}
