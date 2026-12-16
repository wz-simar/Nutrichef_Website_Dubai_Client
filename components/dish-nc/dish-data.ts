/**
 * Pure helpers for the dish page (/menu/[slug]). Everything here is derived
 * from the live Dish data or from real price/package sources; no sample values.
 */
import { MUSCLE_GAIN_PER_DAY_AED, PACKAGE_MACROS } from "./plan-sources";
import { dishesForGoal, isHighProtein, isLowCarb, isMeal, wedgeForDish } from "@/lib/redesign/dish-utils";
import { findDishByTitle, slugify } from "@/lib/redesign/menu";
import { PRICES, visibleReels } from "@/lib/redesign/samples";
import type { VideoName } from "@/lib/redesign/media";
import { VIDEO_NAMES } from "@/lib/redesign/media";
import type { Dish, DishCategory, Wedge } from "@/lib/redesign/types";
import { NS } from "@/lib/redesign/routes";

/* ---------- energy split -------------------------------------------- */

export interface EnergySplit {
  p: number;
  c: number;
  f: number;
}

/** % of energy from protein / carbs / fat (4/4/9 kcal per g), summing to 100. */
export function energySplit(d: Pick<Dish, "protein" | "carbs" | "fat">): EnergySplit {
  const raw = [d.protein * 4, d.carbs * 4, d.fat * 9];
  const total = raw.reduce((a, b) => a + b, 0);
  if (total <= 0) return { p: 0, c: 0, f: 0 };
  const exact = raw.map((v) => (v / total) * 100);
  const floors = exact.map(Math.floor);
  let rest = 100 - floors.reduce((a, b) => a + b, 0);
  const order = exact
    .map((v, i) => ({ i, frac: v - Math.floor(v) }))
    .sort((a, b) => b.frac - a.frac);
  for (const { i } of order) {
    if (rest <= 0) break;
    floors[i] += 1;
    rest -= 1;
  }
  return { p: floors[0], c: floors[1], f: floors[2] };
}

/* ---------- naming --------------------------------------------------- */

const NOUNS: [RegExp, string][] = [
  [/\bbowl\b/i, "bowl"],
  [/\bwrap\b/i, "wrap"],
  [/\bburger\b/i, "burger"],
  [/\bsandwich\b/i, "sandwich"],
  [/\bpizza\b/i, "pizza"],
  [/\bsalad\b/i, "salad"],
  [/\bsoup\b/i, "bowl"],
  [/\b(shake|smoothie|juice)\b/i, "glass"],
  [/\bpancakes?\b/i, "stack"],
];

/** "bowl", "wrap", "plate" … used in "per bowl", "Inside the bowl". */
export function servingNoun(d: Pick<Dish, "title" | "category">): string {
  for (const [re, noun] of NOUNS) if (re.test(d.title)) return noun;
  if (d.category === "drinks") return "glass";
  if (d.category === "desserts" || d.category === "sides") return "portion";
  return "plate";
}

/** Splits a title for the two-weight display heading: ["Shawarma", "Power Bowl"]. */
export function splitTitle(title: string): [string, string] {
  const withAt = title.search(/\s(with|&|and)\s/i);
  if (withAt > 0 && withAt < title.length - 4) {
    return [title.slice(0, withAt), title.slice(withAt + 1)];
  }
  const words = title.split(" ");
  if (words.length < 2) return [title, ""];
  const cut = Math.max(1, Math.floor(words.length / 2));
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}

/* ---------- ingredients ---------------------------------------------- */

export interface ParsedIngredients {
  items: string[];
  /** e.g. "Choose 1 option: Asparagus, Green Beans or Broccoli". */
  note?: string;
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Tasting words and taglines that are not ingredients ("smooth", "a vibrant"). */
const NOT_INGREDIENT =
  /^(smooth|indulgent|energi[sz]ing|nutty|sweet|light|clean|smoky|juicy|natural|vibrant|fresh|bright|zesty|creamy|rich|tender|crisp|gluten-free|sugar-free|flame-grilled|lightly seasoned|healthy|wholesome|wrapped.*|refreshing.*|filling.*|.*\bflavou?r|.*\bfinish|.*\bexperience|.*\bboost)$/i;

function splitItems(segment: string): string[] {
  const items = segment
    .replace(/\.$/, "")
    .replace(/(^|,\s*)(?:accompanied by|served (?:with|on|over)|topped with|finished with|drizzled with|garnished with)\s+/gi, "$1")
    .split(/\s*,\s*|\s+(?:\w+ed\s+)?(?:with|over|on)\s+|\s+and\s+|\s*;\s*/i)
    .map((s) =>
      s
        .replace(/^(?:(?:and|or|an?)\s+)+/i, "")
        .replace(/\s+(made|for an?\b.*)$/i, "")
        .trim(),
    )
    .filter((s) => s && !/^\w+ed$/i.test(s) && !NOT_INGREDIENT.test(s))
    .map(capitalise);
  return items.filter((s, i) => items.findIndex((t) => t.toLowerCase() === s.toLowerCase()) === i);
}

/**
 * Turns the API ingredient sentence into a short list, only when it splits
 * cleanly into at least three short items. Returns null otherwise (the page
 * then prints the sentence as is). Never adds anything that is not in the text.
 */
export function parseIngredients(description: string): ParsedIngredients | null {
  const text = description.replace(/[“”"]/g, "").replace(/\s+/g, " ").trim();
  if (!text) return null;

  let best: string[] = [];
  let note: string | undefined;
  for (const seg of text.split(/\s[—–-]\s/)) {
    if (/^(choose|pick)\b/i.test(seg)) {
      note = capitalise(seg.replace(/\.$/, "").replace(/\s\/\s/g, ", "));
      continue;
    }
    const items = splitItems(seg);
    if (items.length > best.length) best = items;
  }
  if (best.length < 3 || best.some((s) => s.length > 42)) return null;
  return { items: best.slice(0, 10), note };
}

/* ---------- ingredient kinds ------------------------------------------ */

/**
 * What an ingredient mostly brings to the plate. Protein, carbs and fat use the
 * kit's macro colours (gold, leaf, stone); veg & fruit and herbs & seasoning get
 * their own wedge colours. See `.ingr li[data-kind]` in DishPage.module.css.
 */
export type IngredientKind = "protein" | "carb" | "fat" | "veg" | "seasoning";

export const INGREDIENT_KIND_LABEL: Record<IngredientKind, string> = {
  protein: "Protein",
  carb: "Carbs",
  fat: "Fats & sauces",
  veg: "Veg & fruit",
  seasoning: "Herbs & seasoning",
};

const KIND_WORDS: Record<IngredientKind, readonly string[]> = {
  protein: [
    "chicken", "beef", "steak", "meat", "meatballs", "salmon", "seabass", "fish", "tuna", "shrimp", "shrimps", "prawn", "prawns",
    "egg", "eggs", "tofu", "paneer", "edamame", "soybeans", "turkey", "lamb", "protein", "patty", "tikka", "shawarma", "whey", "lentils", "chickpeas",
  ],
  carb: [
    "rice", "risotto", "pasta", "spaghetti", "penne", "quinoa", "oats", "oat", "granola", "potato", "potatoes", "tortilla", "wrap", "bread",
    "bun", "base", "pancake", "pancakes", "noodles", "couscous", "bulgur", "pilaf", "corn", "cookie", "honey",
  ],
  fat: [
    "oil", "avocado", "guacamole", "cheese", "cheddar", "feta", "parmesan", "mozzarella", "halloumi", "cream", "mayo", "butter", "nuts",
    "cashew", "cashews", "almond", "almonds", "peanut", "walnuts", "sesame", "olive", "olives", "coconut", "chocolate", "tahini", "yogurt",
    "yoghurt", "labneh", "hummus", "sauce", "dressing", "dip", "dips", "chimichurri", "arrabiata", "arabiatta", "salsa", "glace", "glaze",
    "drizzle", "gravy", "pesto", "sriracha", "tabasco",
  ],
  veg: [
    "lettuce", "iceberg", "kale", "spinach", "greens", "leaves", "rocket", "arugula", "broccoli", "cauliflower", "zucchini", "cucumber",
    "tomato", "tomatoes", "onion", "onions", "capsicum", "peppers", "carrot", "carrots", "cabbage", "celery", "mushroom", "mushrooms",
    "asparagus", "beans", "radish", "beetroot", "jalapeno", "gherkins", "pickle", "pickles", "coleslaw", "vegetable", "vegetables", "veggies",
    "artichoke", "peas", "eggplant", "aubergine", "okra", "lime", "lemon", "citrus", "orange", "banana", "mango", "pineapple",
    "berries", "strawberries", "blueberries", "pomegranate", "apple", "dates", "fruit",
  ],
  seasoning: [
    "salt", "pepper", "spices", "spice", "cumin", "oregano", "paprika", "zaatar", "chilli", "chili", "vanilla", "cinnamon", "parsley",
    "coriander", "basil", "mint", "herbs", "dill", "thyme", "rosemary", "garlic", "ginger", "turmeric", "truffle",
  ],
};

/** Generic nouns ("potato cream", "parsley leaves"): count only when nothing more specific is named. */
const WEAK_WORDS = new Set(["cream", "milk", "leaves"]);

const KIND_BY_WORD = new Map<string, IngredientKind>(
  (Object.entries(KIND_WORDS) as [IngredientKind, readonly string[]][]).flatMap(([kind, words]) => words.map((w) => [w, kind] as const)),
);

const words = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean);

function kindFromWords(list: string[]): IngredientKind | null {
  let weak: IngredientKind | null = null;
  for (let i = list.length - 1; i >= 0; i--) {
    const kind = KIND_BY_WORD.get(list[i]);
    if (!kind) continue;
    if (!WEAK_WORDS.has(list[i])) return kind;
    weak ??= kind;
  }
  return weak;
}

/**
 * Classifies one ingredient from the API list by keyword. English noun phrases end
 * in their head noun, so the last known word of the head phrase wins: "Rich shawarma
 * sauce" is a sauce, "Tender beef in smoky BBQ sauce" is beef. Returns null when no
 * keyword matches; the tile then shows no kind rather than a guess.
 */
export function ingredientKind(item: string): IngredientKind | null {
  const head = item.split(/\s(?:in|of|with|tossed in)\s/i)[0];
  return kindFromWords(words(head)) ?? kindFromWords(words(item));
}

/* ---------- tags + labels -------------------------------------------- */

export type DishGoal = "muscle-gain" | "fat-loss" | "diabetic-glp1" | "balanced" | "vegetarian";

export interface GoalInfo {
  key: DishGoal;
  label: string;
  title: string;
  wedge: Wedge;
  /** Real per-day floor price for the plan family. */
  perDay: number;
  family: "weight_loss" | "muscle_gain";
}

export const GOALS: Record<DishGoal, GoalInfo> = {
  "muscle-gain": { key: "muscle-gain", label: "Muscle Gain", title: "Build & fuel", wedge: "tomato", perDay: MUSCLE_GAIN_PER_DAY_AED, family: "muscle_gain" },
  "fat-loss": { key: "fat-loss", label: "Fat Loss", title: "Lean & light", wedge: "beet", perDay: PRICES.perDay, family: "weight_loss" },
  "diabetic-glp1": { key: "diabetic-glp1", label: "Diabetic · GLP-1", title: "Steady & balanced", wedge: "lagoon", perDay: PRICES.perDay, family: "weight_loss" },
  balanced: { key: "balanced", label: "Balanced", title: "Everyday balance", wedge: "saffron", perDay: PRICES.perDay, family: "weight_loss" },
  vegetarian: { key: "vegetarian", label: "Vegetarian", title: "Green & hearty", wedge: "herb", perDay: PRICES.perDay, family: "weight_loss" },
};

/** Goals whose macro rules this dish fits, best fit first. */
export function goalsForDish(dishes: Dish[], d: Dish): DishGoal[] {
  const fits = (g: Parameters<typeof dishesForGoal>[1]) => dishesForGoal(dishes, g).some((x) => x.id === d.id);
  const out: DishGoal[] = [];
  if (fits("muscle-gain")) out.push("muscle-gain");
  if (fits("fat-loss")) out.push("fat-loss");
  if (fits("diabetic") || fits("glp1")) out.push("diabetic-glp1");
  if (fits("vegetarian")) out.push("vegetarian");
  if (fits("balanced")) out.push("balanced");
  return out;
}

/** Plan-family macro split (% of energy) from the real package sheet (Plan A). */
export function planSplit(family: GoalInfo["family"]): EnergySplit {
  return energySplit(PACKAGE_MACROS[family]);
}

export interface DishTag {
  label: string;
  dot: string;
  goal?: boolean;
}

export function dishTags(d: Dish, goals: DishGoal[]): DishTag[] {
  const tags: DishTag[] = [];
  if (goals[0]) tags.push({ label: `${GOALS[goals[0]].label} pick`, dot: "var(--nc-tomato)", goal: true });
  if (d.isVegetarian && goals[0] !== "vegetarian") tags.push({ label: "Vegetarian", dot: "var(--nc-herb)" });
  if (isHighProtein(d)) tags.push({ label: "High protein", dot: "var(--nc-gold-500)" });
  if (isLowCarb(d)) tags.push({ label: "Low carb", dot: "var(--nc-leaf-500)" });
  if (d.kcal < 350) tags.push({ label: "Under 350 kcal", dot: "var(--nc-stone-400)" });
  else if (d.kcal < 500) tags.push({ label: "Under 500 kcal", dot: "var(--nc-stone-400)" });
  return tags;
}

const CATEGORY_LABEL: Record<DishCategory, string> = {
  breakfast: "Breakfast",
  mains: "Mains",
  sides: "Sides",
  desserts: "Desserts",
  drinks: "Drinks",
};

/** Second breadcrumb level. */
export function crumbFor(d: Dish): { name: string; href: string } {
  if (d.isVegetarian && isMeal(d)) return { name: "Vegetarian", href: `${NS.menu}?filter=vegetarian` };
  if (isMeal(d) && isHighProtein(d)) return { name: "High protein", href: `${NS.menu}?filter=high-protein` };
  if (isMeal(d) && isLowCarb(d)) return { name: "Low carb", href: `${NS.menu}?filter=low-carb` };
  return { name: CATEGORY_LABEL[d.category], href: `${NS.menu}?cat=${d.category}` };
}

export const SCHEMA_CATEGORY: Record<DishCategory, string> = {
  breakfast: "Breakfast",
  mains: "Main course",
  sides: "Side dish",
  desserts: "Dessert",
  drinks: "Drink",
};

/* ---------- related dishes ------------------------------------------- */

const macroKey = (d: Dish) => `${d.kcal}|${d.protein}|${d.carbs}|${d.fat}`;

/** The 4 dishes with the closest macros (same meal/non-meal kind), no duplicates. */
export function similarDishes(dishes: Dish[], d: Dish, count = 4): Dish[] {
  const meal = isMeal(d);
  const self = macroKey(d);
  const dist = (x: Dish) =>
    d.macrosKnown && x.macrosKnown
      ? Math.hypot((x.kcal - d.kcal) / 100, (x.protein - d.protein) / 8, (x.carbs - d.carbs) / 10, (x.fat - d.fat) / 6)
      : Math.abs(x.kcal - d.kcal) / 100;
  const pool = dishes
    .filter((x) => x.id !== d.id && isMeal(x) === meal && macroKey(x) !== self && x.title !== d.title)
    .sort((a, b) => dist(a) - dist(b) || Number(Boolean(b.cutout)) - Number(Boolean(a.cutout)));
  const out: Dish[] = [];
  const seen = new Set<string>();
  for (const x of pool) {
    const k = macroKey(x);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(x);
    if (out.length >= count) break;
  }
  return out;
}

const CARB_SIDES = ["Fluffy Rice Pilaf", "Golden Baked Sweet Potato", "Classic Mashed Sweet Potato", "Smoky Grilled Corn"];

export interface Pairing {
  eyebrow: string;
  title: string;
  sides: Dish[];
  /** Which macro to show next to kcal. */
  macro: "carbs" | "protein";
}

/** Training-day carb side for lean, low-carb mains; a protein add-on for light meals. */
export function pairingFor(dishes: Dish[], d: Dish): Pairing | null {
  if (!isMeal(d) || !d.macrosKnown) return null;
  if (d.carbs <= 20) {
    const curated = CARB_SIDES.map((t) => findDishByTitle(dishes, t)).filter((x): x is Dish => Boolean(x && x.macrosKnown));
    const extra = dishes
      .filter((x) => x.category === "sides" && x.macrosKnown && x.carbs >= 20 && !/^plan\s/i.test(x.title))
      .sort((a, b) => b.carbs - a.carbs);
    const sides = uniqueById([...curated, ...extra]).filter((x) => x.id !== d.id).slice(0, 2);
    return sides.length ? { eyebrow: "Training day?", title: "Pairs well with a carb side", sides, macro: "carbs" } : null;
  }
  if (d.protein < 25) {
    const sides = dishes
      .filter((x) => !isMeal(x) && x.macrosKnown && x.protein >= 20 && x.id !== d.id)
      .sort((a, b) => b.protein - a.protein)
      .slice(0, 2);
    return sides.length ? { eyebrow: "Need more protein?", title: "Pairs well with a protein boost", sides, macro: "protein" } : null;
  }
  return null;
}

function uniqueById(list: Dish[]): Dish[] {
  const seen = new Set<string>();
  return list.filter((x) => (seen.has(x.id) ? false : (seen.add(x.id), true)));
}

/* ---------- copy derived from macros ---------------------------------- */

export function whyCopy(d: Dish): { title: [string, string]; tip: string } {
  if (!d.macrosKnown)
    return {
      title: ["Chef-made,", "portioned for you."],
      tip: "A satisfying meal that fits most plans as a lunch or dinner. Ask our team for its full macro breakdown.",
    };
  const hp = isHighProtein(d);
  const lc = isLowCarb(d);
  if (hp && lc)
    return {
      title: ["Big on protein,", "light on everything else."],
      tip: "A strong choice on a cut or a build. Pair it with a carb side on training days, or keep it as is on rest days.",
    };
  if (hp)
    return {
      title: ["Built around protein,", "balanced for the day."],
      tip: "Protein-first and filling. It works as a post-training meal or as a lunch that carries you through to dinner.",
    };
  if (lc)
    return {
      title: ["Low in carbs,", "full of flavour."],
      tip: "Low in carbs, so it suits steady-energy days. Add a carb side if you train hard that day.",
    };
  if (d.kcal < 400)
    return {
      title: ["Light on calories,", "not on flavour."],
      tip: "Light enough for a lunch at your desk, with room left in your day for a snack.",
    };
  return {
    title: ["Balanced macros,", "no guesswork."],
    tip: "A balanced plate that fits most plans as a lunch or dinner, weighed and portioned for you.",
  };
}

export interface WhyStat {
  value: number;
  unit: string;
  label: string;
}

export function whyStats(d: Dish, split: EnergySplit, noun: string): WhyStat[] {
  if (!d.macrosKnown) return [{ value: d.kcal, unit: "kcal", label: `per ${noun}` }];
  const stats: WhyStat[] = [{ value: d.protein, unit: "g", label: `protein per ${noun}` }];
  stats.push({ value: split.p, unit: "%", label: "of its energy from protein" });
  if (isLowCarb(d) || d.carbs <= d.fat) stats.push({ value: d.carbs, unit: "g", label: "carbs, for a lighter meal" });
  else stats.push({ value: d.kcal, unit: "kcal", label: "in total, weighed by our kitchen" });
  return stats;
}

/* ---------- media ---------------------------------------------------- */

/**
 * The dish's hero video: a brand-owned reel (NutriChef kitchen footage) whose
 * footage shows this dish, with its caption (already resolved for SHOW_SAMPLES)
 * for the player's label. Customer footage (e.g. the post-gym steak box) is
 * never used here, with samples on or off; see the per-reel notes in samples.ts.
 */
export function dishVideo(d: Dish, showSamples?: boolean): { name: VideoName; caption: string } | null {
  const key = slugify(d.title);
  const reel = visibleReels(showSamples).find((r) => r.owner === "brand" && r.dish && slugify(r.dish) === key);
  if (!reel || !(VIDEO_NAMES as readonly string[]).includes(reel.video)) return null;
  // The caption only feeds the player's aria-label, which has no dagger marker,
  // so always use the plain caption (what the footage shows), never the sample story.
  const plain = visibleReels(false).find((r) => r.video === reel.video)?.caption ?? reel.caption;
  return { name: reel.video as VideoName, caption: plain };
}

export function wedgeFor(d: Dish): Wedge {
  return wedgeForDish(d);
}
