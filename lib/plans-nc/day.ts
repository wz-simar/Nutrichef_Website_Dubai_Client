/**
 * Real-dish previews for /new-site/plans, computed on the server from getDishes():
 *   "What a <goal> day actually looks like" (one dish per package slot + detox) and
 *   the "Swap any dish" side card. Pure; no fetching here. New-site fork only: the old /plans
 *   does not use this file.
 *
 * The example day must agree with the package card the visitor just picked: its total is chosen
 * to fall inside that package's kcal range from the price sheet (lib/nutrichefPackages, e.g.
 * Plan A 600–700 kcal). Dishes are searched per goal and package over the real menu, scored for
 * (1) being inside the range, (2) suiting the goal (lower-carb picks for Diabetic and GLP-1,
 * protein-forward for Fat Loss / Muscle Gain), (3) having a cut-out photo, (4) variety across goals.
 * If no real combination fits, the day keeps its honest total and `inRange` is false, so the UI
 * shows the package range next to it instead of hiding the gap. No dish is ever invented.
 */
import { getPackagesForFamily, type PackageCode, type PackageDefinition } from "@/lib/nutrichefPackages";
import { dishesForGoal, isMeal } from "@/lib/redesign/dish-utils";
import { goalPlate } from "@/lib/redesign/menu";
import type { Dish } from "@/lib/redesign/types";
import { familyForGoal, GOAL_IDS } from "./goals";
import type { DayKcalRange, DayPreview, DaySlot, GoalId, PlanBuilderDishData } from "./types";

const SLOT_LABEL: Record<DaySlot["slot"], string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
  detox: "Detox",
};

/** Single-figure sheet values ("1200 kcal") are read as that figure ± this many kcal. */
const SINGLE_FIGURE_TOLERANCE = 50;
/** Detox slot = the low-calorie juices, not the protein shakes. */
const DETOX_MAX_KCAL = 60;
/** Starchy sides are not snacks. */
const NOT_A_SNACK = /\b(rice|mash(ed)?|potato|pilaf)\b/i;
/** Two mains of the same kind on one day (two wraps, two pizzas …) read as repetitive. */
const DISH_FORMS = ["wrap", "burger", "pizza", "salad", "risotto", "bowl", "pasta", "sandwich", "meatballs", "steak", "noodles"];
const LOW_CARB_GOALS: readonly GoalId[] = ["diabetic", "glp1"];
const PROTEIN_GOALS: readonly GoalId[] = ["fat-loss", "muscle-gain", "glp1"];
/** Pool caps keep the search small (a few hundred thousand cheap evaluations per goal at most). */
const MAX_SUITED_MAINS = 18;
const MAX_OTHER_MAINS = 10;
const MAX_SNACKS = 14;
/** Non-vegetarian mains below this are side salads, not a meal. */
const MIN_MAIN_PROTEIN_G = 25;
/** Diabetic / GLP-1 breakfasts: within this many grams of carbs of the lowest-carb breakfast. */
const LOW_CARB_BREAKFAST_SLACK_G = 5;

/** "600–700 kcal" → {min 600, max 700}; "1200 kcal" → 1150–1250 around 1200 (label keeps "1,200"). */
export function parseKcalRange(text: string): DayKcalRange | null {
  const nums = (text.match(/\d[\d,]*/g) ?? []).map((n) => Number(n.replace(/,/g, ""))).filter((n) => n > 0);
  if (!nums.length) return null;
  const fmt = (n: number) => n.toLocaleString("en-US");
  if (nums.length === 1) {
    const v = nums[0];
    return { min: v - SINGLE_FIGURE_TOLERANCE, max: v + SINGLE_FIGURE_TOLERANCE, label: fmt(v) };
  }
  const min = Math.min(nums[0], nums[1]);
  const max = Math.max(nums[0], nums[1]);
  return { min, max, label: `${fmt(min)}–${fmt(max)}` };
}

function vegOnly(goal: GoalId, list: Dish[]): Dish[] {
  return goal === "vegetarian" ? list.filter((d) => d.isVegetarian) : list;
}

function byCutoutFirst(list: Dish[]): Dish[] {
  return [...list].sort((a, b) => Number(Boolean(b.cutout)) - Number(Boolean(a.cutout)));
}

/** The menu lists some dishes twice under two names with identical macros: keep one (cut-out first). */
function dedupe(list: Dish[]): Dish[] {
  const seen = new Set<string>();
  const out: Dish[] = [];
  for (const d of byCutoutFirst(list)) {
    const sig = `${d.category}|${d.kcal}|${d.protein}|${d.carbs}|${d.fat}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push(d);
  }
  return out;
}

function formOf(d: Dish): string | null {
  const t = d.title.toLowerCase();
  return DISH_FORMS.find((f) => new RegExp(`\\b${f}\\b`).test(t)) ?? null;
}

function energySplit(p: number, c: number, f: number): { p: number; c: number; f: number } {
  const pe = p * 4;
  const ce = c * 4;
  const fe = f * 9;
  const sum = pe + ce + fe;
  if (!sum) return { p: 34, c: 33, f: 33 };
  const pp = Math.round((pe / sum) * 100);
  const cp = Math.round((ce / sum) * 100);
  return { p: pp, c: cp, f: 100 - pp - cp };
}

/** k-combinations of a list (k ≤ 2 here), in list order. */
function combos<T>(list: T[], k: number): T[][] {
  if (k <= 0) return [[]];
  if (k === 1) return list.map((x) => [x]);
  const out: T[][] = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) out.push([list[i], list[j]]);
  return out;
}

interface Pools {
  breakfasts: Dish[];
  mains: Dish[];
  suited: Set<string>;
  snacks: Dish[];
  detox: Dish[];
  plateId: string | null;
}

function pools(known: Dish[], goal: GoalId, pkg: PackageDefinition, range: DayKcalRange | null): Pools {
  /* A main has to be a meal: a 114 kcal side salad is not lunch (vegetarian keeps its lighter mains). */
  const isMain = (d: Dish) => d.category === "mains" && (goal === "vegetarian" || d.protein >= MIN_MAIN_PROTEIN_G);
  const suitedList = dedupe(dishesForGoal(known, goal)).filter(isMain);
  const suited = new Set(suitedList.map((d) => d.id));
  const allMains = dedupe(vegOnly(goal, known.filter((d) => isMeal(d) && isMain(d))));

  /* Rough per-main target, only used to pick which mains enter the search. */
  const mainsCount = pkg.mealSlots.filter((s) => s === "lunch" || s === "dinner").length || 1;
  const snackCount = pkg.mealSlots.filter((s) => s === "am_meal" || s === "pm_meal").length;
  const mid = range ? (range.min + range.max) / 2 : 800;
  const perMain = (mid - (pkg.mealSlots.includes("breakfast") ? 380 : 0) - snackCount * 110 - 30) / mainsCount;
  const near = (a: Dish, b: Dish) => Math.abs(a.kcal - perMain) - Math.abs(b.kcal - perMain);

  const suitedPick = [...suitedList].sort(near).slice(0, MAX_SUITED_MAINS);
  const otherPick = allMains.filter((d) => !suited.has(d.id)).sort(near).slice(0, MAX_OTHER_MAINS);
  const mains = [...suitedPick, ...otherPick];

  const snackMax = familyForGoal(goal) === "muscle_gain" ? 340 : 250;
  const snacks = dedupe(
    vegOnly(
      goal,
      known.filter(
        (d) => (d.category === "desserts" || d.category === "sides") && d.kcal <= snackMax && !NOT_A_SNACK.test(d.title),
      ),
    ),
  )
    .sort((a, b) => b.protein - a.protein)
    .slice(0, MAX_SNACKS);

  const detox = dedupe(vegOnly(goal, known.filter((d) => d.category === "drinks" && d.kcal <= DETOX_MAX_KCAL))).sort(
    (a, b) => a.kcal - b.kcal,
  );
  let breakfasts = dedupe(vegOnly(goal, known.filter((d) => d.category === "breakfast")));
  if (LOW_CARB_GOALS.includes(goal) && breakfasts.length) {
    /* Diabetic / GLP-1: only the lowest-carb breakfasts on the menu (never the banana-choco stack). */
    const minCarbs = Math.min(...breakfasts.map((d) => d.carbs));
    breakfasts = breakfasts.filter((d) => d.carbs <= minCarbs + LOW_CARB_BREAKFAST_SLACK_G);
  }
  const plate = goalPlate(known, goal);
  return { breakfasts, mains, suited, snacks, detox, plateId: plate && suited.has(plate.id) ? plate.id : null };
}

/** How often each dish was already used by earlier goals' days (for variety across goals). */
type Usage = Map<string, number>;

/**
 * A dish without a transparent cut-out renders as its raw API photo cropped to a circle (often a
 * dark slate plate), which breaks the light cut-out look of the other cards. Costly enough that a
 * cut-out always wins when one fits the kcal range, but below the out-of-range cost (10 000), so a
 * photo-only dish is still used rather than showing a day outside the package range.
 */
const NO_CUTOUT_PENALTY = 5_000;

function dishPenalty(d: Dish, slot: DaySlot["slot"], goal: GoalId, p: Pools, usage: Usage): number {
  let x = 0;
  if (!d.cutout) x += NO_CUTOUT_PENALTY;
  x += (usage.get(d.id) ?? 0) * 35;
  const lowCarb = LOW_CARB_GOALS.includes(goal);
  if (slot === "breakfast" && lowCarb) x += d.carbs * 4;
  if ((slot === "lunch" || slot === "dinner") && !p.suited.has(d.id)) x += 80;
  if (slot === "lunch" && d.id === p.plateId) x -= 40;
  if (slot === "snack") x += lowCarb ? d.carbs * 2 : 0;
  if (slot === "snack") x -= d.protein;
  if (slot === "snack" && d.category === "sides" && d.protein < 8) x += 25;
  if (PROTEIN_GOALS.includes(goal) && slot !== "detox") x -= d.protein * (goal === "muscle-gain" ? 1 : 0.5);
  return x;
}

interface SlotPick {
  slot: DaySlot["slot"];
  dish: Dish;
}

/**
 * Best real combination for the package's slots. Out-of-range days only win when no in-range
 * combination exists at all (every kcal outside the range costs far more than any preference).
 */
function bestDay(p: Pools, goal: GoalId, pkg: PackageDefinition, range: DayKcalRange | null, usage: Usage): SlotPick[] {
  const has = (s: string) => pkg.mealSlots.includes(s);
  const mainSlots = (["lunch", "dinner"] as const).filter(has);
  const snackCount = pkg.mealSlots.filter((s) => s === "am_meal" || s === "pm_meal").length;

  const cost = (picks: SlotPick[]) => picks.reduce((a, x) => a + dishPenalty(x.dish, x.slot, goal, p, usage), 0);
  const kcal = (picks: SlotPick[]) => picks.reduce((a, x) => a + x.dish.kcal, 0);

  /* Core: breakfast + mains. */
  const breakfastOpts: SlotPick[][] = has("breakfast") && p.breakfasts.length ? p.breakfasts.map((d) => [{ slot: "breakfast", dish: d }]) : [[]];
  const mainOpts: SlotPick[][] = [];
  if (mainSlots.length === 2) {
    for (const a of p.mains)
      for (const b of p.mains) {
        if (a.id === b.id) continue;
        const fa = formOf(a);
        const same = fa !== null && fa === formOf(b);
        if (same) continue;
        mainOpts.push([
          { slot: "lunch", dish: a },
          { slot: "dinner", dish: b },
        ]);
      }
  } else if (mainSlots.length === 1) {
    for (const a of p.mains) mainOpts.push([{ slot: mainSlots[0], dish: a }]);
  } else mainOpts.push([]);

  /* Extras: snacks + detox. */
  const detoxOpts: SlotPick[][] = p.detox.length ? p.detox.map((d) => [{ slot: "detox", dish: d }]) : [[]];
  const extraOpts: { picks: SlotPick[]; kcal: number; cost: number }[] = [];
  for (const sn of combos(p.snacks, Math.min(snackCount, p.snacks.length))) {
    for (const dx of detoxOpts) {
      const picks: SlotPick[] = [...sn.map((d) => ({ slot: "snack" as const, dish: d })), ...dx];
      extraOpts.push({ picks, kcal: kcal(picks), cost: cost(picks) });
    }
  }

  const mid = range ? (range.min + range.max) / 2 : 0;
  let best: SlotPick[] = [];
  let bestScore = Infinity;
  for (const bf of breakfastOpts) {
    const bfK = kcal(bf);
    const bfC = cost(bf);
    for (const mn of mainOpts) {
      const coreK = bfK + kcal(mn);
      const coreC = bfC + cost(mn);
      for (const ex of extraOpts) {
        const total = coreK + ex.kcal;
        let score = coreC + ex.cost;
        if (range) {
          const off = total < range.min ? range.min - total : total > range.max ? total - range.max : 0;
          score += off ? 10_000 + off * 50 : 0;
          score += Math.abs(total - mid) * 0.3;
        }
        if (score < bestScore) {
          bestScore = score;
          best = [...bf, ...mn, ...ex.picks];
        }
      }
    }
  }
  return best;
}

const SLOT_ORDER: Record<DaySlot["slot"], number> = { breakfast: 0, lunch: 1, dinner: 2, snack: 3, detox: 4 };

/** One day for a goal + package: package meal slots (snacks merged) + detox, inside the package's kcal range when the menu allows. */
export function buildDayPreview(dishes: Dish[], goal: GoalId, code: PackageCode, usage: Usage = new Map()): DayPreview | null {
  const known = dishes.filter((d) => d.macrosKnown);
  if (!known.length) return null;
  const pkg = getPackagesForFamily(familyForGoal(goal)).find((p) => p.code === code);
  if (!pkg) return null;

  const range = parseKcalRange(pkg.macros.calories);
  const p = pools(known, goal, pkg, range);
  const picks = bestDay(p, goal, pkg, range, usage).sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot]);
  if (!picks.length) return null;

  for (const x of picks) usage.set(x.dish.id, (usage.get(x.dish.id) ?? 0) + 1);
  const slots: DaySlot[] = picks.map((x) => ({ slot: x.slot, label: SLOT_LABEL[x.slot], dish: x.dish }));
  const sum = (k: "kcal" | "protein" | "carbs" | "fat") => slots.reduce((a, s) => a + s.dish[k], 0);
  const kcal = sum("kcal");
  const protein = sum("protein");
  const carbs = sum("carbs");
  const fat = sum("fat");
  return {
    slots,
    kcal,
    protein,
    carbs,
    fat,
    split: energySplit(protein, carbs, fat),
    range: range ?? undefined,
    inRange: range ? kcal >= range.min && kcal <= range.max : undefined,
  };
}

/** 4 goal-suited dishes for the "Swap any dish" card. */
export function swapPicksForGoal(dishes: Dish[], goal: GoalId, count = 4): Dish[] {
  const suited = byCutoutFirst(dishesForGoal(dishes, goal));
  const out = suited.slice(0, count);
  if (out.length < count) {
    const seen = new Set(out.map((d) => d.id));
    for (const d of byCutoutFirst(vegOnly(goal, dishes.filter(isMeal)))) {
      if (out.length >= count) break;
      if (!seen.has(d.id)) out.push(d);
    }
  }
  return out;
}

/** Everything the client builder needs from the menu, for every goal (SSR-friendly, small). */
export function buildPlanDishData(dishes: Dish[]): PlanBuilderDishData {
  const dayPreviews = {} as PlanBuilderDishData["dayPreviews"];
  const swapPicks = {} as PlanBuilderDishData["swapPicks"];
  const usage: Usage = new Map();
  for (const goal of GOAL_IDS) {
    const perPackage: Partial<Record<PackageCode, DayPreview>> = {};
    for (const code of ["A", "B", "C"] as const) {
      const day = buildDayPreview(dishes, goal, code, usage);
      if (day) perPackage[code] = day;
    }
    dayPreviews[goal] = perPackage;
    swapPicks[goal] = swapPicksForGoal(dishes, goal);
  }
  return { dayPreviews, swapPicks, dishCount: dishes.length };
}
