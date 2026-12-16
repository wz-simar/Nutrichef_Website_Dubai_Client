"use client";
/**
 * Right column of the /plans builder (mockup 07 aside): sticky summary card, then the promises,
 * Taste Trial teaser, "Swap any dish" and help cards. Place it as the second column of the builder
 * grid; it stretches to the grid height. The summary sticks inside its own wrapper (.track), and
 * the stuck summary never slides over the side cards. Hidden on phones (<768px), where
 * MobileSummaryBar and the *Mobile cards take over.
 *
 * Desktop (≥1024px): the track ends where step 5 (#delivery-details) begins, so the summary rides
 * along steps 1–4 and leaves with step 4. In step 5, which has its own total and Continue, the
 * aside shows the side cards from the step's top instead of a half-scrolled summary sliding under
 * the site header. Without JS (or before hydration) the track fills the column above the cards,
 * which sit at its bottom.
 */
import { type RefObject, useEffect, useRef } from "react";
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import type { PlanBuilderDishData } from "@/lib/plans-nc/types";
import { PLAN_IDS } from "./ids";
import { PlanSummary } from "./PlanSummary";
import { HelpCard, Perks, SwapCard, TrialCard, trialTeaserPrice } from "./SideCards";
import s from "./Aside.module.css";

const DESKTOP = "(min-width: 1024px)";

/** Keeps --plans-track-h = distance from the aside top to step 5's top (desktop only). */
function useTrackToStep5(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const aside = ref.current;
    const grid = aside?.parentElement;
    if (!aside || !grid || typeof ResizeObserver === "undefined") return;
    const mq = window.matchMedia(DESKTOP);
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const step5 = document.getElementById(PLAN_IDS.delivery);
        const sticky = aside.querySelector<HTMLElement>("[data-plans-sticky]");
        if (!mq.matches || !step5 || !sticky || !grid.contains(step5)) {
          aside.style.removeProperty("--plans-track-h");
          delete aside.dataset.split;
          return;
        }
        const gap = parseFloat(getComputedStyle(aside).rowGap) || 0;
        const h = step5.getBoundingClientRect().top - aside.getBoundingClientRect().top - gap;
        aside.style.setProperty("--plans-track-h", `${Math.max(Math.round(h), Math.ceil(sticky.offsetHeight))}px`);
        aside.dataset.split = "";
      });
    };
    const ro = new ResizeObserver(measure);
    for (const el of grid.children) ro.observe(el);
    mq.addEventListener("change", measure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      mq.removeEventListener("change", measure);
    };
  }, [ref]);
}

export function PlanAside({ b, dishData, className }: { b: PlanBuilderState; dishData: PlanBuilderDishData; className?: string }) {
  const goalLabel = b.goals.find((g) => g.selected)?.label ?? b.selectedProgramme?.title ?? "your goal";
  const ref = useRef<HTMLElement>(null);
  useTrackToStep5(ref);
  return (
    <aside ref={ref} className={[s.aside, className].filter(Boolean).join(" ")} aria-label="Plan summary">
      <div className={s.track}>
        <div className={s.sticky} data-plans-sticky="">
          <PlanSummary b={b} dishData={dishData} headingId="plans-summary-h" />
        </div>
      </div>
      <div className={s.end}>
        <Perks />
        <TrialCard data={dishData} goal={b.activeGoalId} days={b.durationDays} price={trialTeaserPrice(b)} />
        <SwapCard data={dishData} goal={b.activeGoalId} goalLabel={goalLabel} />
        <HelpCard />
      </div>
    </aside>
  );
}
