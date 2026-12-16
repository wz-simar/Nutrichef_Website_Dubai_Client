/**
 * /menu view model: pure helpers shared by the server page and the client
 * filter island. No fetching and no server-only imports here.
 */
import { HIGH_PROTEIN_MIN_G, LOW_CARB_MAX_G, isHighProtein, isLowCarb } from "@/lib/redesign/dish-utils";
import type { Dish, DishCategory, Wedge } from "@/lib/redesign/types";

/** The slice of a Dish the client island needs (keeps the RSC payload small). */
export type MenuDish = Pick<
  Dish,
  | "id"
  | "slug"
  | "title"
  | "kcal"
  | "protein"
  | "carbs"
  | "fat"
  | "macrosKnown"
  | "category"
  | "isVegetarian"
  | "photoUrl"
  | "cutout"
>;

export function toMenuDish(d: Dish): MenuDish {
  return {
    id: d.id,
    slug: d.slug,
    title: d.title,
    kcal: d.kcal,
    protein: d.protein,
    carbs: d.carbs,
    fat: d.fat,
    macrosKnown: d.macrosKnown,
    category: d.category,
    isVegetarian: d.isVegetarian,
    photoUrl: d.photoUrl,
    ...(d.cutout ? { cutout: d.cutout } : {}),
  };
}

/* ---------- categories --------------------------------------------- */

export interface CategoryMeta {
  key: DishCategory;
  label: string;
  wedge: Wedge;
  /** Dish shown on the hero plate and the tab thumb (falls back to the first cut-out). */
  heroDish: string;
  /** Cut-out width on the hero plate (bowls read bigger than flat plates). */
  heroFill: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { key: "breakfast", label: "Breakfast", wedge: "saffron", heroDish: "Banana Choco Fuel Pancakes", heroFill: "104%" },
  { key: "mains", label: "Mains", wedge: "tomato", heroDish: "Grilled Chicken", heroFill: "100%" },
  { key: "sides", label: "Sides", wedge: "herb", heroDish: "Smoky Grilled Corn", heroFill: "78%" },
  { key: "desserts", label: "Desserts", wedge: "beet", heroDish: "Protein oats vanilla cookie", heroFill: "96%" },
  { key: "drinks", label: "Drinks", wedge: "lagoon", heroDish: "body booster protein shake", heroFill: "100%" },
];

export const CATEGORY_LABEL: Record<DishCategory, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c.label]),
) as Record<DishCategory, string>;

/** A category with its thumb dish resolved on the server. */
export interface CategoryTab extends CategoryMeta {
  thumb: MenuDish | null;
  count: number;
}

/* ---------- goals --------------------------------------------------- */

export type MenuGoal = "fat-loss" | "muscle-gain" | "balanced" | "diabetic-glp1" | "high-protein";

/**
 * Goal chips. Predicates are macro rules over the real per-portion numbers
 * (same thresholds as lib/redesign/dish-utils, applied to every category).
 * Dishes whose macros are unknown never match a goal.
 */
export const GOALS: { key: MenuGoal; label: string; wedge: Wedge; test: (d: MenuDish) => boolean }[] = [
  { key: "fat-loss", label: "Fat Loss", wedge: "beet", test: (d) => d.kcal <= 350 && d.protein >= 30 },
  // Provisional thresholds set by the web team (not yet nutritionist-confirmed): a substantial
  // portion with plenty of protein. ~40 of the live dishes match, alongside "High protein" (>= 40 g).
  { key: "muscle-gain", label: "Muscle Gain", wedge: "tomato", test: (d) => d.protein >= 35 && d.kcal >= 400 },
  { key: "balanced", label: "Balanced", wedge: "saffron", test: (d) => d.kcal >= 350 && d.kcal <= 520 },
  {
    key: "diabetic-glp1",
    label: "Diabetic & GLP-1",
    wedge: "lagoon",
    test: (d) => d.carbs <= LOW_CARB_MAX_G || (d.carbs <= 20 && d.protein >= 30),
  },
  { key: "high-protein", label: "High protein", wedge: "herb", test: (d) => d.protein >= HIGH_PROTEIN_MIN_G },
];

const GOAL_KEYS = new Set<string>(GOALS.map((g) => g.key));

/* ---------- filters + sort ----------------------------------------- */

export type SortKey = "recommended" | "protein" | "kcal" | "carbs";

export const SORTS: { key: SortKey; label: string }[] = [
  { key: "recommended", label: "Recommended" },
  { key: "protein", label: "Most protein" },
  { key: "kcal", label: "Lowest kcal" },
  { key: "carbs", label: "Lowest carbs" },
];

/** Upper end of the kcal slider; the top position means "no upper limit". */
export const KCAL_CAP = 800;
export const KCAL_STEP = 50;
export const PAGE_SIZE = 20;

export interface MenuFilters {
  cat: DishCategory | "all";
  goal: MenuGoal | null;
  kcalMin: number;
  kcalMax: number;
  veg: boolean;
  sort: SortKey;
}

export const DEFAULT_FILTERS: MenuFilters = {
  cat: "all",
  goal: null,
  kcalMin: 0,
  kcalMax: KCAL_CAP,
  veg: false,
  sort: "recommended",
};

export function isDefaultFilters(f: MenuFilters): boolean {
  return (
    f.cat === "all" &&
    f.goal === null &&
    f.kcalMin === 0 &&
    f.kcalMax === KCAL_CAP &&
    !f.veg &&
    f.sort === "recommended"
  );
}

/** Any filter that narrows the list (sort and category excluded). */
export function hasNarrowing(f: MenuFilters): boolean {
  return f.goal !== null || f.kcalMin > 0 || f.kcalMax < KCAL_CAP || f.veg;
}

export function matches(d: MenuDish, f: MenuFilters, ignoreCategory = false): boolean {
  if (!ignoreCategory && f.cat !== "all" && d.category !== f.cat) return false;
  if (f.veg && !d.isVegetarian) return false;
  if (d.kcal < f.kcalMin) return false;
  if (f.kcalMax < KCAL_CAP && d.kcal > f.kcalMax) return false;
  if (f.goal) {
    if (!d.macrosKnown) return false;
    const g = GOALS.find((x) => x.key === f.goal);
    if (g && !g.test(d)) return false;
  }
  return true;
}

/** Filters, then sorts. Input must already be in recommended order. */
export function applyFilters(dishes: MenuDish[], f: MenuFilters): MenuDish[] {
  const out = dishes.filter((d) => matches(d, f));
  if (f.sort === "recommended") return out;
  const known = out.filter((d) => d.macrosKnown || f.sort === "kcal");
  const unknown = out.filter((d) => !d.macrosKnown && f.sort !== "kcal");
  const cmp: Record<Exclude<SortKey, "recommended">, (a: MenuDish, b: MenuDish) => number> = {
    protein: (a, b) => b.protein - a.protein || a.kcal - b.kcal,
    kcal: (a, b) => a.kcal - b.kcal,
    carbs: (a, b) => a.carbs - b.carbs || b.protein - a.protein,
  };
  return [...known.sort(cmp[f.sort]), ...unknown];
}

/* ---------- URL query ---------------------------------------------- */

const CAT_KEYS = new Set<string>(CATEGORIES.map((c) => c.key));
const SORT_KEYS = new Set<string>(SORTS.map((s) => s.key));

function clampKcal(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(KCAL_CAP, Math.max(0, Math.round(n / KCAL_STEP) * KCAL_STEP));
}

/**
 * Reads ?cat=&goal=&kcal=min-max&veg=1&sort=&page=.
 * Legacy links keep working: ?filter=vegetarian|high-protein|low-carb|balanced.
 */
export function parseQuery(q: URLSearchParams): { filters: MenuFilters; page: number } {
  const f: MenuFilters = { ...DEFAULT_FILTERS };
  const cat = q.get("cat");
  if (cat && CAT_KEYS.has(cat)) f.cat = cat as DishCategory;
  const goal = q.get("goal");
  if (goal && GOAL_KEYS.has(goal)) f.goal = goal as MenuGoal;
  const kcal = q.get("kcal");
  if (kcal) {
    const [a, b] = kcal.split("-").map((s) => Number(s));
    const lo = clampKcal(a);
    const hi = b === undefined || Number.isNaN(b) ? KCAL_CAP : clampKcal(b);
    f.kcalMin = Math.min(lo, hi);
    f.kcalMax = Math.max(lo, hi);
  }
  if (q.get("veg") === "1") f.veg = true;
  const sort = q.get("sort");
  if (sort && SORT_KEYS.has(sort)) f.sort = sort as SortKey;

  const legacy = q.get("filter");
  if (legacy === "vegetarian") f.veg = true;
  else if (legacy === "high-protein") f.goal = f.goal ?? "high-protein";
  else if (legacy === "low-carb") f.goal = f.goal ?? "diabetic-glp1";
  else if (legacy === "balanced") f.goal = f.goal ?? "balanced";

  const page = Math.max(1, Math.floor(Number(q.get("page")) || 1));
  return { filters: f, page };
}

/** Canonical query string (no leading "?"); "" for the default view. */
export function buildQuery(f: MenuFilters, page = 1): string {
  const q = new URLSearchParams();
  if (f.cat !== "all") q.set("cat", f.cat);
  if (f.goal) q.set("goal", f.goal);
  if (f.kcalMin > 0 || f.kcalMax < KCAL_CAP) q.set("kcal", `${f.kcalMin}-${f.kcalMax}`);
  if (f.veg) q.set("veg", "1");
  if (f.sort !== "recommended") q.set("sort", f.sort);
  if (page > 1) q.set("page", String(page));
  return q.toString();
}

export function kcalLabel(f: Pick<MenuFilters, "kcalMin" | "kcalMax">): string {
  const open = f.kcalMax >= KCAL_CAP;
  if (f.kcalMin === 0 && open) return "Any kcal";
  if (open) return `${f.kcalMin}+ kcal`;
  if (f.kcalMin === 0) return `Up to ${f.kcalMax} kcal`;
  return `${f.kcalMin}–${f.kcalMax} kcal`;
}

/* ---------- card badge --------------------------------------------- */

export type CardBadge = { label: string; variant: "veg" | "gold" | "default" } | null;

/** One derived label per card: Veg, then Low carb (≤10 g), then High protein (≥40 g). */
export function cardBadge(d: MenuDish): CardBadge {
  const asDish = d as Dish;
  if (d.isVegetarian) return { label: "Veg", variant: "veg" };
  if (isLowCarb(asDish)) return { label: "Low carb", variant: "default" };
  if (isHighProtein(asDish)) return { label: "High protein", variant: "gold" };
  return null;
}

/* ---------- recommended order -------------------------------------- */

/** The editorial lead of the default view (screen 08), resolved by title on the server. */
export const MENU_LEAD_TITLES = [
  "Shawarma Power Bowl",
  "Banana Choco Fuel Pancakes",
  "Spicy Chili Salmon",
  "Nutri train",
  "Lean Master Steak",
  "Fresh Kale Tabbouleh Salad",
  "Classic Tandoori Chicken with garlic rice",
  "Protein Dark Chocolate cake",
  "Southwest Mexican Tuna Bowl",
  "Zesty Lemony Edamame",
  "Grilled Chimichurri Chicken",
  "24 carat gold power protein shake",
  "Signature Mexican Chicken Wrap",
  "Grilled Chicken with Broccoli & Long Beans",
  "Protein cheese cake lotus",
  "Basil & Tomato Seabass Risotto",
  "NutriChef Power Burger",
  "Golden Baked Sweet Potato",
  "Power Boost",
  "Carrot orange juice",
] as const;

/** Chef's picks band (editorial dark), in order. */
export const CHEF_PICK_TITLES = [
  "Classic Salmon Risotto with Lemon & Herbs",
  "Signature beef Steak with Pilaf rice",
  "Signature Oven-Baked Salmon & Beetroot mash potato",
] as const;

/**
 * Written captions for the Chef's picks band (mockup copy; descriptive only,
 * no nutrition claims). Keyed by the exact API title; a pick without one
 * falls back to the first sentence of its API description.
 */
export const CHEF_PICK_CAPTIONS: Record<string, string> = {
  "Classic Salmon Risotto with Lemon & Herbs": "Creamy risotto, crisp-skin salmon, lemon and fresh herbs.",
  "Signature beef Steak with Pilaf rice": "Seared steak over fragrant pilaf.",
  "Signature Oven-Baked Salmon & Beetroot mash potato": "With beetroot mash and asparagus.",
};

const INTERLEAVE: DishCategory[] = ["mains", "breakfast", "mains", "drinks", "mains", "sides", "mains", "desserts"];

/**
 * "Recommended": the curated lead first, then the rest interleaved by category
 * (cut-outs first inside each category) so no screen is ten pancakes in a row.
 */
export function recommendedOrder<T extends Pick<Dish, "id" | "category" | "cutout">>(dishes: T[], lead: T[]): T[] {
  const seen = new Set(lead.map((d) => d.id));
  const buckets = new Map<DishCategory, T[]>();
  for (const d of dishes) {
    if (seen.has(d.id)) continue;
    const list = buckets.get(d.category) ?? [];
    list.push(d);
    buckets.set(d.category, list);
  }
  for (const list of buckets.values()) {
    list.sort((a, b) => Number(Boolean(b.cutout)) - Number(Boolean(a.cutout)));
  }
  const out = [...lead];
  let remaining = dishes.length - lead.length;
  let i = 0;
  while (remaining > 0) {
    const cat = INTERLEAVE[i % INTERLEAVE.length];
    i += 1;
    const next = buckets.get(cat)?.shift();
    if (next) {
      out.push(next);
      remaining -= 1;
      continue;
    }
    // This category ran dry: once every bucket is empty, stop.
    if ([...buckets.values()].every((l) => l.length === 0)) break;
  }
  return out;
}
