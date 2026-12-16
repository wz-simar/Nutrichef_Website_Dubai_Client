/**
 * View model for the /plans summary (desktop card, mobile bar and bottom sheet).
 * Pure: everything comes from the builder hook (prices from the live quote when signed in, else the
 * package-table estimate) and the server-built real-dish data. No prices are hard-coded here.
 */
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import { formatAed, formatAedMinor } from "@/lib/plans-nc/estimate";
import { SAMPLE_PLAN_PACKAGES, SHOW_SAMPLES } from "@/lib/redesign/samples";
import type { GoalId, PlanBuilderDishData } from "@/lib/plans-nc/types";
import type { Dish, Wedge } from "@/lib/redesign/types";
import { summaryDishFor } from "../dishPicks";
import { PLAN_IDS } from "./ids";

export interface SummaryRow {
  key: string;
  label: string;
  sub?: string;
  /** Display amount ("AED 1,749", "+ AED 249", "− AED 200", "Free", "—"). */
  amount: string;
  tone?: "free" | "discount" | "pending";
  /** Optional link in place of the amount (e.g. "Change" → step 5). */
  href?: string;
  hrefLabel?: string;
}

export interface SummaryModel {
  goalTitle: string;
  wedge: Wedge;
  packageTitle: string;
  /** Sample package nickname ("Daily duo"), only when SHOW_SAMPLES; render it inside <Tbc>. */
  nickname: string | null;
  /** "Lunch + dinner" */
  packageWhen: string;
  days: number | null;
  dish: Dish | null;
  rows: SummaryRow[];
  /** Grand total, "AED 1,998" (null until a length is priced). */
  total: string | null;
  totalNumber: string | null;
  perDay: string | null;
  isEstimate: boolean;
  /** Bar subtitle: "Fat Loss · + evening snack · free delivery". */
  barSub: string;
}

const SHORT_DATE = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

function shortDate(value: string | Date | null | undefined): string {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(`${value}T00:00:00Z`) : value;
  return Number.isNaN(d.getTime()) ? "" : SHORT_DATE.format(d);
}

/** Thumb dish: a main of the selected package's day other than the one its step-2 card shows. */
function heroDish(b: PlanBuilderState, data: PlanBuilderDishData): Dish | null {
  const goal: GoalId = b.activeGoalId ?? "balanced";
  return summaryDishFor(data, goal, b.packageCode);
}

const SLOT_WORD: Record<string, string> = { breakfast: "breakfast", lunch: "lunch", dinner: "dinner", am_meal: "snack", pm_meal: "snack" };

/** "Lunch, dinner, snack, detox" from the package's meal slots + its drink. */
function slotList(slots: readonly string[], what: string): string {
  const words = slots.map((x) => SLOT_WORD[x] ?? x);
  const snacks = words.filter((w) => w === "snack").length;
  const out = words.filter((w) => w !== "snack");
  if (snacks) out.push(snacks > 1 ? `${snacks} snacks` : "snack");
  // Same daily detox slot whether the sheet says "detox" or "drink" (see PackageStep DAILY_DRINK_RE).
  if (/detox|drink|juice/i.test(what)) out.push("detox");
  const text = out.join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function summaryModel(b: PlanBuilderState, data: PlanBuilderDishData): SummaryModel {
  const goal = b.goals.find((g) => g.selected) ?? null;
  const goalTitle = goal?.label ?? b.selectedProgramme?.title ?? "Your plan";
  const wedge: Wedge = goal?.wedge ?? "forest";
  const pkg = b.packages.find((p) => p.selected) ?? null;
  const days = b.durationDays;
  const price = b.price;

  const rows: SummaryRow[] = [];
  const addOnRows = b.addOnOptions.filter((a) => a.selected);
  const addOnMinor = addOnRows.reduce((sum, a) => sum + Math.round((a.priceAed ?? 0) * 100), 0);

  if (price && pkg) {
    const packageMinor = price.planMinor - addOnMinor;
    // Show the add-ons on their own lines when the split adds up; otherwise one plan line.
    const split = addOnRows.length > 0 && packageMinor > 0 && addOnRows.every((a) => a.priceAed != null);
    rows.push({
      key: "plan",
      label: `${pkg.title} · ${days} days`,
      sub: slotList(pkg.mealSlots, pkg.what),
      amount: formatAedMinor(split ? packageMinor : price.planMinor),
    });
    if (split) {
      for (const a of addOnRows) {
        rows.push({ key: `addon-${a.id}`, label: a.label, sub: `Add-on, ${days} days`, amount: `+ ${formatAed(a.priceAed ?? 0)}` });
      }
    } else if (addOnRows.length) {
      rows[0].sub = `${rows[0].sub} · incl. ${addOnRows.map((a) => a.label.toLowerCase()).join(", ")}`;
    }

    const outside = price.lines.find((l) => l.code === "outside_dubai");
    rows.push(
      outside
        ? { key: "delivery", label: "Delivery", sub: `${b.address.emirate} · outside Dubai`, amount: `+ ${formatAedMinor(outside.amountMinor)}` }
        : { key: "delivery", label: "Delivery", sub: "Dubai · before 10 AM", amount: "Free", tone: "free" },
    );
    const cooler = price.lines.find((l) => l.code === "cooler_bag");
    if (cooler) rows.push({ key: "bag", label: "Cooler bag", sub: "Insulated, yours to keep", amount: `+ ${formatAedMinor(cooler.amountMinor)}` });
    for (const l of price.lines.filter((x) => x.code !== "plan" && x.code !== "outside_dubai" && x.code !== "cooler_bag")) {
      const discount = l.amountMinor < 0;
      rows.push({
        key: l.code,
        label: l.label,
        sub: l.code === "coupon" && price.isEstimate && b.couponEstimate.status === "likely" ? b.couponEstimate.note : undefined,
        amount: `${discount ? "− " : "+ "}${formatAedMinor(Math.abs(l.amountMinor))}`,
        tone: discount ? "discount" : undefined,
      });
    }
  }

  const start = shortDate(b.startDate);
  const end = shortDate(b.planEnd);
  const offCount = b.offDays.length;
  rows.push(
    start && end && !b.startOnOffDay
      ? {
          key: "schedule",
          label: "Start date & off days",
          sub: `${start} to ${end}${offCount ? ` · ${offCount} off day${offCount === 1 ? "" : "s"} a week` : ""}`,
          amount: "",
          href: `#${PLAN_IDS.delivery}`,
          hrefLabel: "Change",
        }
      : {
          key: "schedule",
          label: "Start date & off days",
          sub: b.startOnOffDay ? "Start date is an off day" : "Set in step 5",
          amount: "—",
          tone: "pending",
          href: b.startOnOffDay ? `#${PLAN_IDS.delivery}` : undefined,
          hrefLabel: b.startOnOffDay ? "Fix" : undefined,
        },
  );

  const total = price ? formatAedMinor(price.totalMinor) : null;
  const barBits = [goalTitle, ...addOnRows.map((a) => `+ ${a.label.toLowerCase()}`)];
  barBits.push(b.outsideDubai ? `${b.address.emirate} delivery` : "free delivery");

  return {
    goalTitle,
    wedge,
    packageTitle: pkg?.title ?? "",
    nickname: SHOW_SAMPLES && pkg ? SAMPLE_PLAN_PACKAGES.nicknames[pkg.code] ?? null : null,
    packageWhen: pkg?.when ?? "",
    days,
    dish: heroDish(b, data),
    rows,
    total,
    totalNumber: total ? total.replace(/^AED\s*/, "") : null,
    perDay: price?.totalPerDayAed ? formatAed(price.totalPerDayAed) : null,
    isEstimate: price?.isEstimate ?? true,
    barSub: barBits.join(" · "),
  };
}
