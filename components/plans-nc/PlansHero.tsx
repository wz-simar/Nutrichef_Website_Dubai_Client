import Link from "next/link";
import { cx } from "@/components/nc/cx";
import { CheckIcon } from "@/components/nc/icons";
import { Plate } from "@/components/nc/Plate";
import { WedgeDial } from "@/components/nc/WedgeDial";
import { DEFAULT_GOAL, PLAN_GOALS } from "@/lib/plans-nc/goals";
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import type { GoalId, PlanBuilderDishData } from "@/lib/plans-nc/types";
import type { Dish, Wedge } from "@/lib/redesign/types";
import { heroDishForGoal } from "./dishPicks";
import s from "./PlansHero.module.css";
import { NS } from "@/lib/redesign/routes";

/** The dial's wedges, one per goal tile, in tile order. */
const DIAL_WEDGES: Wedge[] = PLAN_GOALS.map((g) => g.wedge);
const STEP = 360 / DIAL_WEDGES.length;
/** Where the selected goal's wedge points (clockwise from 12 o'clock): lower left, behind the kcal chip. */
const POINT_AT = 236;

/**
 * Hero dish for a goal: a live-menu dish suited to the goal that is not one of the package cards'
 * plates (see dishPicks.ts), so the same plate is not repeated down the page.
 */
export function heroDishFor(dishData: PlanBuilderDishData, goal: GoalId): Dish | null {
  return heroDishForGoal(dishData, goal);
}

/** Screen 07 hero: breadcrumb, the page's only H1, ticks, and the goal dial with a real dish. */
export function PlansHero({ b, dishData }: { b: PlanBuilderState; dishData: PlanBuilderDishData }) {
  const goalId = b.activeGoalId ?? DEFAULT_GOAL;
  const goal = b.goals.find((g) => g.id === goalId) ?? b.goals[0];
  const index = Math.max(0, PLAN_GOALS.findIndex((g) => g.id === goalId));
  const dish = heroDishFor(dishData, goalId);
  const wedge = goal?.wedge ?? "beet";
  const selectedName = b.activeGoalId ? goal?.label : (b.selectedProgramme?.title ?? goal?.label);

  return (
    <section className={s.hero} aria-labelledby="plans-title">
      <div className="nc-container">
        <div className={s.grid}>
          <div className={s.copy}>
            <nav className={s.crumbs} aria-label="Breadcrumb">
              <ol>
                <li>
                  <Link href={NS.home}>Home</Link>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </li>
                <li>
                  <span aria-current="page">Plans</span>
                </li>
              </ol>
            </nav>
            <span className="nc-eyebrow">
              {b.isAuthenticated ? "Plan builder" : "Plan builder · no sign-up needed"}
            </span>
            <h1 className={cx("nc-h1", s.title)} id="plans-title">
              Build your plan. <em>See the price as you go.</em>
            </h1>
            <p className={cx("nc-lead", s.lead)}>
              Pick a goal, choose how many meals a day and set your length.
              <span className={s.hideM}> Cooked fresh in Dubai, planned by our nutrition team, at your door before 10 AM.</span>
            </p>
            <ul className={s.ticks}>
              <li>
                <CheckIcon />
                {b.isAuthenticated ? "Signed in · straight to checkout" : "No login until checkout"}
              </li>
              <li>
                <CheckIcon />
                Pause or swap a day on WhatsApp
              </li>
              <li>
                <CheckIcon />
                Dubai, Abu Dhabi, Sharjah &amp; Ajman
              </li>
            </ul>
          </div>

          <div className={cx(s.stage, `nc-w-${wedge}`)} aria-hidden="true">
            <WedgeDial
              className={s.dial}
              wedges={DIAL_WEDGES}
              from={-STEP / 2}
              gapDeg={0.9}
              rotate={POINT_AT - STEP * index}
            />
            <div className={s.hub} />
            {dish ? (
              <div key={dish.id} className={cx("nc-float", s.plate)}>
                <Plate dish={dish} alt="" backdrop="bare" fill="92%" sizes="(max-width: 767px) 230px, (max-width: 1023px) 290px, 340px" loading="eager" />
              </div>
            ) : null}
            <span className={cx("nc-badge nc-badge--dark", s.tag)}>{selectedName} selected</span>
            {dish ? (
              <div className={cx("nc-glass", s.glass)}>
                <span className={cx("nc-glass__thumb", s.glassThumb)}>{dish.kcal}</span>
                <span className="nc-glass__text">
                  <b>{dish.title}</b>
                  <span>
                    {dish.kcal} kcal{dish.macrosKnown ? ` · ${dish.protein} g protein` : ""}
                  </span>
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
