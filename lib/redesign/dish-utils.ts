/**
 * Pure helpers over Dish[] (safe on server and client; no fetching here).
 * Fetch with getDishes() from lib/redesign/menu.ts in a server component.
 */
import type { Dish, DishCategory, GoalKey, Wedge } from "./types";
import { NS } from "./routes";

export const HIGH_PROTEIN_MIN_G = 40;
export const LOW_CARB_MAX_G = 10;

export function isHighProtein(d: Dish): boolean {
  return d.macrosKnown && d.protein >= HIGH_PROTEIN_MIN_G;
}

export function isLowCarb(d: Dish): boolean {
  return d.macrosKnown && d.carbs <= LOW_CARB_MAX_G;
}

/** Main-course dishes only (what people mean by "a meal"). */
export function isMeal(d: Dish): boolean {
  return d.category === "mains" || d.category === "breakfast";
}

export function byCategory(dishes: Dish[], category: DishCategory): Dish[] {
  return dishes.filter((d) => d.category === category);
}

export function highProteinDishes(dishes: Dish[]): Dish[] {
  return dishes.filter((d) => isMeal(d) && isHighProtein(d));
}

export function lowCarbDishes(dishes: Dish[]): Dish[] {
  return dishes.filter((d) => isMeal(d) && isLowCarb(d));
}

export function vegetarianDishes(dishes: Dish[]): Dish[] {
  return dishes.filter((d) => isMeal(d) && d.isVegetarian);
}

/** Dishes that suit a goal card (best-effort, macro-based). */
export function dishesForGoal(dishes: Dish[], goal: GoalKey): Dish[] {
  const meals = dishes.filter(isMeal);
  switch (goal) {
    case "fat-loss":
      return meals.filter((d) => d.macrosKnown && d.kcal <= 350 && d.protein >= 30);
    case "muscle-gain":
      return meals.filter((d) => d.macrosKnown && d.protein >= 45);
    case "diabetic":
    case "glp1":
      return meals.filter((d) => isLowCarb(d) || (d.macrosKnown && d.carbs <= 20 && d.protein >= 30));
    case "vegetarian":
      return meals.filter((d) => d.isVegetarian);
    case "balanced":
    default:
      return meals.filter((d) => d.macrosKnown && d.kcal >= 350 && d.kcal <= 520);
  }
}

/** Goal → wedge colour (concept §1). */
export const GOAL_WEDGE: Record<GoalKey, Wedge> = {
  balanced: "saffron",
  vegetarian: "herb",
  "muscle-gain": "tomato",
  "fat-loss": "beet",
  diabetic: "lagoon",
  glp1: "glp",
};

const WEDGE_CYCLE: Wedge[] = ["saffron", "herb", "tomato", "beet", "lagoon"];

/** Deterministic wedge for a dish (dish pages / menu cards). */
export function wedgeForDish(d: Dish): Wedge {
  if (d.isVegetarian && isMeal(d)) return "herb";
  if (isLowCarb(d)) return "lagoon";
  if (d.macrosKnown && d.protein >= 45) return "tomato";
  if (d.macrosKnown && d.kcal <= 350) return "beet";
  let h = 0;
  for (const ch of d.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return WEDGE_CYCLE[h % WEDGE_CYCLE.length];
}

/** "542 kcal · 50 g protein" */
export function dishSummary(d: Dish): string {
  return d.macrosKnown ? `${d.kcal} kcal · ${d.protein} g protein` : `${d.kcal} kcal`;
}

/** Canonical dish URL (dish pages are built by another phase). */
export function dishHref(d: Pick<Dish, "slug">): string {
  return NS.dish(d.slug);
}

/** Image source for a dish: cut-out first, else API photo, else null. */
export function dishImage(d: Dish): { src: string; w: number; h: number; isCutout: boolean } | null {
  if (d.cutout) return { ...d.cutout, isCutout: true };
  if (d.photoUrl) return { src: d.photoUrl, w: 1200, h: 1200, isCutout: false };
  return null;
}
