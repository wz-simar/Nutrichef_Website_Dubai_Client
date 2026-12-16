/**
 * Real plan numbers for the dish page, read from the Nov 2026 package sheet
 * (lib/nutrichefPackages.ts). Plan A is the entry package of each family.
 */
import { getPackage, type PackageFamily } from "@/lib/nutrichefPackages";

/** "50–55 g" → 52.5 ; "45 g" → 45 */
function midpoint(value: string): number {
  const nums = (value.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function macrosOf(family: PackageFamily) {
  const m = getPackage(family, "A").macros;
  return { protein: midpoint(m.protein), carbs: midpoint(m.carbs), fat: midpoint(m.fat) };
}

export const PACKAGE_MACROS: Record<PackageFamily, { protein: number; carbs: number; fat: number }> = {
  weight_loss: macrosOf("weight_loss"),
  muscle_gain: macrosOf("muscle_gain"),
};

/** Muscle Gain Plan A · 20 days, per day (rounded). */
export const MUSCLE_GAIN_PER_DAY_AED = Math.round(getPackage("muscle_gain", "A").pricesAed["20"] / 20);
