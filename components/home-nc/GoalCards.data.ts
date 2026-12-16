/**
 * Goal cards (homepage §4, mockup screen 02).
 *
 * Real: goal names (onboarding GOAL_OPTIONS), plan-builder link, dishes (live API)
 * and "from" prices (package sheet in lib/nutrichefPackages.ts).
 * Sample: tier names and macro splits live in lib/redesign/samples.ts (SAMPLE_GOAL_TIERS)
 * and are rendered only when SHOW_SAMPLES is on (see GoalCards.tsx).
 */
import type { PackageFamily } from "@/lib/nutrichefPackages";
import { floorPerDayAed } from "@/lib/redesign/pricing";
import type { GoalKey, Wedge } from "@/lib/redesign/types";
import { GOAL_WEDGE } from "@/lib/redesign/dish-utils";
import { NS } from "@/lib/redesign/routes";

export interface GoalCardDef {
  key: GoalKey;
  /** Programme name as used in onboarding. */
  label: string;
  /** `user.goal` value used by the plan builder (lib/registerApiMapping GOAL_OPTIONS). */
  api: string;
  family: PackageFamily;
  wedge: Wedge;
  desc: string;
}

export const GOAL_CARDS: GoalCardDef[] = [
  {
    key: "fat-loss",
    label: "Fat Loss",
    api: "fatloss",
    family: "weight_loss",
    wedge: GOAL_WEDGE["fat-loss"],
    desc: "A gentle calorie deficit with protein at every meal, so you stay full.",
  },
  {
    key: "muscle-gain",
    label: "Muscle Gain",
    api: "muscle_gain",
    family: "muscle_gain",
    wedge: GOAL_WEDGE["muscle-gain"],
    desc: "More protein and smarter carbs to fuel training days and recovery.",
  },
  {
    key: "balanced",
    label: "Balanced",
    api: "maintenance",
    family: "weight_loss",
    wedge: GOAL_WEDGE.balanced,
    desc: "Steady energy for busy Dubai weeks. Nothing cut out, nothing overdone.",
  },
  {
    key: "diabetic",
    label: "Diabetic-Friendly",
    api: "diabetic",
    family: "weight_loss",
    wedge: GOAL_WEDGE.diabetic,
    desc: "Lower-GI carbs and fibre-first plates for calmer, steadier days.",
  },
  {
    key: "glp1",
    label: "GLP-1 Support",
    api: "glp1",
    family: "weight_loss",
    wedge: GOAL_WEDGE.glp1,
    desc: "Smaller, protein-dense portions for lighter appetites on GLP-1.",
  },
  {
    key: "vegetarian",
    label: "Vegetarian",
    api: "vegetarian",
    family: "weight_loss",
    wedge: GOAL_WEDGE.vegetarian,
    desc: "No meat or fish. Grains, greens, pulses and good fats.",
  },
];

/**
 * Real "from" day rate per package family: the lowest day rate on that family's
 * sheet across plans and durations, rounded down (same basis as
 * NC_STARTING_PRICE_PER_DAY_AED), so it is never above what the price check shows.
 */
export function fromPerDayAed(family: PackageFamily): number {
  return floorPerDayAed(family);
}

/** Plan builder entry for a goal. /plans reads the goal from the profile today; the param is forward-compatible. */
export function goalPlanHref(goal: GoalCardDef): string {
  return `${NS.plans}?goal=${encodeURIComponent(goal.api)}`;
}
