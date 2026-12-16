"use client";
import type { ReactNode } from "react";
import { cx } from "@/components/nc/cx";
import { CheckIcon } from "@/components/nc/icons";
import { Tbc } from "@/components/nc/Tbc";
import { SAMPLE_DELIVERY, SHOW_SAMPLES } from "@/lib/redesign/samples";
import type { PlanDurationDayKey } from "@/lib/mealPlanDurationTiers";
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import { StepHead, STEP_IDS, type StepState } from "./StepperHead";
import { radioKeyDown, rovingTabIndex } from "./Stepper.radio";
import shell from "./PlanBuilder.module.css";
import s from "./LengthStep.module.css";

/** "4 weeks, 5 days a week" for the lengths on sale (20 / 24 / 28 delivery days). */
function lengthSub(days: number, fallback: string): string {
  const perWeek = days / 4;
  if (Number.isInteger(perWeek) && perWeek >= 5 && perWeek <= 7) {
    return perWeek === 7 ? "4 weeks, every day" : `4 weeks, ${perWeek} days a week`;
  }
  return fallback;
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

function PauseLines() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 5v14M16 5v14" />
    </svg>
  );
}

/**
 * Step 3 · length (mockup .lengths): the lengths actually sold, each with its computed day rate.
 * "Best value" marks the lowest day rate (arithmetic, not a claim). `children` (the phone Taste
 * Trial teaser from the summary group) renders under the notes.
 */
export function LengthStep({
  b,
  state,
  onSelect,
  children,
}: {
  b: PlanBuilderState;
  state: StepState;
  onSelect: (key: PlanDurationDayKey) => void;
  /** Rendered at the end of the step (the phone Taste Trial teaser). */
  children?: ReactNode;
}) {
  const titleId = "plan-length-title";
  const checked = b.lengths.findIndex((l) => l.selected);

  return (
    <section className={shell.step} id={STEP_IDS.length} aria-labelledby={titleId}>
      <StepHead
        n={3}
        state={state}
        titleId={titleId}
        title="How long?"
        sub="Delivery days, not calendar days. You choose your start date and off days in step 5."
      />

      {b.lengths.length ? (
        <div className={s.lengths} role="radiogroup" aria-labelledby={titleId}>
          {b.lengths.map((l, i) => (
            <button
              key={l.key}
              type="button"
              role="radio"
              aria-checked={l.selected}
              tabIndex={rovingTabIndex(i, checked)}
              aria-label={[
                `${l.days} days`,
                lengthSub(l.days, l.title),
                `AED ${l.perDayAed.toLocaleString("en-US")} per day`,
                `${l.priceDisplay} in all${b.price?.isEstimate ? " (estimate)" : ""}`,
                l.lowestPerDay ? "best value" : "",
              ]
                .filter(Boolean)
                .join(", ")}
              className={s.len}
              onClick={() => onSelect(l.key)}
              onKeyDown={(e) => radioKeyDown(e, (n) => onSelect(b.lengths[n].key))}
            >
              {l.lowestPerDay ? <span className={cx("nc-badge nc-badge--gold", s.badge)}>Best value</span> : null}
              <span className={s.n}>
                {l.days}
                <small>days</small>
              </span>
              <span className={s.sub}>{lengthSub(l.days, l.title)}</span>
              <span className={s.price}>
                AED {l.perDayAed.toLocaleString("en-US")} / day
              </span>
              <span className={s.total}>
                {l.priceDisplay} in all
              </span>
              <span className={cx(shell.radio, s.radio)} aria-hidden="true">
                <CheckIcon />
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className={s.empty} role="status">
          This package has no lengths on sale with the add-ons you picked. Remove an add-on or pick another package.
        </p>
      )}

      <p className={shell.note}>
        <span>
          <CalendarIcon />
          <span>
            Earliest start: tomorrow
            {SHOW_SAMPLES ? (
              <>
                , if you order by <Tbc>{SAMPLE_DELIVERY.orderCutoff}</Tbc>
              </>
            ) : null}
          </span>
        </span>
        <span>
          <PauseLines />
          Pause or swap a day on WhatsApp
        </span>
      </p>

      {children}
    </section>
  );
}
