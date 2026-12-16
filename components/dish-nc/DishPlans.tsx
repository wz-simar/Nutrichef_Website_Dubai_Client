import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/nc/Button";
import { cx } from "@/components/nc/cx";
import { MacroBar } from "@/components/nc/MacroBar";
import { Plate } from "@/components/nc/Plate";
import { SectionHead } from "@/components/nc/SectionHead";
import { dishesForGoal } from "@/lib/redesign/dish-utils";
import { findDishByTitle, goalPlate, HOME_HERO_PICKS } from "@/lib/redesign/menu";
import { PRICES } from "@/lib/redesign/samples";
import type { Dish, GoalKey } from "@/lib/redesign/types";
import { TRIAL_PLAN } from "@/lib/trialPlan";
import type { DishGoal } from "./dish-data";
import { GOALS, planSplit } from "./dish-data";
import { DishImg } from "./DishImg";
import styles from "./DishPage.module.css";
import { NS } from "@/lib/redesign/routes";

const GOAL_KEY: Record<DishGoal, GoalKey> = {
  "muscle-gain": "muscle-gain",
  "fat-loss": "fat-loss",
  "diabetic-glp1": "diabetic",
  balanced: "balanced",
  vegetarian: "vegetarian",
};

/** Fill order when the dish fits fewer than three plans. */
const FILL_GOALS: DishGoal[] = ["muscle-gain", "fat-loss", "balanced", "diabetic-glp1", "vegetarian"];

/** A plate for a goal card that is not the current dish (falls back to it). */
function plateFor(dishes: Dish[], goal: DishGoal, current: Dish, used: Set<string>): Dish {
  const key = GOAL_KEY[goal];
  const pick = goalPlate(dishes, key);
  if (pick && !used.has(pick.id)) return pick;
  return dishesForGoal(dishes, key).find((d) => d.cutout && !used.has(d.id)) ?? current;
}

export function DishPlans({ dish, dishes, goals }: { dish: Dish; dishes: Dish[]; goals: DishGoal[] }) {
  const fitting = new Set(goals);
  const shown = [...goals, ...FILL_GOALS.filter((g) => !fitting.has(g) && (g !== "vegetarian" || dish.isVegetarian))].slice(0, 3);
  const used = new Set<string>([dish.id]);
  const plates = shown.map((g, i) => {
    if (i === 0) return dish;
    const p = plateFor(dishes, g, dish, used);
    used.add(p.id);
    return p;
  });
  const trialDish = HOME_HERO_PICKS.map((t) => findDishByTitle(dishes, t)).find((d) => d?.cutout && !used.has(d.id));

  return (
    <section className="nc-section nc-section--stone" id="dp-plans" aria-labelledby="dp-plans-h">
      <div className="nc-container">
        <SectionHead
          layout="split"
          id="dp-plans-h"
          eyebrow="Plans that include this dish"
          title={
            <>
              Get it in your week, <em>on any of these plans.</em>
            </>
          }
          action={
            <Button href={NS.plans} variant="secondary">
              Compare all plans
            </Button>
          }
        />
        <div className={styles.plansGrid} style={{ "--dp-cols": shown.length + 1 } as CSSProperties}>
          {shown.map((g, i) => {
            const info = GOALS[g];
            const split = planSplit(info.family);
            return (
              <article key={g} className={cx("nc-goal-card", `nc-w-${info.wedge}`)} aria-labelledby={`dp-plan-${g}`}>
                <Plate dish={plates[i]} alt={i === 0 ? "" : plates[i].title} backdrop="bare" sizes="(max-width: 767px) 56vw, 220px" />
                <span className="nc-goal-card__tier">{info.label}</span>
                <h3 className="nc-goal-card__title" id={`dp-plan-${g}`}>
                  {info.title}
                </h3>
                <span className={styles.incl}>
                  <span className={styles.inclThumb} aria-hidden="true">
                    <DishImg dish={dish} sizes="40px" photoClassName={styles.inclPhoto} />
                  </span>
                  {fitting.has(g) ? "Fits this plan's macros" : "Add it to your week"}
                </span>
                <MacroBar p={split.p} c={split.c} f={split.f} legend label={`${info.label} plan energy split: ${split.p}% protein, ${split.c}% carbs, ${split.f}% fat`} />
                <p className={cx("nc-goal-card__price", styles.goalPrice)}>
                  <span>
                    from <b>AED {info.perDay}</b> / day
                  </span>
                  <Link className={cx("nc-link", styles.goalCardLink)} href={NS.plans} aria-label={`View the ${info.label} plan`}>
                    View plan
                  </Link>
                </p>
              </article>
            );
          })}
          <article className={styles.trial} aria-labelledby="dp-trial-h">
            <span className={styles.trialTier}>Not sure yet?</span>
            <h3 id="dp-trial-h">Taste it first with a {TRIAL_PLAN.title}.</h3>
            <p>
              Two chef meals, a detox juice and a snack, for one day. No long commitment.
            </p>
            <div className={styles.trialPrice}>AED {PRICES.tasteTrial}</div>
            <Button href={NS.trial} variant="light" arrow>
              Book a {TRIAL_PLAN.title}
            </Button>
            {trialDish?.cutout ? (
              <span className={styles.trialPlate} aria-hidden="true">
                <DishImg dish={trialDish} sizes="(max-width: 767px) 70vw, 280px" />
              </span>
            ) : null}
          </article>
        </div>
      </div>
    </section>
  );
}
