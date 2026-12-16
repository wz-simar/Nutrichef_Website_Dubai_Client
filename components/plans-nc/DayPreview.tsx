/**
 * /plans · "What a <goal> day actually looks like" (mockup 07, last section).
 *
 * Real dishes only: the day for each goal × package is picked on the server from getDishes()
 * (lib/plans-nc/day.ts) and passed down as PlanBuilderDishData. This component has no hooks
 * and no "use client", so it renders in the server HTML wherever it is placed; inside the client
 * builder it simply re-renders when the goal or package changes.
 *
 *   <DayPreview dishData={dishData} goalId={b.activeGoalId} packageCode={b.packageCode}
 *               programmeTitle={b.selectedProgramme?.title} />
 *
 * Render it whatever the auth / selectionReady state is, so the default day (Fat Loss · B)
 * is in the server HTML.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/components/nc/cx";
import { Eyebrow } from "@/components/nc/Eyebrow";
import { ArrowIcon } from "@/components/nc/icons";
import { KcalPill } from "@/components/nc/KcalPill";
import { Macros } from "@/components/nc/Macros";
import { Plate } from "@/components/nc/Plate";
import type { PackageCode } from "@/lib/nutrichefPackages";
import type { DaySlot, GoalId, PlanBuilderDishData } from "@/lib/plans-nc/types";
import { DayPreviewReel } from "./DayPreviewReel";
import s from "./DayPreview.module.css";
import {
  arriveLine,
  goalLabel,
  menuHrefForGoal,
  packageNameParts,
  plateFill,
  reelStrip,
  resolveDay,
  slotKey,
  splitText,
} from "./plans-dishes";
import { NS } from "@/lib/redesign/routes";
import { SHOW_SAMPLES } from "@/lib/redesign/samples";

export interface DayPreviewProps {
  dishData: PlanBuilderDishData;
  /** Selected goal tile; null when a "More programmes" pick has no tile (shows the Balanced day). */
  goalId: GoalId | null;
  packageCode: PackageCode;
  /** Title of the picked programme, used in the heading when goalId is null. */
  programmeTitle?: string | null;
  /**
   * Package name in the eyebrow. Default: the real sheet name ("Plan B").
   * Pass the sample nickname wrapped in <Tbc> (samples.ts) if the page shows nicknames.
   */
  packageName?: ReactNode;
  /** Optional footnote under the band (e.g. <TbcNote/> when the page shows samples). */
  footnote?: ReactNode;
  /** Section id (default "plan-day"). */
  id?: string;
  className?: string;
}

function SlotIcon({ slot }: { slot: DaySlot["slot"] }) {
  const common = { viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true } as const;
  switch (slot) {
    case "breakfast":
      return (
        <svg {...common}>
          <path d="M5 16a7 7 0 0 1 14 0z" />
          <rect x="3" y="17.5" width="18" height="2" rx="1" />
        </svg>
      );
    case "lunch":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="5" />
        </svg>
      );
    case "dinner":
      return (
        <svg {...common}>
          <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
        </svg>
      );
    case "detox":
      return (
        <svg {...common}>
          <path d="M12 3c3 4 6 7.2 6 10.5A6 6 0 0 1 6 13.5C6 10.2 9 7 12 3z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
        </svg>
      );
  }
}

function DishCard({ slot }: { slot: DaySlot }) {
  const d = slot.dish;
  const fill = plateFill(slot);
  return (
    <article className={s.dish}>
      <div className={s.media}>
        <span className={s.slot}>
          <SlotIcon slot={slot.slot} />
          {slot.label}
        </span>
        <Plate dish={d} alt="" fill={fill} sizes="(max-width: 767px) 62vw, (max-width: 1179px) 40vw, 280px" />
      </div>
      <div className={s.body}>
        <h3 className={s.title}>
          <Link href={NS.dish(d.slug)} className={s.stretch}>
            {d.title}
          </Link>
        </h3>
        <div className={s.meta}>
          <KcalPill kcal={d.kcal} />
          {d.macrosKnown ? <Macros protein={d.protein} carbs={d.carbs} fat={d.fat} /> : null}
        </div>
      </div>
    </article>
  );
}

export function DayPreview({
  dishData,
  goalId,
  packageCode,
  programmeTitle,
  packageName,
  footnote,
  id = "plan-day",
  className,
}: DayPreviewProps) {
  const resolved = resolveDay(dishData, goalId, packageCode);
  if (!resolved) return null;

  const { day, goal, code } = resolved;
  const headingId = `${id}-title`;
  const shownGoal = goalLabel(goal);
  const pkg = packageNameParts(goal, code);
  const pkgName = packageName ?? pkg.title;
  const noTile = goalId === null;
  const name = noTile && programmeTitle ? programmeTitle : shownGoal;
  const slots = day.slots;
  const strip = reelStrip(dishData, resolved);
  /* Same separators as the package cards ("1,000–1,100 kcal / day"). */
  const kcalText = Math.round(day.kcal).toLocaleString("en-US");

  return (
    <section id={id} className={cx(s.day, className)} aria-labelledby={headingId}>
      <div className="nc-container">
        <div className={s.band}>
          <div className={s.head}>
            <div>
              <Eyebrow className={s.eyebrow}>A day on {pkgName} · example</Eyebrow>
              <h2 className={cx("nc-h2", s.h2)} id={headingId}>
                What a {name} day <em>{noTile ? "could look like." : "actually looks like."}</em>
              </h2>
              {noTile ? (
                <p className={s.fallback}>Shown with dishes from the {shownGoal} rotation.</p>
              ) : null}
            </div>
            <div className={s.totals}>
              <span className="nc-kcal nc-kcal--lg nc-kcal--dark">
                <b>{kcalText}</b> {day.range && day.inRange === false ? "kcal on this example day" : "kcal this day"}
              </span>
              {day.range ? (
                <span className={s.range}>
                  {day.inRange === false ? (
                    <>
                      {pkgName} delivers {day.range.label} kcal a day
                    </>
                  ) : (
                    <>
                      {day.range.label.includes("–") ? (
                        <>
                          Within the {pkgName} range: {day.range.label} kcal a day
                        </>
                      ) : (
                        <>
                          Close to the {pkgName} target: {day.range.label} kcal a day
                        </>
                      )}
                    </>
                  )}
                </span>
              ) : null}
              <Macros protein={day.protein} carbs={day.carbs} fat={day.fat} labels="long" />
              <span className={s.split}>Energy split {splitText(day.split)} across these dishes</span>
            </div>
          </div>

          <div key={`${goal}-${code}`} className={s.grid} data-count={Math.min(slots.length, 6)}>
            {slots.map((slot, i) => (
              <DishCard key={slotKey(slot, i)} slot={slot} />
            ))}
          </div>

          {/* Placeholder footage (V14 still to be shot): only while sample content is on. */}
          {strip.length && SHOW_SAMPLES ? <DayPreviewReel strip={strip} /> : null}

          <div className={s.foot}>
            <span>
              {arriveLine(slots.length)}, chilled, before 10 AM. One example day: dishes change through the
              week, from <b>{dishData.dishCount}</b> on the menu.
            </span>
            <Link className="nc-link" href={menuHrefForGoal(goal)}>
              See {shownGoal} dishes on the menu
              <ArrowIcon width={18} height={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
        {footnote ? <div className={s.footnote}>{footnote}</div> : null}
      </div>
    </section>
  );
}
