/**
 * Keeps the plan-builder selection across the login round trip (sessionStorage, this tab only).
 *
 *   savePlanSelection(sel)   — on Continue / Buy trial while signed out (intent "checkout" / "trial"),
 *                              and on every change after the visitor touched the builder ("auto").
 *   loadPlanSelection()      — sanitised copy, or null when missing / stale / malformed.
 *   clearPlanSelection()     — after the selection was restored in a signed-in session, and
 *                              right before redirecting to Stripe.
 *
 * Precedence on /plans load (see usePlanBuilder): saved with intent > ?goal= > saved "auto" >
 * profile goal > Fat Loss.
 */
import { isPlanDurationDayKey } from "@/lib/mealPlanDurationTiers";
import { isPackageCode, type PackageAddOn } from "@/lib/nutrichefPackages";
import {
  EMPTY_ADDRESS,
  UAE_EMIRATES,
  tomorrowInput,
  type DeliveryAddressDraft,
  type Emirate,
} from "@/lib/orderDraft";
import { isGoalId } from "./goals";
import type { PersistedSelection } from "./types";
import { ns } from "@/lib/redesign/routes";

export const PLAN_SELECTION_KEY = "nutrichef_plans_selection_v1";
/** Ignore selections older than this (a login round trip takes minutes). */
export const PLAN_SELECTION_TTL_MS = 6 * 60 * 60 * 1000;
/** Old page's subscription-banner dismissal key (kept). */
export const PLANS_SUB_BANNER_DISMISSED_KEY = "nutrichef_plans_sub_banner_dismissed";

function str(v: unknown, max = 300): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}

export function sanitizeAddress(raw: unknown): DeliveryAddressDraft {
  if (!raw || typeof raw !== "object") return EMPTY_ADDRESS;
  const a = raw as Record<string, unknown>;
  const emirate = UAE_EMIRATES.includes(a.emirate as Emirate) ? (a.emirate as Emirate) : "Dubai";
  return {
    emirate,
    area: str(a.area),
    building: str(a.building),
    line1: str(a.line1),
    postalCode: str(a.postalCode, 40),
    landmark: str(a.landmark),
    mapsUrl: str(a.mapsUrl, 1000),
  };
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** A saved date that is already in the past becomes tomorrow. */
function futureDate(v: unknown): string {
  const t = tomorrowInput();
  return typeof v === "string" && DATE_RE.test(v) && v >= t ? v : t;
}

export function sanitizeSelection(raw: unknown, now = Date.now()): PersistedSelection | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as Record<string, unknown>;
  if (s.v !== 1) return null;
  const savedAt = typeof s.savedAt === "number" ? s.savedAt : 0;
  if (!savedAt || now - savedAt > PLAN_SELECTION_TTL_MS || savedAt > now + 60_000) return null;
  const intent = s.intent === "checkout" || s.intent === "trial" ? s.intent : "auto";
  const packageCode = typeof s.packageCode === "string" && isPackageCode(s.packageCode) ? s.packageCode : "A";
  const durationKey =
    typeof s.durationKey === "string" && isPlanDurationDayKey(s.durationKey) ? s.durationKey : "20";
  const addOns = Array.isArray(s.addOns)
    ? ([...new Set(s.addOns.filter((a): a is PackageAddOn => a === "pm_meal" || a === "soup"))] as PackageAddOn[])
    : [];
  const offDays = Array.isArray(s.offDays)
    ? [...new Set(s.offDays.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6))]
        .sort((a, b) => a - b)
        .slice(0, 6)
    : [];
  const couponCode = str(s.couponCode, 40).trim().toUpperCase();
  return {
    v: 1,
    savedAt,
    intent,
    goalId: isGoalId(s.goalId) ? s.goalId : null,
    programmeId: str(s.programmeId, 64) || null,
    programmeTitle: str(s.programmeTitle, 120) || null,
    programmeGoalApi: str(s.programmeGoalApi, 40) || null,
    packageCode,
    durationKey,
    addOns,
    startDate: futureDate(s.startDate),
    offDays,
    bagType: s.bagType === "cooler" ? "cooler" : "paper",
    couponCode,
    couponInput: str(s.couponInput, 40) || couponCode,
    address: sanitizeAddress(s.address),
    trialDate: futureDate(s.trialDate),
  };
}

export function savePlanSelection(sel: Omit<PersistedSelection, "v" | "savedAt">): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    const value: PersistedSelection = { ...sel, v: 1, savedAt: Date.now() };
    sessionStorage.setItem(PLAN_SELECTION_KEY, JSON.stringify(value));
  } catch {
    /* storage full or blocked */
  }
}

export function loadPlanSelection(): PersistedSelection | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(PLAN_SELECTION_KEY);
    return raw ? sanitizeSelection(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function clearPlanSelection(): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.removeItem(PLAN_SELECTION_KEY);
  } catch {
    /* ignore */
  }
}

/** Login URL that brings the visitor back to the plan builder (ns() path + hash encoded as one param). */
export function loginHref(returnTo: "/plans" | "/plans#trial" | "/plans#delivery-details"): string {
  return `/auth/login?redirect=${encodeURIComponent(ns(returnTo))}`;
}
