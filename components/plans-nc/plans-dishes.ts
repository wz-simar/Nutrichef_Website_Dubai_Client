/**
 * Pure helpers for the /plans day preview ("What a <goal> day actually looks like").
 * The dishes themselves are picked on the server (lib/plans-nc/day.ts → PlanBuilderDishData);
 * these helpers only choose which precomputed day to show and how to label it.
 * No React, no fetching: safe in server and client code.
 */
import { getPackagesForFamily, type PackageCode } from "@/lib/nutrichefPackages";
import { familyForGoal, goalDef } from "@/lib/plans-nc/goals";
import type { DayPreview, DaySlot, GoalId, PlanBuilderDishData } from "@/lib/plans-nc/types";
import type { Dish } from "@/lib/redesign/types";
import { NS } from "@/lib/redesign/routes";

/** Shown when a "More programmes" pick has no goal tile (Gut Health, PCOS …). */
export const FALLBACK_DAY_GOAL: GoalId = "balanced";

const PACKAGE_ORDER: readonly PackageCode[] = ["B", "A", "C"];

export interface ResolvedDay {
  /** Goal whose dishes are shown. */
  goal: GoalId;
  /** Package whose slots are shown. */
  code: PackageCode;
  day: DayPreview;
  /** false when we had to fall back (no goal tile, or that package had no dishes). */
  exact: boolean;
}

/**
 * The precomputed day for goal + package, falling back to another package of the same goal,
 * then to the Balanced day. null only when the menu API returned nothing at all.
 */
export function resolveDay(
  data: PlanBuilderDishData,
  goalId: GoalId | null,
  code: PackageCode,
): ResolvedDay | null {
  const goal = goalId ?? FALLBACK_DAY_GOAL;
  const goals: GoalId[] = goal === FALLBACK_DAY_GOAL ? [goal] : [goal, FALLBACK_DAY_GOAL];
  for (const g of goals) {
    const perPackage = data.dayPreviews[g];
    if (!perPackage) continue;
    for (const c of [code, ...PACKAGE_ORDER.filter((x) => x !== code)]) {
      const day = perPackage[c];
      if (day && day.slots.length) return { goal: g, code: c, day, exact: g === goalId && c === code };
    }
  }
  return null;
}

/** Goal tile label ("Fat Loss", "GLP-1 Support" …). */
export function goalLabel(goal: GoalId): string {
  return goalDef(goal).label;
}

/** Real package name from the sheet: { title: "Plan B", when: "Lunch + dinner", what: "2 meals + 1 snack + 1 detox" }. */
export function packageNameParts(goal: GoalId, code: PackageCode): { title: string; when: string; what: string } {
  const pkg = getPackagesForFamily(familyForGoal(goal)).find((p) => p.code === code);
  if (!pkg) return { title: `Plan ${code}`, when: "", what: "" };
  const [what = "", when = ""] = pkg.summary.split(" · ");
  return { title: pkg.title, when, what };
}

/**
 * /menu link for the goal. /menu has its own goal chips (fat-loss, muscle-gain, balanced,
 * diabetic-glp1, high-protein) and a vegetarian toggle; Diabetic and GLP-1 share one chip there.
 */
export function menuHrefForGoal(goal: GoalId): string {
  switch (goal) {
    case "fat-loss":
    case "muscle-gain":
    case "balanced":
      return `${NS.menu}?goal=${goal}#browse`;
    case "diabetic":
    case "glp1":
      return `${NS.menu}?goal=diabetic-glp1#browse`;
    case "vegetarian":
      return `${NS.menu}?veg=1#browse`;
    default:
      return `${NS.menu}#browse`;
  }
}

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight"];

/** "four" for 4 (falls back to digits). */
export function countWord(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

/** "All four arrive together" / "Both arrive together" / "It arrives". */
export function arriveLine(n: number): string {
  if (n <= 1) return "It arrives";
  if (n === 2) return "Both arrive together";
  const w = countWord(n);
  return `All ${w} arrive together`;
}

/** "55% P · 17% C · 28% F" */
export function splitText(split: DayPreview["split"]): string {
  return `${split.p}% P · ${split.c}% C · ${split.f}% F`;
}

/** Stable React key for a slot (a day can have two snacks). */
export function slotKey(s: DaySlot, i: number): string {
  return `${s.slot}-${s.dish.id}-${i}`;
}

/** Drinks (detox, juices) are tall: give them a narrower fill so the glass is not cropped. */
export function plateFill(s: DaySlot): string | undefined {
  return s.slot === "detox" || s.dish.category === "drinks" ? "56%" : undefined;
}

/**
 * Up to `count` cut-out dishes for the "Watch a day" film strip: goal-suited dishes not already
 * on the cards first (so the strip shows more of the menu), then the day's own plates.
 * Only dishes with a transparent cut-out (a photo on a stone disc would break the strip).
 */
export function reelStrip(data: PlanBuilderDishData, resolved: ResolvedDay, count = 4): Dish[] {
  const onCards = new Set(resolved.day.slots.map((s) => s.dish.id));
  const out: Dish[] = [];
  const seen = new Set<string>();
  const push = (d: Dish) => {
    if (out.length >= count || seen.has(d.id) || !d.cutout) return;
    seen.add(d.id);
    out.push(d);
  };
  for (const d of data.swapPicks[resolved.goal] ?? []) if (!onCards.has(d.id)) push(d);
  for (const s of resolved.day.slots) push(s.dish);
  return out;
}
