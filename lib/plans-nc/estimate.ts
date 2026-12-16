/**
 * Client-side price ESTIMATE for the public plan builder (no login needed).
 * Pure functions over the Nov 2026 package sheet in lib/nutrichefPackages.ts.
 *
 * Mirrors the backend quote (nutrichef_backend/src/lib/orderPricing.ts buildQuote, called by
 * CheckoutController.quote → CheckoutOrderService.price):
 *   plan line   = packageTotalMinor(family, package, days, addOns)   (same sheet, same add-on rules)
 *   + "outside_dubai"  AED 499 when the emirate is not Dubai           (DEFAULT_CHECKOUT_RULES)
 *   + "cooler_bag"     AED 149 when bagType = cooler                    (DEFAULT_CHECKOUT_RULES)
 *   + "coupon"         −min(200, subtotal − 1) for WELCOME200, outside Dubai, first paid order only
 *
 * Known differences (why the UI must say "estimate · final price confirmed at checkout"):
 *  1. Tenant `checkoutConfig` can override the fee amounts, the coupon code and its value; the
 *     browser cannot see it, so the defaults above are used.
 *  2. "First order only" for the coupon needs the customer's order history: the estimate assumes
 *     a first order and marks the coupon "likely" (never "accepted").
 *  3. Any other promo code may be valid under a tenant override: the estimate does not reject it,
 *     it marks it "unknown" (checked at checkout).
 *  4. The backend picks the package family from the TEMPLATE (title/goalType/dietType); signed
 *     out we use the goal tile's family (or the public template when we have it). Same function.
 *  5. Backend line labels are rebuilt here with the same format; label text may drift if the
 *     backend changes it.
 */
import {
  PLAN_DURATION_DAY_KEYS,
  planDurationListTitle,
  type PlanDurationDayKey,
} from "@/lib/mealPlanDurationTiers";
import {
  buildPriceCompare,
  getPackage,
  getPackagesForFamily,
  packageAllowsPmAddOn,
  packageTotalMinor,
  pmMealAddOnAed,
  soupAddOnAed,
  type PackageAddOn,
  type PackageCode,
  type PackageDefinition,
  type PackageFamily,
  type PriceComparePair,
} from "@/lib/nutrichefPackages";
import { mainMealCount } from "@/lib/redesign/pricing";
import { COOLER_BAG_FEE_AED, OUTSIDE_DUBAI_FEE_AED, type BagType, type QuoteLine } from "@/lib/orderDraft";
import { TRIAL_PLAN } from "@/lib/trialPlan";

/** Backend default welcome coupon (orderPricing DEFAULT_CHECKOUT_RULES). */
export const WELCOME_COUPON_CODE = "WELCOME200";
export const WELCOME_COUPON_AED = 200;

export const ESTIMATE_NOTE = "Estimate · final price confirmed at checkout";

/** "AED 1,699" (whole dirhams). Never uses the tenant currency, so no ₹ while the tenant loads. */
export function formatAed(amountAed: number, opts: { decimals?: boolean } = {}): string {
  const n = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: opts.decimals ? 2 : 0,
    maximumFractionDigits: opts.decimals ? 2 : 0,
  }).format(opts.decimals ? amountAed : Math.round(amountAed));
  return `AED ${n}`;
}

export function formatAedMinor(amountMinor: number): string {
  return formatAed(amountMinor / 100, { decimals: amountMinor % 100 !== 0 });
}

export function isDubai(emirate: string | null | undefined): boolean {
  return (emirate ?? "").trim().toLowerCase() === "dubai";
}

/** Add-ons the package / family can sell (same rule the old page used to prune). */
export function allowedAddOns(family: PackageFamily, code: PackageCode): PackageAddOn[] {
  const out: PackageAddOn[] = [];
  if (packageAllowsPmAddOn(code)) out.push("pm_meal");
  if (soupAddOnAed(family) != null) out.push("soup");
  return out;
}

/** Drop add-ons the package / family cannot sell, keeping order. */
export function pruneAddOns(
  addOns: readonly PackageAddOn[],
  family: PackageFamily,
  code: PackageCode,
): PackageAddOn[] {
  const ok = allowedAddOns(family, code);
  return addOns.filter((a) => ok.includes(a));
}

/** Price of one add-on for the whole plan at `days` (AED), or null when not sellable. */
export function addOnPriceAed(
  addOn: PackageAddOn,
  family: PackageFamily,
  code: PackageCode,
  days: number,
): number | null {
  if (addOn === "pm_meal") return packageAllowsPmAddOn(code) ? pmMealAddOnAed(family, days) : null;
  return soupAddOnAed(family);
}

export const ADD_ON_LABELS: Record<PackageAddOn, string> = {
  pm_meal: "Evening snack",
  soup: "Soup",
};

/** Package + add-ons for one length, in fils. Same as the backend's packageTotalMinor. */
export function planMinor(
  family: PackageFamily,
  code: PackageCode,
  days: number,
  addOns: readonly PackageAddOn[],
): number | null {
  return packageTotalMinor({ family, packageCode: code, durationDays: days, addOns: pruneAddOns(addOns, family, code) });
}

/**
 * Lengths priced for a selection. Mirrors the old page's buildPackageCycles: a length is
 * skipped when the package or a chosen add-on has no price for it.
 */
export function lengthPrices(
  family: PackageFamily,
  code: PackageCode,
  addOns: readonly PackageAddOn[],
): { key: PlanDurationDayKey; days: number; title: string; totalAed: number; amountMinor: number; perDayAed: number }[] {
  const out = [];
  for (const key of PLAN_DURATION_DAY_KEYS) {
    const days = Number(key);
    const minor = buildCycleMinor(family, code, days, addOns);
    if (minor == null) continue;
    out.push({
      key,
      days,
      title: planDurationListTitle(key),
      totalAed: minor / 100,
      amountMinor: minor,
      perDayAed: Math.round(minor / 100 / days),
    });
  }
  return out;
}

/**
 * Exactly the old page's buildPackageCycles arithmetic (pm_meal only when the package allows it,
 * soup only when the family sells it, otherwise the length is skipped). Fils.
 */
export function buildCycleMinor(
  family: PackageFamily,
  code: PackageCode,
  days: number,
  addOns: readonly PackageAddOn[],
): number | null {
  const base = getPackage(family, code).pricesAed[String(days) as "20" | "24" | "28"];
  if (base == null) return null;
  let total = base;
  if (addOns.includes("pm_meal") && packageAllowsPmAddOn(code)) {
    const pm = pmMealAddOnAed(family, days);
    if (pm == null) return null;
    total += pm;
  }
  if (addOns.includes("soup")) {
    const soup = soupAddOnAed(family);
    if (soup == null) return null;
    total += soup;
  }
  return Math.round(total * 100);
}

/**
 * Lowest day rate of one package across lengths (no add-ons), in whole AED rounded the same way
 * as the length cards and the summary (`lengthPrices` → Math.round), so the step-2 "from" figure
 * always equals the lowest per-day price step 3 shows (never below anything on sale).
 */
export function packageFromPerDayAed(family: PackageFamily, code: PackageCode): number {
  const pkg = getPackage(family, code);
  return Math.round(Math.min(...PLAN_DURATION_DAY_KEYS.map((k) => pkg.pricesAed[k] / Number(k))));
}

/** "50–55 g" → 52.5; "45 g" → 45. */
function mid(range: string): number {
  const nums = (range.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
}

/** Energy split (% of kcal) from the sheet's gram targets (same as the homepage price check). */
export function packageEnergySplit(pkg: PackageDefinition): { p: number; c: number; f: number } {
  const p = mid(pkg.macros.protein) * 4;
  const c = mid(pkg.macros.carbs) * 4;
  const f = mid(pkg.macros.fat) * 9;
  const sum = p + c + f;
  if (!sum) return { p: 34, c: 33, f: 33 };
  const pp = Math.round((p / sum) * 100);
  const cp = Math.round((c / sum) * 100);
  return { p: pp, c: cp, f: 100 - pp - cp };
}

/** Splits "2 meals + 1 snack + 1 detox · Breakfast + lunch". */
export function packageSummaryParts(pkg: PackageDefinition): { what: string; when: string } {
  const [what = pkg.summary, when = ""] = pkg.summary.split(" · ");
  return { what, when };
}

export type CouponEstimate =
  | { status: "none" }
  /** WELCOME200 outside Dubai: will apply if this is the customer's first paid order. */
  | { status: "likely"; code: string; discountMinor: number; note: string }
  /** Rejected for a reason the backend would also give with default rules. */
  | { status: "invalid"; code: string; reason: string }
  /** Not the default code: may be valid under tenant rules, checked at checkout. */
  | { status: "unknown"; code: string; note: string };

export function estimateCoupon(code: string, emirate: string, subtotalMinor: number): CouponEstimate {
  const c = code.trim().toUpperCase();
  if (!c) return { status: "none" };
  if (c !== WELCOME_COUPON_CODE) {
    return { status: "unknown", code: c, note: "We check this code when you sign in at checkout." };
  }
  if (isDubai(emirate)) return { status: "invalid", code: c, reason: `${c} is only for deliveries outside Dubai` };
  const discountMinor = Math.min(WELCOME_COUPON_AED * 100, Math.max(0, subtotalMinor - 100));
  return { status: "likely", code: c, discountMinor, note: "Applies to your first order." };
}

export interface EstimateInput {
  family: PackageFamily;
  packageCode: PackageCode;
  durationDays: number;
  addOns: readonly PackageAddOn[];
  emirate: string;
  bagType: BagType;
  couponCode?: string;
  /** Used in the plan line label, like the backend ("Fat Loss · Plan B · 20 days"). */
  planTitle?: string;
}

export interface PlanEstimate {
  family: PackageFamily;
  packageCode: PackageCode;
  durationDays: number;
  /** Add-ons after pruning to what the package / family sells. */
  addOns: PackageAddOn[];
  packageAed: number;
  addOnsAed: Partial<Record<PackageAddOn, number>>;
  /** Package + add-ons (fils). */
  planMinor: number;
  outsideDubaiMinor: number;
  coolerBagMinor: number;
  /** Plan + fees, before coupon (fils). */
  subtotalMinor: number;
  coupon: CouponEstimate;
  /** Subtotal minus a "likely" coupon (fils). */
  totalMinor: number;
  lines: QuoteLine[];
  /** Whole AED. */
  planPerDayAed: number;
  totalPerDayAed: number;
  /** Plan ÷ days ÷ main meals (whole AED). */
  planPerMealAed: number;
  compare: PriceComparePair | null;
}

/** Full estimate, or null when the length is not on the sheet. */
export function estimatePlan(input: EstimateInput): PlanEstimate | null {
  const { family, packageCode, durationDays } = input;
  const addOns = pruneAddOns(input.addOns, family, packageCode);
  const plan = planMinor(family, packageCode, durationDays, addOns);
  if (plan == null) return null;
  const pkg = getPackage(family, packageCode);
  const packageAed = pkg.pricesAed[String(durationDays) as "20" | "24" | "28"];
  const addOnsAed: Partial<Record<PackageAddOn, number>> = {};
  for (const a of addOns) {
    const p = addOnPriceAed(a, family, packageCode, durationDays);
    if (p != null) addOnsAed[a] = p;
  }
  const outsideDubaiMinor = isDubai(input.emirate) ? 0 : OUTSIDE_DUBAI_FEE_AED * 100;
  const coolerBagMinor = input.bagType === "cooler" ? COOLER_BAG_FEE_AED * 100 : 0;
  const subtotalMinor = plan + outsideDubaiMinor + coolerBagMinor;
  const coupon = estimateCoupon(input.couponCode ?? "", input.emirate, subtotalMinor);
  const discount = coupon.status === "likely" ? coupon.discountMinor : 0;

  const extras = addOns.length
    ? ` · +${addOns.map((a) => (a === "pm_meal" ? "evening snack" : "soup")).join(", ")}`
    : "";
  const lines: QuoteLine[] = [
    {
      code: "plan",
      label: `${input.planTitle ? `${input.planTitle} · ` : ""}${pkg.title} · ${durationDays} days${extras}`,
      amountMinor: plan,
    },
  ];
  if (outsideDubaiMinor) lines.push({ code: "outside_dubai", label: "Outside Dubai delivery", amountMinor: outsideDubaiMinor });
  if (coolerBagMinor) lines.push({ code: "cooler_bag", label: "Cooler bag", amountMinor: coolerBagMinor });
  if (discount) lines.push({ code: "coupon", label: `Promo ${WELCOME_COUPON_CODE}`, amountMinor: -discount });

  const totalMinor = subtotalMinor - discount;
  return {
    family,
    packageCode,
    durationDays,
    addOns,
    packageAed,
    addOnsAed,
    planMinor: plan,
    outsideDubaiMinor,
    coolerBagMinor,
    subtotalMinor,
    coupon,
    totalMinor,
    lines,
    planPerDayAed: Math.round(plan / 100 / durationDays),
    totalPerDayAed: Math.round(totalMinor / 100 / durationDays),
    planPerMealAed: Math.round(plan / 100 / durationDays / mainMealCount(pkg)),
    compare: buildPriceCompareNc(plan / 100, durationDays),
  };
}

/**
 * Deliveries per week for a length on sale: every length is 4 weeks (20 → 5 a week,
 * 24 → 6, 28 → 7), the same rule the length cards print ("4 weeks, 5 days a week").
 */
export function deliveriesPerWeekForDays(durationDays: number): number {
  return Math.min(7, Math.max(1, Math.round(durationDays / 4)));
}

/**
 * New-site version of buildPriceCompare (lib/nutrichefPackages, unchanged for the old /plans):
 * the weekly share is per delivery week, not per calendar week. The old helper divides by
 * 7-day calendar weeks (total × 7 / days), so a 20-delivery-day plan (4 weeks × 5 days) showed
 * AED 595 a week for AED 1,699; here it is AED 425 (1,699 / 4). Totals and the compare-at
 * (list) price are the old helper's. Display only: no payload uses it.
 */
export function buildPriceCompareNc(saleAed: number, durationDays: number): PriceComparePair | null {
  const base = buildPriceCompare(saleAed, durationDays);
  if (!base) return null;
  const weeks = durationDays / deliveriesPerWeekForDays(durationDays);
  return {
    ...base,
    weeklySaleAed: Math.round(saleAed / weeks),
    weeklyListAed: Math.round(base.listAed / weeks),
  };
}

/** Taste Trial estimate (backend priceTasteTrial with default rules). Fils. */
export function estimateTrialMinor(emirate: string): { totalMinor: number; outsideDubaiMinor: number } {
  const outsideDubaiMinor = isDubai(emirate) ? 0 : OUTSIDE_DUBAI_FEE_AED * 100;
  return { totalMinor: TRIAL_PLAN.amountMinor + outsideDubaiMinor, outsideDubaiMinor };
}

/** Packages for a family (re-export for UI convenience). */
export { getPackagesForFamily };
