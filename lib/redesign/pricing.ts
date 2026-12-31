/**
 * Price helpers for the redesigned site, derived from the Nov 2026 package sheet
 * (lib/nutrichefPackages.ts).
 *
 * They live here, not in lib/nutrichefPackages.ts / lib/site-config.ts, so the live
 * site at / keeps its own figures untouched while the redesign is staged under
 * /new-site (see lib/redesign/routes.ts). When the redesign goes live these can
 * move back into the shared modules.
 */
import {
  getPackagesForFamily,
  PACKAGE_DURATION_KEYS,
  type PackageDefinition,
  type PackageFamily,
} from "@/lib/nutrichefPackages";
import { STARTING_PRICE_PER_MEAL_AED } from "@/lib/site-config";

const MAIN_MEAL_SLOTS: ReadonlySet<string> = new Set(["breakfast", "lunch", "dinner"]);

/** Main meals a day in a package (breakfast / lunch / dinner; snacks and drinks excluded). */
export function mainMealCount(pkg: PackageDefinition): number {
  return pkg.mealSlots.filter((s) => MAIN_MEAL_SLOTS.has(s)).length || 1;
}

function sheetRates(family?: PackageFamily): { perDay: number; perMeal: number }[] {
  const families: PackageFamily[] = family ? [family] : ["weight_loss", "muscle_gain"];
  return families.flatMap((f) =>
    getPackagesForFamily(f).flatMap((pkg) =>
      PACKAGE_DURATION_KEYS.map((d) => {
        const perDay = pkg.pricesAed[d] / Number(d);
        return { perDay, perMeal: perDay / mainMealCount(pkg) };
      }),
    ),
  );
}

/**
 * Lowest day rate anywhere on the sheet (every plan and duration), rounded down,
 * so a "from AED X / day" claim is never above a price the plan builder can show.
 */
export function floorPerDayAed(family?: PackageFamily): number {
  return Math.floor(Math.min(...sheetRates(family).map((r) => r.perDay)));
}

/** Lowest price per main meal on the sheet (day rate ÷ main meals), rounded down. */
export function floorPerMealAed(family?: PackageFamily): number {
  return Math.floor(Math.min(...sheetRates(family).map((r) => r.perMeal)));
}

/**
 * "From" prices on the redesigned site.
 * Per meal: the same published figure as the live site, so one price is quoted everywhere.
 * (The sheet's lowest per-meal rate is lower: Weight Loss Plan C · 28 days ≈ 35.)
 */
export const NC_STARTING_PRICE_PER_MEAL_AED = STARTING_PRICE_PER_MEAL_AED;
/** Day rate floor: Weight Loss Plan A · 28 days (AED 2,099 ÷ 28 ≈ 74). */
export const NC_STARTING_PRICE_PER_DAY_AED = floorPerDayAed();
