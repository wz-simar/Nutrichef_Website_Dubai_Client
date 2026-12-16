import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";
import { PLAN_DURATION_DAY_KEYS } from "@/lib/mealPlanDurationTiers";
import { getPackagesForFamily, type PackageFamily } from "@/lib/nutrichefPackages";
import { packageFromPerDayAed } from "@/lib/plans-nc/estimate";
import { mainMealCount } from "@/lib/redesign/pricing";
import { TRIAL_PLAN } from "@/lib/trialPlan";
import { ns } from "@/lib/redesign/routes";

/** "a, b or c" */
function orList(items: readonly (string | number)[]): string {
  if (items.length <= 1) return String(items[0] ?? "");
  return `${items.slice(0, -1).join(", ")} or ${items[items.length - 1]}`;
}

const FAMILIES: readonly PackageFamily[] = ["weight_loss", "muscle_gain"];

/** "20, 24 or 28": the lengths actually sold. */
const lengths = orList(PLAN_DURATION_DAY_KEYS);

/** "2 or 3" main meals a day, from the package sheet (every family). */
const meals = orList(
  [...new Set(FAMILIES.flatMap((f) => getPackagesForFamily(f).map(mainMealCount)))].sort((a, b) => a - b),
);

/**
 * Lowest day rate on the sheet, rounded the same way as the builder's package and length cards
 * (packageFromPerDayAed → Math.round), so the snippet never quotes a rate the page does not show.
 */
const fromPerDay = Math.min(
  ...FAMILIES.flatMap((f) => getPackagesForFamily(f).map((p) => packageFromPerDayAed(f, p.code))),
);
const trialAed = TRIAL_PLAN.amountMinor / 100;

/*
 * Every number below is derived from the price sheet / duration keys, so the snippet cannot drift
 * from what the builder sells. Kept near 160 characters so search results show it whole.
 * BreadcrumbList JSON-LD is emitted by app/plans/page.tsx (one copy per page).
 */
export const metadata: Metadata = buildPageMetadata({
  title: "Build Your Meal Plan · See the Price as You Go | NutriChef UAE",
  description: `Build your NutriChef meal plan with no sign-up: pick a goal, ${meals} meals a day and ${lengths} delivery days. From AED ${fromPerDay}/day, or try a day for AED ${trialAed}.`,
  path: ns("/plans"),
  keywords: [
    "meal plan builder Dubai",
    "meal plan pricing Dubai",
    "meal subscription pricing UAE",
    "fat loss meal plan Dubai",
    "muscle gain meal plan Dubai",
    "diabetic meal plan Dubai",
    "GLP-1 meal plan Dubai",
    "taste trial meal delivery Dubai",
  ],
});

export default function PlansLayout({ children }: { children: React.ReactNode }) {
  return children;
}
