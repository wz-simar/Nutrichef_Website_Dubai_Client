import type { ReactNode } from "react";
import { cx } from "@/components/nc/cx";
import { CheckIcon } from "@/components/nc/icons";
import s from "./PlanBuilder.module.css";

/** Section ids of the 5 builder steps (stepper targets). Step 5 is the summary group's DeliveryStep. */
export const STEP_IDS = {
  goal: "plan-step-goal",
  plan: "plan-step-meals",
  length: "plan-step-length",
  addons: "plan-step-addons",
  summary: "delivery-details",
} as const;

export type StepKey = keyof typeof STEP_IDS;
export const STEP_ORDER: StepKey[] = ["goal", "plan", "length", "addons", "summary"];

export type StepState = "done" | "active" | "idle";

/**
 * Numbered block header used by steps 1–4 (mockup `.blk__head`): number disc (✓ when done,
 * dark + saffron when it is the step in view), serif title, one-line sub and an optional aside.
 */
export function StepHead({
  n,
  state,
  titleId,
  title,
  sub,
  aside,
}: {
  n: number;
  state: StepState;
  titleId: string;
  title: ReactNode;
  sub?: ReactNode;
  /** Right-hand slot: "Step 2 of 5" text or a link/button. */
  aside?: ReactNode;
}) {
  return (
    <header className={s.blkHead}>
      <span className={cx(s.blkNum, state === "done" && s.blkNumDone, state === "active" && s.blkNumActive)}>
        {state === "done" ? (
          <>
            <CheckIcon aria-hidden="true" />
            <span className="nc-sr-only">Step {n}, done</span>
          </>
        ) : (
          <>
            <span aria-hidden="true">{n}</span>
            <span className="nc-sr-only">Step {n}</span>
          </>
        )}
      </span>
      <div>
        <h2 className={s.blkTitle} id={titleId}>
          {title}
        </h2>
        {sub ? <p className={s.blkSub}>{sub}</p> : null}
      </div>
      {aside ?? <span className={s.blkAside}>Step {n} of 5</span>}
    </header>
  );
}
