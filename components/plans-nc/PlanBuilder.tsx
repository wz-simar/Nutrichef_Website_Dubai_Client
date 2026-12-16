"use client";
/**
 * /plans builder (mockup 07): page shell + the hero/stepper/steps 1–4 group. All state lives in
 * usePlanBuilder; the summary + delivery group (components/plans-nc/summary, DeliveryStep) and the
 * day group (DayPreview) render from the same hook object.
 *
 *   hero → sticky stepper → [ steps 1–4 → step 5 DeliveryStep | sticky PlanAside ]
 *        → day preview (what you would eat, right after the builder, as in mockup 07)
 *        → Taste Trial panel → phone summary bar + sheet → template preview modal
 */
import { useCallback, useState } from "react";
import { cx } from "@/components/nc/cx";
import { Tbc, TbcNote } from "@/components/nc/Tbc";
import { SAMPLE_PLAN_PACKAGES, SHOW_SAMPLES } from "@/lib/redesign/samples";
import { usePlanBuilder } from "@/lib/plans-nc/usePlanBuilder";
import type { PlanDurationDayKey } from "@/lib/mealPlanDurationTiers";
import type { PackageAddOn, PackageCode } from "@/lib/nutrichefPackages";
import type { CatalogueTemplate, GoalId, PlanBuilderDishData } from "@/lib/plans-nc/types";
import { DayPreview } from "./DayPreview";
import { DeliveryStep } from "./DeliveryStep";
import { AddOnsStep } from "./AddOnsStep";
import { GoalStep } from "./GoalStep";
import { LengthStep } from "./LengthStep";
import { PackageStep } from "./PackageStep";
import { PlanPreviewModal } from "./PlanPreviewModal";
import { PlansHero } from "./PlansHero";
import { Stepper, useActiveStep, type StepperItem } from "./Stepper";
import type { StepKey, StepState } from "./StepperHead";
import {
  MobileSummaryBar,
  PlanAside,
  SubscriptionBanner,
  SwapCardMobile,
  TrialCardMobile,
  TrialPanel,
  trialTeaserPrice,
} from "./summary";
import s from "./PlanBuilder.module.css";

export interface PlanBuilderProps {
  catalogue: CatalogueTemplate[];
  dishData: PlanBuilderDishData;
}

type Touched = Record<StepKey, boolean>;
const UNTOUCHED: Touched = { goal: false, plan: false, length: false, addons: false, summary: false };

export function PlanBuilder({ catalogue, dishData }: PlanBuilderProps) {
  const b = usePlanBuilder({ catalogue });
  const active = useActiveStep();
  const [touched, setTouched] = useState<Touched>(UNTOUCHED);
  const touch = useCallback((k: StepKey) => setTouched((t) => (t[k] ? t : { ...t, [k]: true })), []);

  /* ---- selection handlers (mark the step as done for the stepper) ---- */
  const onSelectGoal = (id: GoalId) => {
    b.selectGoal(id);
    touch("goal");
  };
  const onSelectProgramme = (id: string) => {
    b.selectProgramme(id);
    touch("goal");
  };
  const onSelectPackage = (code: PackageCode) => {
    b.setPackageCode(code);
    touch("plan");
  };
  const onSelectLength = (key: PlanDurationDayKey) => {
    b.setDurationKey(key);
    touch("length");
  };
  const onToggleAddOn = (id: PackageAddOn) => {
    b.toggleAddOn(id);
    touch("addons");
  };

  /* ---- stepper model ---- */
  const restored = b.selectionSource === "saved";
  const fromLink = b.selectionSource === "query" || b.selectionSource === "profile";
  const done: Touched = {
    goal: touched.goal || restored || fromLink,
    plan: touched.plan || restored,
    length: touched.length || restored,
    addons: touched.addons || restored,
    summary: false,
  };
  const activeGoal = b.goals.find((g) => g.selected) ?? null;
  const goalLabel = activeGoal?.label ?? b.selectedProgramme?.title ?? "Fat Loss";
  const pkg = b.packages.find((p) => p.selected) ?? null;
  const days = b.currentLength?.days ?? b.durationDays;
  const addOnNames = b.addOnOptions.filter((a) => a.selected).map((a) => a.label);

  const items: StepperItem[] = [
      { key: "goal", label: "Goal", sub: goalLabel, status: done.goal ? "done" : "preset" },
      {
        key: "plan",
        label: "Plan",
        // A package is always pre-selected (like the length): show it as pre-set until it is picked.
        sub: pkg ? (done.plan ? `${pkg.title} · ${pkg.mainMeals} meals` : `${pkg.title} · pre-set`) : "Meals per day",
        status: done.plan ? "done" : pkg ? "preset" : "upcoming",
      },
      {
        key: "length",
        label: "Length",
        sub: days ? (done.length ? `${days} days` : `${days} days · pre-set`) : "Delivery days",
        status: done.length ? "done" : days ? "preset" : "upcoming",
      },
      {
        key: "addons",
        label: "Add-ons",
        sub: addOnNames.length ? addOnNames.join(" · ") : done.addons ? "None" : "Optional",
        status: done.addons || addOnNames.length ? "done" : "upcoming",
      },
      { key: "summary", label: "Summary", sub: "Delivery & pay", status: "upcoming" },
  ];

  const stateOf = (k: StepKey): StepState => (active === k ? "active" : done[k] ? "done" : "idle");
  const nickname = SHOW_SAMPLES ? SAMPLE_PLAN_PACKAGES.nicknames[b.packageCode] : null;

  return (
    <div data-nc-page="" className={cx("nc nc-page", s.root)}>
      {/* The page's one price live region (the summary card, phone bar and sheet only show it). */}
      <span className="nc-sr-only" aria-live="polite" aria-atomic="true">
        {b.priceAnnouncement}
      </span>
      {b.showSubscriptionBanner ? (
        <div className={cx("nc-container", s.bannerWrap)}>
          <SubscriptionBanner b={b} />
        </div>
      ) : null}

      <PlansHero b={b} dishData={dishData} />

      <div className={s.flow}>
        <Stepper items={items} active={active} goalLabel={goalLabel} />

        <section className={s.builder} aria-label="Plan builder">
          <div className={cx("nc-container", s.grid)}>
            <div className={s.blocks}>
              <GoalStep
                b={b}
                dishData={dishData}
                state={stateOf("goal")}
                onSelectGoal={onSelectGoal}
                onSelectProgramme={onSelectProgramme}
              />
              <PackageStep b={b} dishData={dishData} state={stateOf("plan")} onSelect={onSelectPackage} />
              <LengthStep b={b} state={stateOf("length")} onSelect={onSelectLength}>
                <TrialCardMobile data={dishData} goal={b.activeGoalId} days={b.durationDays} price={trialTeaserPrice(b)} />
              </LengthStep>
              <AddOnsStep b={b} dishData={dishData} state={stateOf("addons")} onToggle={onToggleAddOn}>
                <SwapCardMobile data={dishData} goal={b.activeGoalId} goalLabel={goalLabel} />
              </AddOnsStep>
              <DeliveryStep b={b} state={active === "summary" ? "active" : "idle"} className={s.step} />
            </div>
            <PlanAside b={b} dishData={dishData} />
          </div>
        </section>
      </div>

      <DayPreview
        dishData={dishData}
        goalId={b.activeGoalId}
        packageCode={b.packageCode}
        programmeTitle={b.selectedProgramme?.title}
        packageName={nickname ? <Tbc>{nickname}</Tbc> : undefined}
      />

      <div className={cx("nc-container", s.trialWrap)}>
        <TrialPanel b={b} dishData={dishData} />
        {/* Closes the page (the Trial panel above also carries sample values), just above the footer. */}
        <TbcNote className={s.pageNote}>
          Sample values, to be confirmed by NutriChef before launch: package nicknames, the “Most popular” ribbon,
          the nutritionist sign-off line, the order cut-off time and the “Watch a day” footage. Prices are computed from the NutriChef price list;
          dishes and nutrition come from the live menu.
        </TbcNote>
      </div>

      <MobileSummaryBar b={b} dishData={dishData} />

      <PlanPreviewModal
        open={b.previewPlanId != null}
        planId={b.previewPlanId}
        planTitle={b.previewProgramme?.title}
        planEmoji={b.previewProgramme?.emoji}
        onClose={b.closePreview}
        onSelectPlan={() => {
          b.choosePreviewed();
          touch("goal");
        }}
      />
    </div>
  );
}
