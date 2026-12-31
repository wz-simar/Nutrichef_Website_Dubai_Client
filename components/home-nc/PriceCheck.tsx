import Link from "next/link";
import { cx } from "@/components/nc/cx";
import { SectionHead } from "@/components/nc/SectionHead";
import { GOAL_WEDGE } from "@/lib/redesign/dish-utils";
import { goalPlate } from "@/lib/redesign/menu";
import type { GoalKey } from "@/lib/redesign/types";
import { GOAL_CARDS } from "./GoalCards.data";
import styles from "./PriceCheck.module.css";
import { PriceCheckBuilder, type PriceGoal } from "./PriceCheckBuilder";
import type { HomeSectionProps } from "./types";

/** Goal tiles, in the order of screen 04. Hints describe the goal, not a price. */
const GOALS: { key: GoalKey; label: string; hint: string }[] = [
  { key: "fat-loss", label: "Fat Loss", hint: "Lean, high protein" },
  { key: "muscle-gain", label: "Muscle Gain", hint: "Protein + carbs" },
  { key: "balanced", label: "Balanced", hint: "All-round" },
  { key: "diabetic", label: "Diabetic-Friendly", hint: "Steady, low GI" },
  { key: "glp1", label: "GLP-1 Support", hint: "Protein-dense" },
  { key: "vegetarian", label: "Vegetarian", hint: "Meat-free" },
];

/**
 * 04 · Check your price. Server shell (heading, copy, goal plates from the live
 * menu); the estimator is a client island whose maths uses the real package
 * sheet in lib/nutrichefPackages.ts. Its default state is server-rendered.
 */
export function PriceCheck({ dishes }: HomeSectionProps) {
  const goals: PriceGoal[] = GOALS.map((g) => {
    const d = goalPlate(dishes, g.key);
    return {
      ...g,
      api: GOAL_CARDS.find((c) => c.key === g.key)?.api ?? g.key,
      wedge: GOAL_WEDGE[g.key],
      dish: d ? { title: d.title, cutout: d.cutout, photoUrl: d.photoUrl } : null,
    };
  });

  return (
    <section id="price" aria-labelledby="price-title" className={cx("nc-section", styles.section)} data-nc-mbar-hide="">
      <div className="nc-container">
        <SectionHead
          id="price-title"
          layout="split"
          className={styles.head}
          eyebrow="Check your price"
          title={
            <>
              Your plan, priced <em>in three taps.</em>
            </>
          }
          action={
            <p className={cx("nc-lead", styles.lead)}>
              No login to see a price. Pick a goal, how much you eat and for how long; pay only when you&apos;re ready.
            </p>
          }
        />
        <PriceCheckBuilder goals={goals} dishCount={dishes.length} />
        <p className={styles.source}>
          Prices come from the current NutriChef package sheet and include delivery. Muscle Gain has its own sheet; every
          other goal is priced on the Weight Loss sheet.
        </p>
        <p className={styles.source}>
          <Link href="/blogs/Top-5-Healthy-Meal-Delivery-Services-in-Dubai" className="nc-link">
            Top 5 meal plans in Dubai compared
          </Link>
        </p>
      </div>
    </section>
  );
}
