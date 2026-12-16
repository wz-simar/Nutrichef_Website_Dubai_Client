/**
 * Server-side menu data for the redesign. Call from server components only:
 * it reads BACKEND_PROXY_TARGET (not exposed to the browser).
 *
 *   const dishes = await getDishes();          // published, normalised, [] on failure
 *   const dish = await getDishBySlug("shawarma-power-bowl");
 *   const picks = pickDishes(dishes, HOME_MENU_PICKS, 12);
 *
 * Fetches are cached for an hour (ISR) and de-duplicated per request.
 */
import { cache } from "react";
import cutoutManifest from "./dish-cutouts.json";
import { dishesForGoal } from "./dish-utils";
import type { Dish, DishCategory, DishCutout, GoalKey } from "./types";

interface ApiNutrition {
  calories?: number | null;
  protein?: number | null;
  carbs?: number | null;
  fat?: number | null;
}

interface ApiRecipe {
  _id?: string;
  title?: string;
  ingredients?: string[];
  nutrition?: ApiNutrition | null;
  tags?: string[] | null;
  allergenFlags?: string[] | null;
  status?: string;
  media?: string[] | null;
  category?: string | null;
}

const CUTOUTS = cutoutManifest as Record<string, { w: number; h: number }>;

/* ---------- normalising -------------------------------------------- */

export function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

/** Trim, collapse double spaces ("Smoky BBQ beef  Burger"). */
function cleanTitle(title: string): string {
  return title.replace(/\s+/g, " ").trim();
}

const NON_DISH = /\b(water|cola|sprite|red bull|vovic)\b/i;

const DRINK = /\b(shake|juice|smoothie|skin glow|mind refresh|nutri train|latte|coffee|tea)\b/i;
const DESSERT = /\b(cheese ?cake|cake|brownies?|cookie|pudding|dessert|muffin)\b/i;
const BREAKFAST = /\b(pancakes?|oats?|omelet+e?|granola|eggs?|toast)\b/i;
const MAIN_SHAPED = /\b(salad|bowl|wrap|burger|pizza|sandwich|risotto|pasta|stuffed|soup)\b/i;

function deriveCategory(title: string, kcal: number, protein: number): DishCategory {
  if (DRINK.test(title)) return "drinks";
  if (DESSERT.test(title)) return "desserts";
  if (BREAKFAST.test(title)) return "breakfast";
  if (protein < 16 && kcal < 300 && !MAIN_SHAPED.test(title)) return "sides";
  return "mains";
}

function num(v: number | null | undefined): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function normalise(r: ApiRecipe): Omit<Dish, "slug"> | null {
  const id = r._id?.trim();
  const rawTitle = r.title?.trim();
  if (!id || !rawTitle) return null;
  if (r.status && r.status !== "published") return null;

  const title = cleanTitle(rawTitle);
  const kcalRaw = num(r.nutrition?.calories);
  if (!kcalRaw || kcalRaw <= 0) return null; // sauces, pickles, bottled drinks
  if (NON_DISH.test(title)) return null;

  const kcal = Math.round(kcalRaw);
  const p = num(r.nutrition?.protein);
  const c = num(r.nutrition?.carbs);
  const f = num(r.nutrition?.fat);
  // Reject impossible macro rows (e.g. protein 4031 g) instead of printing them.
  const macroKcal = (p ?? 0) * 4 + (c ?? 0) * 4 + (f ?? 0) * 9;
  const macrosKnown =
    p !== null && c !== null && f !== null && p >= 0 && c >= 0 && f >= 0 && macroKcal <= kcal * 1.5 + 20;

  const protein = macrosKnown ? Math.round(p as number) : 0;
  const carbs = macrosKnown ? Math.round(c as number) : 0;
  const fat = macrosKnown ? Math.round(f as number) : 0;

  const tags = (r.tags ?? []).filter((t): t is string => typeof t === "string").map((t) => t.toLowerCase());
  const allergens = (r.allergenFlags ?? []).filter((t): t is string => typeof t === "string");
  const photoUrl =
    (r.media ?? []).find((u) => typeof u === "string" && /^https:\/\//.test(u) && /\.(jpe?g|png|webp|avif)$/i.test(u)) ??
    null;

  const cut = CUTOUTS[id];
  const cutout: DishCutout | undefined = cut
    ? { src: `/media/dishes/cut/${id}.webp`, w: cut.w, h: cut.h }
    : undefined;

  const description = (r.ingredients ?? [])
    .filter((s): s is string => typeof s === "string")
    .join(" ")
    .replace(/[“”]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return {
    id,
    title,
    kcal,
    protein,
    carbs,
    fat,
    macrosKnown,
    tags,
    allergens,
    category: deriveCategory(title, kcal, macrosKnown ? protein : 0),
    isVegetarian: tags.includes("vegetarian"),
    photoUrl,
    cutout,
    description,
  };
}

/** Assigns stable, unique slugs. Input order must be stable (API order). */
function withSlugs(items: Omit<Dish, "slug">[]): Dish[] {
  const used = new Map<string, number>();
  return items.map((d) => {
    const base = slugify(d.title) || d.id;
    const n = (used.get(base) ?? 0) + 1;
    used.set(base, n);
    return { ...d, slug: n === 1 ? base : `${base}-${n}` };
  });
}

/* ---------- fetching ----------------------------------------------- */

function menuListUrl(): string | null {
  const proxy = process.env.BACKEND_PROXY_TARGET?.replace(/\/$/, "");
  if (proxy) return `${proxy}/api/v1/menu/list?type=recipes`;
  const env = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");
  if (env?.startsWith("http")) return `${env}/menu/list?type=recipes`;
  return null;
}

/**
 * All published dishes, normalised and sorted in API order.
 * Never throws: returns [] if the API is down or misconfigured.
 */
export const getDishes = cache(async (): Promise<Dish[]> => {
  const url = menuListUrl();
  if (!url) return [];

  const headers: Record<string, string> = {
    Accept: "application/json",
    "ngrok-skip-browser-warning": "69420",
  };
  const tenant = process.env.NEXT_PUBLIC_TENANT_ID;
  if (tenant) headers["X-Tenant-Id"] = tenant;

  try {
    const res = await fetch(url, { headers, next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: { recipes?: ApiRecipe[] } };
    const recipes = Array.isArray(json.data?.recipes) ? json.data.recipes : [];
    const items = recipes.map(normalise).filter((d): d is Omit<Dish, "slug"> => d !== null);
    return withSlugs(items);
  } catch {
    return [];
  }
});

export async function getDishBySlug(slug: string): Promise<Dish | null> {
  const dishes = await getDishes();
  return dishes.find((d) => d.slug === slug) ?? null;
}

export async function getDishById(id: string): Promise<Dish | null> {
  const dishes = await getDishes();
  return dishes.find((d) => d.id === id) ?? null;
}

/* ---------- curated picks ------------------------------------------ */

/** Hero dial plates, in dial order (screen 01). */
export const HOME_HERO_PICKS = [
  "Classic Tandoori Chicken with garlic rice",
  "Banana Choco Fuel Pancakes",
  "Classic Salmon Risotto with Lemon & Herbs",
  "Lean Master Steak",
  "Shawarma Power Bowl",
] as const;

/** "This week's menu" preview (screen 02), 12 cards. */
export const HOME_MENU_PICKS = [
  "Basil & Tomato Seabass Risotto",
  "Grilled Chicken",
  "Spicy Chili Salmon",
  "Banana Choco Fuel Pancakes",
  "Power Boost",
  "Classic Tandoori Chicken with garlic rice",
  "Signature Mexican Chicken Wrap",
  "NutriChef Power Club Sandwich",
  "Southwest Mexican Tuna Bowl",
  "Grilled Chimichurri Chicken",
  "Spicy ranch chicken pizza",
  "NutriChef Power Burger",
] as const;

/** Plate shown on each goal card (screen 02). */
export const HOME_GOAL_PICKS: Record<GoalKey, string> = {
  "fat-loss": "Lean Master Steak",
  "muscle-gain": "Signature beef Steak with Pilaf rice",
  balanced: "Classic Salmon Risotto with Lemon & Herbs",
  diabetic: "Grilled Chicken with Broccoli & Long Beans",
  glp1: "Shawarma Power Bowl",
  vegetarian: "Fresh Kale Tabbouleh Salad",
};

const norm = (s: string) => slugify(s);

/** Finds a dish by (case/space-insensitive) title; then by prefix/contains. */
export function findDishByTitle(dishes: Dish[], title: string): Dish | undefined {
  const key = norm(title);
  return (
    dishes.find((d) => norm(d.title) === key) ??
    dishes.find((d) => norm(d.title).startsWith(key) || key.startsWith(norm(d.title))) ??
    dishes.find((d) => norm(d.title).includes(key))
  );
}

/**
 * Resolves curated titles to dishes, skipping misses, then tops up to `count`
 * with other meals (cut-outs first) so a renamed dish never leaves a hole.
 */
export function pickDishes(dishes: Dish[], titles: readonly string[], count = titles.length): Dish[] {
  const out: Dish[] = [];
  const seen = new Set<string>();
  for (const t of titles) {
    const d = findDishByTitle(dishes, t);
    if (d && !seen.has(d.id)) {
      out.push(d);
      seen.add(d.id);
    }
    if (out.length >= count) return out;
  }
  const fillers = dishes
    .filter((d) => !seen.has(d.id) && (d.category === "mains" || d.category === "breakfast"))
    .sort((a, b) => Number(Boolean(b.cutout)) - Number(Boolean(a.cutout)));
  for (const d of fillers) {
    if (out.length >= count) break;
    out.push(d);
  }
  return out;
}

/** Goal → plate dish, falling back to the first dish that suits the goal. */
export function goalPlate(dishes: Dish[], goal: GoalKey): Dish | undefined {
  return (
    findDishByTitle(dishes, HOME_GOAL_PICKS[goal]) ??
    dishesForGoal(dishes, goal).find((d) => d.cutout) ??
    dishesForGoal(dishes, goal)[0]
  );
}
