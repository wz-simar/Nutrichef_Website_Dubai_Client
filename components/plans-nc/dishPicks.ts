/**
 * Which real dish each /plans visual shows, so one goal's few dishes are spread over the page
 * instead of the same plate repeating (mockup 07 uses a different dish in every place):
 *
 *   hero dial    → a goal-suited dish that is NOT in that goal's example days (swap picks first)
 *   package card → one main dish of that package's example day, each card different, never the hero's
 *   summary/bar  → another main dish of the selected package's day than its card shows, when it has one
 *
 * Every dish comes from the live menu (PlanBuilderDishData, built on the server). Pure, no React.
 */
import type { PackageCode } from "@/lib/nutrichefPackages";
import type { GoalId, PlanBuilderDishData } from "@/lib/plans-nc/types";
import type { Dish } from "@/lib/redesign/types";

const MAIN_ORDER = ["lunch", "dinner", "breakfast"];
const CODES: readonly PackageCode[] = ["A", "B", "C"];

/** Main dishes (lunch, dinner, breakfast) of one package's example day, in that order. */
export function packageMains(data: PlanBuilderDishData, goal: GoalId, code: PackageCode): Dish[] {
  return (data.dayPreviews[goal]?.[code]?.slots ?? [])
    .filter((x) => MAIN_ORDER.includes(x.slot))
    .sort((a, b) => MAIN_ORDER.indexOf(a.slot) - MAIN_ORDER.indexOf(b.slot))
    .map((x) => x.dish);
}

/**
 * First dish with a cut-out that passes `ok`. Photo-only dishes (raw API photo, often on a dark
 * slate plate) clash with the light cut-out style, so they are only used by `anyOf`, the last
 * fallback of each chain, when no list has a cut-out dish at all.
 */
function firstOf(list: readonly Dish[], ok: (d: Dish) => boolean): Dish | undefined {
  return list.find((d) => d.cutout && ok(d));
}

/** Last resort: first dish that passes `ok`, cut-out or not. */
function anyOf(list: readonly Dish[], ok: (d: Dish) => boolean): Dish | undefined {
  return list.find(ok);
}

/** Hero dial dish for a goal: stable across package changes, and not one of the cards' plates. */
export function heroDishForGoal(data: PlanBuilderDishData, goal: GoalId): Dish | null {
  const inDays = new Set(CODES.flatMap((c) => packageMains(data, goal, c)).map((d) => d.id));
  const swaps = data.swapPicks[goal] ?? [];
  return (
    firstOf(swaps, (d) => !inDays.has(d.id)) ??
    firstOf([...packageMains(data, goal, "B"), ...packageMains(data, goal, "A"), ...packageMains(data, goal, "C")], () => true) ??
    firstOf(swaps, () => true) ??
    anyOf([...swaps, ...packageMains(data, goal, "B")], () => true) ??
    null
  );
}

/** One dish per package card (each different, never the hero dish). */
export function packageCardDishes(
  data: PlanBuilderDishData,
  goal: GoalId,
  codes: readonly PackageCode[],
): Partial<Record<PackageCode, Dish>> {
  const used = new Set<string>();
  const hero = heroDishForGoal(data, goal);
  if (hero) used.add(hero.id);
  const out: Partial<Record<PackageCode, Dish>> = {};
  for (const code of codes) {
    const mains = packageMains(data, goal, code);
    const pick = firstOf(mains, (d) => !used.has(d.id)) ?? firstOf(mains, () => true) ?? anyOf(mains, (d) => !used.has(d.id)) ?? mains[0];
    if (pick) {
      used.add(pick.id);
      out[code] = pick;
    }
  }
  return out;
}

/** Summary card / phone bar thumb: the selected package's other main dish when it has one. */
export function summaryDishFor(data: PlanBuilderDishData, goal: GoalId, code: PackageCode): Dish | null {
  const card = packageCardDishes(data, goal, CODES)[code];
  const mains = packageMains(data, goal, code);
  const picks = data.swapPicks[goal] ?? [];
  return firstOf(mains, (d) => d.id !== card?.id) ?? card ?? firstOf(picks, () => true) ?? anyOf([...mains, ...picks], () => true) ?? null;
}

/**
 * Goal-tile thumbnails (step 1): a different dish on every tile, and for each goal preferably one
 * that is neither its hero dish nor on its package cards, so the selected tile does not repeat the
 * hero, the cards or the summary thumb. Stable: does not depend on the current selection.
 */
export function goalTileDishes(data: PlanBuilderDishData, goals: readonly GoalId[]): Partial<Record<GoalId, Dish>> {
  const used = new Set<string>();
  const out: Partial<Record<GoalId, Dish>> = {};
  for (const goal of goals) {
    const hero = heroDishForGoal(data, goal);
    const mains = CODES.flatMap((c) => packageMains(data, goal, c));
    const inDays = new Set(mains.map((d) => d.id));
    const swaps = data.swapPicks[goal] ?? [];
    const free = (d: Dish) => !used.has(d.id) && d.id !== hero?.id;
    const pick =
      firstOf(swaps, (d) => free(d) && !inDays.has(d.id)) ??
      firstOf([...swaps, ...mains], free) ??
      firstOf([...swaps, ...mains], (d) => !used.has(d.id)) ??
      anyOf([...swaps, ...mains], (d) => !used.has(d.id)) ??
      swaps[0] ??
      mains[0];
    if (pick) {
      used.add(pick.id);
      out[goal] = pick;
    }
  }
  return out;
}
