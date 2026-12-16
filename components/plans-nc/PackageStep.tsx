"use client";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/nc/cx";
import { CheckIcon } from "@/components/nc/icons";
import { MacroBar } from "@/components/nc/MacroBar";
import { Plate } from "@/components/nc/Plate";
import { Tbc } from "@/components/nc/Tbc";
import { DEFAULT_GOAL } from "@/lib/plans-nc/goals";
import { SAMPLE_PLAN_PACKAGES, SHOW_SAMPLES } from "@/lib/redesign/samples";
import type { PackageCode } from "@/lib/nutrichefPackages";
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import type { PackageOption, PlanBuilderDishData } from "@/lib/plans-nc/types";
import type { Dish } from "@/lib/redesign/types";
import { packageCardDishes } from "./dishPicks";
import { StepHead, STEP_IDS, type StepState } from "./StepperHead";
import { radioKeyDown, rovingTabIndex } from "./Stepper.radio";
import shell from "./PlanBuilder.module.css";
import s from "./PackageStep.module.css";

const SLOT_NAME: Record<string, string> = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner" };

/**
 * The package sheet calls the daily drink "detox" on most packages and "drink" on Weight Loss
 * Plan C; it is the same daily detox slot (the day preview shows it as "Detox" for every plan), so
 * the cards and the step lead use one word for it.
 */
export const DAILY_DRINK_RE = /detox|drink|juice/i;

/** Meal-slot chips from the package sheet: main meals, snacks (am/pm) and the daily detox drink. */
export function packageChips(pkg: Pick<PackageOption, "mealSlots" | "what">): string[] {
  const chips = pkg.mealSlots.filter((x) => SLOT_NAME[x]).map((x) => SLOT_NAME[x]);
  const snacks = pkg.mealSlots.filter((x) => x === "am_meal" || x === "pm_meal").length;
  if (snacks === 1) chips.push("Snack");
  if (snacks > 1) chips.push(`${snacks} snacks`);
  if (DAILY_DRINK_RE.test(pkg.what)) chips.push("Detox");
  return chips;
}

/** "Breakfast + lunch" → "Breakfast & lunch". */
const amp = (t: string) => t.replace(/\s*\+\s*/g, " & ");
/** "Breakfast + lunch" → "breakfast and lunch" (for accessible names). */
const spoken = (t: string) => t.replace(/\s*\+\s*/g, " and ").toLowerCase();
/** "1000–1100 kcal" → "1,000–1,100". */
const kcalRange = (t: string) =>
  t
    .replace(/\s*kcal\s*$/i, "")
    .trim()
    .replace(/\d{4,}/g, (n) => Number(n).toLocaleString("en-US"));

function CardIcon() {
  return (
    <span className={shell.radio} aria-hidden="true">
      <CheckIcon />
    </span>
  );
}

/**
 * Step 2 · meals a day (mockup .plans): the goal family's packages A/B/C as radio cards with real
 * meal slots, the sheet's kcal range and macro split, a real dish and a computed "from" day rate.
 * Phones: a swipe carousel with the selected card centred and dots below.
 */
export function PackageStep({
  b,
  dishData,
  state,
  onSelect,
}: {
  b: PlanBuilderState;
  dishData: PlanBuilderDishData;
  state: StepState;
  onSelect: (code: PackageCode) => void;
}) {
  const titleId = "plan-meals-title";
  const goal = b.activeGoalId ?? DEFAULT_GOAL;
  const wedge = b.goals.find((g) => g.id === goal)?.wedge ?? "beet";
  const scroller = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(0);
  const checked = b.packages.findIndex((p) => p.selected);
  // One real dish per card, each different and never the hero's plate: the package's main slots.
  const cardDish: Partial<Record<PackageCode, Dish>> = packageCardDishes(dishData, goal, b.packages.map((p) => p.code));
  const drinkNote = b.packages.every((p) => DAILY_DRINK_RE.test(p.what))
    ? "Each plan includes a daily snack and a cold-pressed detox juice."
    : "Each plan includes a daily snack.";

  // Phones: keep the selected card centred in the carousel (scrolls the row, never the page).
  useEffect(() => {
    const row = scroller.current;
    if (!row || row.scrollWidth <= row.clientWidth + 4 || checked < 0) return;
    const card = row.children[checked] as HTMLElement | undefined;
    if (!card) return;
    const left = card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, [checked]);

  useEffect(() => {
    const row = scroller.current;
    if (!row) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const mid = row.scrollLeft + row.clientWidth / 2;
        let best = 0;
        let bestD = Infinity;
        Array.from(row.children).forEach((c, i) => {
          const el = c as HTMLElement;
          const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
        setInView(best);
      });
    };
    onScroll();
    row.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      row.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className={shell.step} id={STEP_IDS.plan} aria-labelledby={titleId}>
      <StepHead
        n={2}
        state={state}
        titleId={titleId}
        title={
          <>
            How many meals <em>a day?</em>
          </>
        }
        sub={drinkNote}
      />

      <div ref={scroller} className={s.plans} role="radiogroup" aria-labelledby={titleId}>
        {b.packages.map((pkg, i) => {
          const main = cardDish[pkg.code];
          const nick = SHOW_SAMPLES ? SAMPLE_PLAN_PACKAGES.nicknames[pkg.code] : null;
          const popular = SHOW_SAMPLES && SAMPLE_PLAN_PACKAGES.mostPopular === pkg.code;
          const chips = packageChips(pkg);
          const descId = `plan-pkg-${pkg.code}-desc`;
          // Short accessible name; the card's details are its description.
          const a11yName = `${pkg.title}${nick ? `, ${nick}` : ""}, ${spoken(pkg.when)}, from AED ${pkg.fromPerDayAed.toLocaleString("en-US")} a day`;
          return (
            <div
              key={pkg.code}
              role="radio"
              aria-checked={pkg.selected}
              aria-label={a11yName}
              aria-describedby={descId}
              tabIndex={rovingTabIndex(i, checked)}
              className={cx(s.plan, `nc-w-${wedge}`, pkg.selected && s.isSelected)}
              onClick={() => onSelect(pkg.code)}
              onKeyDown={(e) => radioKeyDown(e, (n) => onSelect(b.packages[n].code))}
            >
              <span className={s.media} aria-hidden="true">
                {popular ? (
                  <span className={s.ribbon}>
                    <Tbc>Most popular</Tbc>
                  </span>
                ) : null}
                <span className={s.count}>
                  <b>{pkg.mainMeals}</b>
                  <span>meals a day</span>
                </span>
                {main ? (
                  <span className={s.plate}>
                    <Plate dish={main} alt="" backdrop="bare" fill="100%" sizes="(max-width: 767px) 150px, 240px" />
                  </span>
                ) : null}
              </span>

              <span className={s.body}>
                <span className={s.head}>
                  <span className={s.tier}>
                    {pkg.title}
                    <span className={s.hideM}> · {amp(pkg.when)}</span>
                  </span>
                  <span className={s.name}>
                    {nick ? <Tbc>{nick}</Tbc> : amp(pkg.when)}
                  </span>
                </span>

                <span className={s.slots}>
                  {pkg.mainMeals >= 3 ? <span className={cx(s.slot, s.showM)}>All {pkg.mainMeals} meals</span> : null}
                  {chips.map((c) => (
                    <span key={c} className={cx(s.slot, pkg.mainMeals >= 3 && SLOT_NAME[c.toLowerCase()] && s.hideM)}>
                      {c}
                    </span>
                  ))}
                </span>

                <span className={s.kc}>
                  {/* Scoped to this package's meals: the goal note in step 1 is the full-day target. */}
                  <span className="nc-kcal">
                    ≈ <b>{kcalRange(pkg.macros.calories)}</b> kcal / day
                  </span>
                  <span className={s.msrc}>From {pkg.title} meals · target split</span>
                </span>

                <span className={s.macros}>
                  <MacroBar p={pkg.energySplit.p} c={pkg.energySplit.c} f={pkg.energySplit.f} label={`Energy from protein ${pkg.energySplit.p}%, carbs ${pkg.energySplit.c}%, fat ${pkg.energySplit.f}%`} />
                  <span className={cx("nc-macro-legend", s.legend)} aria-hidden="true">
                    <span className="nc-macro nc-macro--p">
                      <b>{pkg.energySplit.p}%</b> P
                    </span>
                    <span className="nc-macro nc-macro--c">
                      <b>{pkg.energySplit.c}%</b> C
                    </span>
                    <span className="nc-macro nc-macro--f">
                      <b>{pkg.energySplit.f}%</b> F
                    </span>
                  </span>
                </span>

                <span className={s.foot}>
                  <span id={descId} className="nc-sr-only">
                    {chips.join(", ")}. {pkg.title} meals give about {kcalRange(pkg.macros.calories)} kcal a day.
                  </span>
                  <span className={s.price}>
                    from
                    <b>AED {pkg.fromPerDayAed.toLocaleString("en-US")}</b>
                    per day
                  </span>
                  <CardIcon />
                </span>
              </span>
            </div>
          );
        })}
      </div>
      <div className={s.dots} aria-hidden="true">
        {b.packages.map((p, i) => (
          <i key={p.code} className={i === inView ? s.on : undefined} />
        ))}
        <span>Swipe · {b.packages.length} plans</span>
      </div>
    </section>
  );
}
