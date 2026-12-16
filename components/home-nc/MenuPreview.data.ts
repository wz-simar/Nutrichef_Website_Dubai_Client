/**
 * "This week's menu" preview (homepage §5): which real dishes are rendered and
 * which filter chips each one answers to. Pure functions over the live Dish[].
 */
import { isHighProtein, isLowCarb, isMeal } from "@/lib/redesign/dish-utils";
import { HOME_MENU_PICKS, findDishByTitle } from "@/lib/redesign/menu";
import type { Dish } from "@/lib/redesign/types";

export type MenuFilterKey = "hp" | "bal" | "veg" | "chef" | "low";

export const MENU_FILTERS: { key: MenuFilterKey; label: string; noun: string }[] = [
  { key: "hp", label: "High Protein", noun: "high-protein" },
  { key: "bal", label: "Balanced", noun: "balanced" },
  { key: "veg", label: "Vegetarian", noun: "vegetarian" },
  { key: "chef", label: "Chef’s Picks", noun: "chef’s pick" },
  { key: "low", label: "Low Carb", noun: "low-carb" },
];

/** Editorial "Chef's pick" selection (a kitchen favourite label, not a rating). */
export const CHEF_PICKS = [
  "Basil & Tomato Seabass Risotto",
  "Spicy ranch chicken pizza",
  "Classic Salmon Risotto with Lemon & Herbs",
  "Signature beef Steak with Pilaf rice",
  "Grilled Chimichurri Chicken",
  "Shawarma Power Bowl",
  "Banana Choco Fuel Pancakes",
  "Classic Steak & Pilaf rice",
] as const;

/** Cards shown by default (no chip active); phones show the first 8. */
export const DEFAULT_COUNT = 12;
export const DEFAULT_COUNT_MOBILE = 8;
/** Max dishes per filter (two desktop rows; the phone grid's 8). */
export const PER_FILTER = 8;

const isBalanced = (d: Dish) => isMeal(d) && d.macrosKnown && d.kcal >= 350 && d.kcal <= 520 && d.carbs >= 25 && d.protein >= 25;

const MATCHERS: Record<Exclude<MenuFilterKey, "chef">, (d: Dish) => boolean> = {
  hp: (d) => isMeal(d) && isHighProtein(d),
  bal: isBalanced,
  veg: (d) => isMeal(d) && d.isVegetarian,
  low: (d) => isMeal(d) && isLowCarb(d),
};

export interface MenuCardData {
  dish: Dish;
  /** Filter keys this card shows under. */
  filters: MenuFilterKey[];
  /** Position in the default (no filter) view, or null if only shown by a filter. */
  defaultIndex: number | null;
  chefPick: boolean;
}

/**
 * Plain bases listed as their own recipe ("Plain White Rice", and the API typo "Plan risotto" /
 * "Plan Creamy Beetroot Mash") are never shown in the preview: not as filler, not as filter results.
 */
const PLAIN_BASE = /^pla(i)?n\b/i;
const isPlainBase = (d: Dish) => PLAIN_BASE.test(d.title);

/** The same recipe is sometimes listed twice under two names: treat equal nutrition as one dish. */
const signature = (d: Dish) => `${d.kcal}/${d.protein}/${d.carbs}/${d.fat}`;

/**
 * Builds the preloaded card pool: the 12 curated picks first, then for each
 * filter up to PER_FILTER matches (curated dishes first, cut-outs preferred).
 */
export function buildMenuPool(dishes: Dish[]): { cards: MenuCardData[]; counts: Record<MenuFilterKey, number> } {
  const chefIds = new Set(
    CHEF_PICKS.map((t) => findDishByTitle(dishes, t)?.id).filter((id): id is string => Boolean(id)),
  );

  const cards: MenuCardData[] = [];
  const byId = new Map<string, MenuCardData>();
  const sigs = new Set<string>();

  const add = (d: Dish, defaultIndex: number | null) => {
    const existing = byId.get(d.id);
    if (existing) return existing;
    if (sigs.has(signature(d))) return null;
    const card: MenuCardData = { dish: d, filters: [], defaultIndex, chefPick: chefIds.has(d.id) };
    cards.push(card);
    byId.set(d.id, card);
    sigs.add(signature(d));
    return card;
  };

  // 1. Curated default view (resolve titles; top up with cut-out meals so a renamed dish never leaves a hole).
  const curated: Dish[] = [];
  for (const t of HOME_MENU_PICKS) {
    const d = findDishByTitle(dishes, t);
    if (d && !curated.includes(d)) curated.push(d);
  }
  const fillers = dishes
    .filter((d) => isMeal(d) && d.macrosKnown && !isPlainBase(d) && !curated.includes(d))
    .sort((a, b) => Number(Boolean(b.cutout)) - Number(Boolean(a.cutout)));
  for (const d of fillers) {
    if (curated.length >= DEFAULT_COUNT) break;
    curated.push(d);
  }
  curated.slice(0, DEFAULT_COUNT).forEach((d, i) => add(d, i));

  // 2. Each filter: curated matches first, then the rest of the menu (cut-outs first, API order).
  const rest = dishes
    .filter((d) => !byId.has(d.id) && !isPlainBase(d))
    .sort((a, b) => Number(Boolean(b.cutout)) - Number(Boolean(a.cutout)));
  const counts = { hp: 0, bal: 0, veg: 0, chef: 0, low: 0 } as Record<MenuFilterKey, number>;

  for (const { key } of MENU_FILTERS) {
    const match = key === "chef" ? (d: Dish) => chefIds.has(d.id) : MATCHERS[key];
    const ordered =
      key === "chef"
        ? CHEF_PICKS.map((t) => findDishByTitle(dishes, t)).filter((d): d is Dish => Boolean(d))
        : [...cards.map((c) => c.dish), ...rest];
    for (const d of ordered) {
      if (counts[key] >= PER_FILTER) break;
      if (!match(d)) continue;
      const card = add(d, null);
      if (!card || card.filters.includes(key)) continue;
      card.filters.push(key);
      counts[key] += 1;
    }
  }

  return { cards, counts };
}

/** Badge for a card (one per card, phones keep only Veg). */
export function cardBadge(card: MenuCardData): { label: string; variant: "veg" | "gold" | "default" } | null {
  if (card.dish.isVegetarian) return { label: "Veg", variant: "veg" };
  if (card.chefPick) return { label: "Chef’s pick", variant: "gold" };
  if (isLowCarb(card.dish)) return { label: "Low carb", variant: "default" };
  return null;
}

const SMALL_WORDS = /^(with|and|of|in|on|the|a|&)$/i;

/**
 * Display-only title case ("Spicy ranch chicken pizza" → "Spicy Ranch Chicken Pizza").
 * Keeps existing capitals (NutriChef, BBQ); the API title stays the data/alt value.
 */
export function displayTitle(title: string): string {
  return title
    .split(" ")
    .map((w, i) => (i > 0 && SMALL_WORDS.test(w) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

