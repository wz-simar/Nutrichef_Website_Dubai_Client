/** Shared types for the redesign (homepage, /menu, dish pages). */

export type DishCategory = "breakfast" | "mains" | "sides" | "desserts" | "drinks";

/** Wedge / goal colour keys. Map to the kit's `nc-w-*` classes. */
export type Wedge = "saffron" | "herb" | "tomato" | "beet" | "lagoon" | "glp" | "forest";

export type GoalKey =
  | "fat-loss"
  | "muscle-gain"
  | "balanced"
  | "diabetic"
  | "glp1"
  | "vegetarian";

export interface DishCutout {
  /** Public path, e.g. /media/dishes/cut/<recipeId>.webp (transparent WebP). */
  src: string;
  w: number;
  h: number;
}

/**
 * One published dish from the live menu API, normalised:
 * kcal and macro grams are rounded integers. When the API sends impossible
 * macro values (e.g. protein 4031 g) `macrosKnown` is false and the macro
 * fields are 0, so UI should hide macros rather than print zeros.
 */
export interface Dish {
  /** API recipe `_id`. Also the cut-out file name. */
  id: string;
  /** Stable URL slug derived from the title (collisions get -2, -3 …). */
  slug: string;
  title: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  macrosKnown: boolean;
  /** Raw API tags, lower-cased (today only "vegetarian"). */
  tags: string[];
  /** API allergenFlags, as sent (currently always empty). */
  allergens: string[];
  category: DishCategory;
  isVegetarian: boolean;
  /** Original API photo (remote, wellnessz-bucket DO Spaces) or null. */
  photoUrl: string | null;
  /** Transparent cut-out if the media pipeline produced one. */
  cutout?: DishCutout;
  /** Short description (first ingredient line), may be empty. */
  description: string;
}
