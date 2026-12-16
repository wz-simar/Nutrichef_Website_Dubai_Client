"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cx } from "@/components/nc/cx";
import { CheckIcon } from "@/components/nc/icons";
import { Tbc } from "@/components/nc/Tbc";
import { SAMPLE_PLAN_PACKAGES, SHOW_SAMPLES } from "@/lib/redesign/samples";
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import type { GoalId, PlanBuilderDishData } from "@/lib/plans-nc/types";
import type { Dish } from "@/lib/redesign/types";
import { goalTileDishes } from "./dishPicks";
import { StepHead, STEP_IDS, type StepState } from "./StepperHead";
import { radioKeyDown, rovingTabIndex } from "./Stepper.radio";
import shell from "./PlanBuilder.module.css";
import s from "./GoalStep.module.css";
import { NS } from "@/lib/redesign/routes";

/** A real dish for each goal tile thumbnail: a different dish on every tile (see dishPicks.ts). */
function tileThumbs(dishData: PlanBuilderDishData, goals: readonly GoalId[]): Partial<Record<GoalId, Dish>> {
  return goalTileDishes(dishData, goals);
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z" />
      <path d="m8.8 12.2 2.2 2.2 4.4-4.6" />
    </svg>
  );
}

function LeafIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" />
      <path d="M5 19 13 11" />
    </svg>
  );
}

/**
 * Step 1 · goal (mockup .goals): 6 goal tiles as one radio group, plus a "More programmes"
 * disclosure that lists every other programme the kitchen runs (templates the tiles do not
 * map to), so none of today's programmes disappear.
 */
export function GoalStep({
  b,
  dishData,
  state,
  onSelectGoal,
  onSelectProgramme,
}: {
  b: PlanBuilderState;
  dishData: PlanBuilderDishData;
  state: StepState;
  onSelectGoal: (id: GoalId) => void;
  onSelectProgramme: (id: string) => void;
}) {
  const titleId = "plan-goal-title";
  // Static id (one goal step per page): a useId here mismatched on hydration in dev when Next's
  // dev-only segment wrappers changed the tree above the page.
  const moreId = "plan-goal-more";
  const more = b.moreProgrammes;
  const rowId = b.programmeRowId ?? b.programmeId;
  const moreSelected = b.activeGoalId == null && more.some((p) => p.id === rowId);
  // Open by default while a programme from the list is selected (?goal=, saved selection), until toggled.
  const [openState, setOpen] = useState<boolean | null>(null);
  const open = openState ?? moreSelected;

  const checkedGoal = b.goals.findIndex((g) => g.selected);
  const thumbs = tileThumbs(dishData, b.goals.map((g) => g.id));
  const checkedMore = more.findIndex((p) => moreSelected && p.id === rowId);
  const activeGoal = b.goals.find((g) => g.selected) ?? null;
  const programme = b.selectedProgramme;
  const label = activeGoal?.label ?? programme?.title ?? "Your";
  const kcal = activeGoal?.kcal ?? programme?.kcal ?? null;

  return (
    <section className={shell.step} id={STEP_IDS.goal} aria-labelledby={titleId}>
      <StepHead
        n={1}
        state={state}
        titleId={titleId}
        title="Your goal"
        sub="Every goal has its own menu rotation and macro targets."
        aside={
          <Link className={shell.blkLink} href={NS.goals}>
            Compare goals
          </Link>
        }
      />

      <div className={s.goals} role="radiogroup" aria-labelledby={titleId}>
        {b.goals.map((g, i) => {
          const dish = thumbs[g.id];
          const img = dish?.cutout ?? (dish?.photoUrl ? { src: dish.photoUrl, w: 200, h: 200 } : null);
          return (
            <button
              key={g.id}
              type="button"
              role="radio"
              aria-checked={g.selected}
              tabIndex={rovingTabIndex(i, checkedGoal)}
              className={cx(s.pill, `nc-w-${g.wedge}`)}
              onClick={() => onSelectGoal(g.id)}
              onKeyDown={(e) => radioKeyDown(e, (n) => onSelectGoal(b.goals[n].id))}
            >
              <span className={s.thumb} aria-hidden="true">
                {img ? <Image src={img.src} width={img.w} height={img.h} alt="" sizes="56px" /> : null}
              </span>
              <span className={s.txt}>
                <b>{g.label}</b>
                <span>{g.tagline}</span>
              </span>
              {g.selected ? (
                <span className={s.check} aria-hidden="true">
                  <CheckIcon />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className={s.more}>
        <button
          type="button"
          className={s.moreToggle}
          aria-expanded={open}
          aria-controls={moreId}
          onClick={() => setOpen(!open)}
        >
          <span>
            More programmes
            {moreSelected && programme ? <span className={s.morePicked}> · {programme.title}</span> : null}
          </span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <div id={moreId} hidden={!open} className={s.morePanel}>
          <p className={s.moreHint}>
            Specialist programmes our kitchen also cooks. Prices follow the same meals-a-day packages.
          </p>
          {b.programmesLoading && !more.length ? (
            <p className={s.moreHint}>Loading programmes…</p>
          ) : (
            <div className={s.chips} role="radiogroup" aria-label="More programmes">
              {more.map((p, i) => {
                const checked = moreSelected && p.id === rowId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    tabIndex={rovingTabIndex(i, checkedMore)}
                    className={s.chip}
                    onClick={() => onSelectProgramme(p.id)}
                    onKeyDown={(e) => radioKeyDown(e, (n) => onSelectProgramme(more[n].id))}
                  >
                    {checked ? <CheckIcon aria-hidden="true" /> : null}
                    {p.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {b.activeGoalId === "vegetarian" ? (
        <p className={cx(s.note, s.noteVeg)}>
          <LeafIcon />
          <span>
            Every plan has a vegetarian rotation. Vegetarian is planned and priced as{" "}
            <b>{programme?.title ?? "our Balanced plan"}</b>, cooked from meat- and fish-free dishes.
          </span>
        </p>
      ) : null}

      <p className={s.note}>
        <ShieldIcon />
        <span>
          {SHOW_SAMPLES ? (
            <>
              <Tbc>
                {label} {SAMPLE_PLAN_PACKAGES.nutritionistSignOff}
              </Tbc>
              .{" "}
            </>
          ) : null}
          {/* Full-day programme target; step 2's kcal figures are what each package's meals give. */}
          {kcal ? (
            <>
              Full-day target about {kcal.toLocaleString("en-US")} kcal, including anything you eat beyond your
              NutriChef meals.{" "}
            </>
          ) : null}
          You can change goal any time before you pay.
          {programme?.isTemplate ? (
            <>
              {" "}
              <button type="button" className={s.preview} onClick={() => b.openPreview(programme.id)}>
                Preview the {programme.title} menu
              </button>
            </>
          ) : null}
        </span>
      </p>
    </section>
  );
}
