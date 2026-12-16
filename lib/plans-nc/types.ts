/**
 * Shared types for the public plan builder (/plans).
 * Pure types only: safe to import from server and client code.
 */
import type { PlanDurationDayKey } from "@/lib/mealPlanDurationTiers";
import type { PackageAddOn, PackageCode, PackageFamily } from "@/lib/nutrichefPackages";
import type { BagType, DeliveryAddressDraft, QuoteLine } from "@/lib/orderDraft";
import type { Dish, GoalKey, Wedge } from "@/lib/redesign/types";

/** The 6 primary goal tiles. Same keys as the homepage goal cards (lib/redesign/types GoalKey). */
export type GoalId = GoalKey;

/** A meal-plan template as /menu/plans (signed in) or /menu/list?type=templates (public) sends it. */
export interface BackendPlan {
  _id: string;
  title: string;
  goalType?: string;
  dietType?: string;
  structure?: Record<string, unknown> & {
    nutrition?: { calories?: number; protein?: number; carbs?: number; fat?: number };
  };
  pricing?: {
    breakfast?: Record<string, number>;
    lunch?: Record<string, number>;
    dinner?: Record<string, number>;
    am_meal?: Record<string, number>;
    pm_meal?: Record<string, number>;
  };
}

/** Slim public template row passed from the server wrapper (no heavy `structure`). */
export interface CatalogueTemplate {
  _id: string;
  title: string;
  goalType?: string;
  dietType?: string;
  /** Daily kcal target of the template, when known. */
  kcal: number | null;
}

/** One programme the visitor can pick (a template, or a static fallback when no templates loaded). */
export interface Programme {
  /** Template `_id`, or a fallback slug (e.g. "gut") when templates could not be loaded. */
  id: string;
  title: string;
  desc: string;
  emoji: string;
  style: "default" | "custom";
  kcal: number | null;
  /** Onboarding goal api value used to find the template after sign-in (fallback rows only). */
  goalApi?: string;
  /** true when `id` is a real template id. */
  isTemplate: boolean;
}

/** A goal tile, resolved against the current template list. */
export interface GoalOption {
  id: GoalId;
  label: string;
  /** One-line tile subtitle (mockup 07). */
  tagline: string;
  /** Longer description (homepage goal cards). */
  desc: string;
  /** Onboarding `user.goal` api value (what ?goal= carries from the homepage). */
  api: string;
  wedge: Wedge;
  family: PackageFamily;
  /** Template this tile maps to (null when no templates are loaded). */
  templateId: string | null;
  /** Template daily kcal target, when known. */
  kcal: number | null;
  selected: boolean;
}

/** One programme length, priced for the current goal family + package + add-ons. */
export interface LengthOption {
  key: PlanDurationDayKey;
  days: number;
  title: string;
  /** Package + add-ons, AED (major). */
  totalAed: number;
  /** Same in fils (what the old page called cycle.amount). */
  amountMinor: number;
  /** totalAed ÷ days, rounded to whole AED. */
  perDayAed: number;
  /** "AED 1,699" style label. */
  priceDisplay: string;
  /** Lowest per-day rate of the lengths on offer (arithmetic, not a marketing claim). */
  lowestPerDay: boolean;
  selected: boolean;
}

/** One package (A/B/C) card for the current family. */
export interface PackageOption {
  code: PackageCode;
  title: string;
  summary: string;
  /** "2 meals + 1 snack + 1 detox" part of the summary. */
  what: string;
  /** "Breakfast + lunch" part of the summary. */
  when: string;
  mealSlots: readonly string[];
  /** Main meals a day (breakfast/lunch/dinner). */
  mainMeals: number;
  macros: { calories: string; protein: string; carbs: string; fat: string };
  /** Energy split (% of kcal) from the sheet's gram targets. */
  energySplit: { p: number; c: number; f: number };
  /** Lowest day rate of this package across lengths (whole AED, rounded down). */
  fromPerDayAed: number;
  /** Day rate at the currently selected length, with add-ons (whole AED). */
  perDayAtLengthAed: number | null;
  selected: boolean;
}

/** An add-on the current package/family can actually sell. */
export interface AddOnOption {
  id: PackageAddOn;
  label: string;
  /** Price for the whole plan at the selected length, AED. null when the length is not priced. */
  priceAed: number | null;
  selected: boolean;
}

export type PriceSource = "quote" | "estimate";

/** Everything the summary card / bottom bar needs. */
export interface PriceView {
  /** "quote" = server /checkout/quote (signed in), "estimate" = local package tables. */
  source: PriceSource;
  isEstimate: boolean;
  /** Same shape as the server quote lines (plan, outside_dubai, cooler_bag, coupon). */
  lines: QuoteLine[];
  /** Plan line (package + add-ons) in fils. */
  planMinor: number;
  /** Grand total in fils (after coupon when known). */
  totalMinor: number;
  /** Plan ÷ days (whole AED). */
  planPerDayAed: number | null;
  /** Grand total ÷ days (whole AED). */
  totalPerDayAed: number | null;
  currency: string;
}

/** What gets saved across the login round trip (sessionStorage). */
export interface PersistedSelection {
  v: 1;
  savedAt: number;
  /** "checkout" / "trial" when saved by Continue / Buy trial while signed out; "auto" otherwise. */
  intent: "checkout" | "trial" | "auto";
  goalId: GoalId | null;
  /** Explicit "More programmes" pick (template id or fallback slug), else null. */
  programmeId: string | null;
  programmeTitle: string | null;
  programmeGoalApi: string | null;
  packageCode: PackageCode;
  durationKey: PlanDurationDayKey;
  addOns: PackageAddOn[];
  startDate: string;
  offDays: number[];
  bagType: BagType;
  couponCode: string;
  couponInput: string;
  address: DeliveryAddressDraft;
  trialDate: string;
}

/** One slot of the server-rendered "What a <goal> day looks like" preview. */
export interface DaySlot {
  slot: "breakfast" | "lunch" | "dinner" | "snack" | "detox";
  label: string;
  dish: Dish;
}

export interface DayPreview {
  slots: DaySlot[];
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Energy split of this day (% of kcal from the dishes' macros). */
  split: { p: number; c: number; f: number };
  /** The package's kcal range from the price sheet (what the package card prints). */
  range?: DayKcalRange;
  /** true when `kcal` falls inside `range`; false when no real combination of dishes fits. */
  inRange?: boolean;
}

/** "600–700 kcal" from the sheet: min/max in kcal + the label as printed ("600–700", "1,200"). */
export interface DayKcalRange {
  min: number;
  max: number;
  label: string;
}

/** Server → client data for the builder (all real, from getDishes()). */
export interface PlanBuilderDishData {
  /** Day preview per goal and package (package slots + detox). */
  dayPreviews: Record<GoalId, Partial<Record<PackageCode, DayPreview>>>;
  /** "Swap any dish" side card: 4 goal-suited dishes per goal. */
  swapPicks: Record<GoalId, Dish[]>;
  /** Published dishes on the menu (for "See all N dishes"). */
  dishCount: number;
}
