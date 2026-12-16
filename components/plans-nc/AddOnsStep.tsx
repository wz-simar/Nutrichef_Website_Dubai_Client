"use client";
import Image from "next/image";
import type { ReactNode } from "react";
import { cx } from "@/components/nc/cx";
import { CheckIcon, PlusIcon } from "@/components/nc/icons";
import { DEFAULT_GOAL } from "@/lib/plans-nc/goals";
import { formatAed } from "@/lib/plans-nc/estimate";
import type { PackageAddOn } from "@/lib/nutrichefPackages";
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import type { PlanBuilderDishData } from "@/lib/plans-nc/types";
import type { Dish, Wedge } from "@/lib/redesign/types";
import { StepHead, STEP_IDS, type StepState } from "./StepperHead";
import shell from "./PlanBuilder.module.css";
import s from "./AddOnsStep.module.css";

const ADDON_WEDGE: Record<PackageAddOn, Wedge> = { pm_meal: "beet", soup: "saffron" };

function img(d: Dish | null | undefined) {
  return d?.cutout ?? (d?.photoUrl ? { src: d.photoUrl, w: 200, h: 200 } : null);
}

function BowlIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z" />
      <path d="M8 7.5c0-1 1-1.5 1-2.5M12 7.5c0-1 1-1.5 1-2.5M16 7.5c0-1 1-1.5 1-2.5" />
      <path d="M9 20h6" />
    </svg>
  );
}

/**
 * Step 4 · add-ons (mockup .addons): only the add-ons the pricing model sells for this package
 * (evening snack = pm_meal on packages A/B, soup on the weight-loss family). Each is a real
 * checkbox; prices are for the whole plan at the chosen length. `children` (the phone
 * "Swap any dish" strip from the summary group) renders at the end.
 */
export function AddOnsStep({
  b,
  dishData,
  state,
  onToggle,
  children,
}: {
  b: PlanBuilderState;
  dishData: PlanBuilderDishData;
  state: StepState;
  onToggle: (id: PackageAddOn) => void;
  /** Rendered at the end of the step (the phone "Swap any dish" strip). */
  children?: ReactNode;
}) {
  const titleId = "plan-addons-title";
  const goal = b.activeGoalId ?? DEFAULT_GOAL;
  const opts = b.addOnOptions;
  const hasPm = opts.some((o) => o.id === "pm_meal");
  const hasSoup = opts.some((o) => o.id === "soup");

  // A real snack from the menu as the example ("e.g. …"): the goal's day preview snack.
  const days = dishData.dayPreviews[goal] ?? {};
  const snack =
    [days.C, days.B, days.A].flatMap((d) => d?.slots ?? []).find((x) => x.slot === "snack" && x.dish.cutout)?.dish ??
    [days.C, days.B, days.A].flatMap((d) => d?.slots ?? []).find((x) => x.slot === "snack")?.dish ??
    null;
  const lengthDays = b.currentLength?.days ?? b.durationDays;

  const title = hasPm && hasSoup ? (
    <>
      Add a snack <em>or soup</em>
    </>
  ) : hasPm ? (
    <>
      Add an evening <em>snack</em>
    </>
  ) : hasSoup ? (
    <>
      Add a <em>soup</em>
    </>
  ) : (
    <>
      Add-ons
    </>
  );

  return (
    <section className={shell.step} id={STEP_IDS.addons} aria-labelledby={titleId}>
      <StepHead
        n={4}
        state={state}
        titleId={titleId}
        title={title}
        sub={opts.length ? "Optional. Priced for your whole plan length." : "Nothing to add for this package."}
      />

      {opts.length ? (
        <fieldset className={s.addons}>
          <legend className="nc-sr-only">Optional add-ons</legend>
          {opts.map((o) => {
            const ex = o.id === "pm_meal" ? snack : null;
            const pic = img(ex);
            const desc =
              o.id === "pm_meal"
                ? ex
                  ? `e.g. ${ex.title} · ${ex.kcal} kcal${ex.macrosKnown ? ` · ${ex.protein} g protein` : ""}`
                  : "A second snack every delivery day"
                : "Soup add-on, priced once for the whole plan";
            const price =
              o.priceAed != null
                ? `+ ${formatAed(o.priceAed)}${o.id === "pm_meal" && lengthDays ? `, ${lengthDays} days` : ""}`
                : "Not priced for this length";
            return (
              <label key={o.id} className={cx(s.addon, `nc-w-${ADDON_WEDGE[o.id]}`, o.selected && s.isOn)}>
                <input
                  type="checkbox"
                  className={s.input}
                  checked={o.selected}
                  disabled={o.priceAed == null && !o.selected}
                  onChange={() => onToggle(o.id)}
                />
                <span className={s.img} aria-hidden="true">
                  {pic ? <Image src={pic.src} width={pic.w} height={pic.h} alt="" sizes="76px" /> : <BowlIcon />}
                </span>
                <span className={s.txt}>
                  <b>{o.label}</b>
                  <span>{desc}</span>
                  <span className={s.price}>{price}</span>
                </span>
                <span className={s.toggle} aria-hidden="true">
                  {o.selected ? <CheckIcon /> : <PlusIcon />}
                </span>
              </label>
            );
          })}
        </fieldset>
      ) : (
        <p className={s.none}>
          {b.selectedPackage?.title ?? "This package"} already includes {b.packages.find((p) => p.selected)?.what ?? "its snacks"}.
          {b.selectedPackage ? " Pick Plan A or B to add an evening snack." : ""}
        </p>
      )}

      {children}
    </section>
  );
}
