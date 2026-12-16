"use client";
/**
 * All state and effects of the /plans builder (formerly inside app/plans/page.tsx), with the
 * product decisions applied:
 *   - no forced login: signed-out visitors build a plan and see a local ESTIMATE;
 *   - /menu/plans, /checkout/quote, /checkout/session and /payment/subscription run only when
 *     signed in, with exactly the old payloads;
 *   - Continue / Buy trial while signed out saves the selection (sessionStorage) and goes to
 *     /auth/login?redirect=…; back on /plans the selection is restored;
 *   - the goal is pickable (6 tiles + "More programmes").
 * UI components render from the returned object only; they never call the API themselves.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useTenant } from "@/contexts/TenantContext";
import { TRIAL_PLAN, resolveTrialTemplateId } from "@/lib/trialPlan";
import { isPlanDurationDayKey, type PlanDurationDayKey } from "@/lib/mealPlanDurationTiers";
import {
  getPackagesForFamily,
  isPackageCode,
  mealSlotsForPackage,
  packageAllowsPmAddOn,
  resolvePackageFamily,
  soupAddOnAed,
  type PackageAddOn,
  type PackageCode,
  type PackageFamily,
  type PriceComparePair,
} from "@/lib/nutrichefPackages";
import { mainMealCount } from "@/lib/redesign/pricing";
import { GOAL_OPTIONS } from "@/lib/registerApiMapping";
import {
  apiErrorMessage,
  formatLongDate,
  incompleteAddressMessage,
  lastDeliveryDate,
  loadSavedAddress,
  saveAddress,
  tomorrowInput,
  weekdayOf,
  EMPTY_ADDRESS,
  type BagType,
  type DeliveryAddressDraft,
  type MealSlotId,
  type QuoteResponse,
} from "@/lib/orderDraft";
import {
  ADD_ON_LABELS,
  addOnPriceAed,
  buildPriceCompareNc,
  estimatePlan,
  estimateTrialMinor,
  formatAed,
  formatAedMinor,
  lengthPrices,
  packageEnergySplit,
  packageFromPerDayAed,
  packageSummaryParts,
  type CouponEstimate,
  type PlanEstimate,
} from "./estimate";
import {
  DEFAULT_GOAL,
  PLAN_GOALS,
  familyForGoal,
  goalDef,
  goalIdForProfileGoal,
  goalIdForTemplate,
  moreProgrammes,
  parseGoalParam,
  programmeFromTemplate,
  resolveProgrammeTemplateId,
  templateIdForGoal,
  toProgrammes,
  FALLBACK_PROGRAMMES,
} from "./goals";
import {
  PLANS_SUB_BANNER_DISMISSED_KEY,
  clearPlanSelection,
  loadPlanSelection,
  loginHref,
  savePlanSelection,
} from "./persistence";
import type {
  AddOnOption,
  BackendPlan,
  CatalogueTemplate,
  GoalId,
  GoalOption,
  LengthOption,
  PackageOption,
  PersistedSelection,
  PriceView,
  Programme,
} from "./types";

/* ---------- subscription helpers (unchanged from the old page) ---------------------------- */

interface SubscriptionTemplateRef {
  _id: string;
  title?: string;
  goalType?: string;
  dietType?: string;
}

export interface ActiveSubscriptionPayload {
  _id?: string;
  status?: string;
  templateId?: string | SubscriptionTemplateRef;
  amount?: number;
  currency?: string;
  type?: string;
}

function resolveSubscribedTemplateId(data: ActiveSubscriptionPayload | null): string | null {
  if (!data?.templateId) return null;
  const t = data.templateId;
  if (typeof t === "string" && t.trim()) return t.trim();
  if (typeof t === "object" && t != null && typeof t._id === "string" && t._id.trim()) return t._id.trim();
  return null;
}

function resolveSubscriptionPlanTitle(data: ActiveSubscriptionPayload | null): string | null {
  const t = data?.templateId;
  if (t && typeof t === "object" && typeof t.title === "string" && t.title.trim()) return t.title.trim();
  return null;
}

function isActiveSubscriptionStatus(status: string | undefined): boolean {
  return typeof status === "string" && status.trim().toLowerCase() === "active";
}

/* ---------- types ------------------------------------------------------------------------- */

type ExplicitProgramme = { id: string; title: string | null; goalApi: string | null };

/** Where the initial goal came from. "pending" = waiting for the auth profile. */
export type SelectionSource = "query" | "saved" | "profile" | "default" | "pending";

export interface UsePlanBuilderOptions {
  /** Public templates from the server wrapper (getProgrammeCatalogue), used while signed out. */
  catalogue?: CatalogueTemplate[];
}

const DEFAULT_PACKAGE: PackageCode = "A";
const DEFAULT_DURATION: PlanDurationDayKey = "20";
/** Sticky header height: deep links land below it. */
const SCROLL_OFFSET = 96;

function scrollToId(id: string, behavior: ScrollBehavior = "auto") {
  const el = document.getElementById(id);
  if (!el) return;
  // Honour a larger CSS scroll-margin-top (the /plans sticky stepper adds to the header height).
  const margin = Math.max(SCROLL_OFFSET, parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - margin, behavior });
}

const NO_TEMPLATES: CatalogueTemplate[] = [];

export function usePlanBuilder({ catalogue = NO_TEMPLATES }: UsePlanBuilderOptions = {}) {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const { currency } = useTenant();

  /* ---- templates ---- */
  const [backendPlans, setBackendPlans] = useState<BackendPlan[]>([]);
  const [plansFetched, setPlansFetched] = useState(false);

  /* ---- selection ---- */
  const [goalId, setGoalIdState] = useState<GoalId | null>(DEFAULT_GOAL);
  const [explicitProgramme, setExplicitProgramme] = useState<ExplicitProgramme | null>(null);
  const [selectionSource, setSelectionSource] = useState<SelectionSource>("pending");
  const [initDone, setInitDone] = useState(false);
  const [touched, setTouched] = useState(false);
  const [packageCode, setPackageCodeState] = useState<PackageCode>(DEFAULT_PACKAGE);
  const [addOns, setAddOns] = useState<PackageAddOn[]>([]);
  const [selectedCycle, setSelectedCycle] = useState<string>(DEFAULT_DURATION);
  // Dates start empty and are set on the client (init effect), so SSR and hydration agree.
  const [minStartDate, setMinStartDate] = useState("");
  const [startDate, setStartDateState] = useState("");
  const [offDays, setOffDays] = useState<number[]>([]);
  const [address, setAddress] = useState<DeliveryAddressDraft>(EMPTY_ADDRESS);
  const [bagType, setBagTypeState] = useState<BagType>("paper");
  const [couponInput, setCouponInputState] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");

  /* ---- server pricing ---- */
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  /* ---- trial ---- */
  const [trialCheckoutLoading, setTrialCheckoutLoading] = useState(false);
  const [trialDate, setTrialDateState] = useState("");
  const [trialQuote, setTrialQuote] = useState<QuoteResponse | null>(null);
  const [trialError, setTrialError] = useState<string | null>(null);

  /* ---- subscription + preview ---- */
  const [activeSubscription, setActiveSubscription] = useState<ActiveSubscriptionPayload | null>(null);
  const [subscriptionFetched, setSubscriptionFetched] = useState(false);
  const [subscriptionBannerDismissed, setSubscriptionBannerDismissed] = useState(false);
  const [previewPlanId, setPreviewPlanId] = useState<string | null>(null);

  /* ---- login round trip ---- */
  const savedRef = useRef<PersistedSelection | null>(null);
  const [resumedIntent, setResumedIntent] = useState<"checkout" | "trial" | null>(null);
  const [deliveriesPerWeekHint, setDeliveriesPerWeekHint] = useState<number | null>(null);
  const payLock = useRef(false);
  /** When Continue / Buy trial saved the selection with an intent (on the way to login). */
  const intentSavedAt = useRef(0);

  /* ================= init: saved selection, ?goal= / ?plan= / ?days=, saved address ========== */
  useEffect(() => {
    const saved = loadPlanSelection();
    savedRef.current = saved;
    const q = new URLSearchParams(window.location.search);
    const goalParam = parseGoalParam(q.get("goal"));
    const planParam = (q.get("plan") ?? "").trim().toUpperCase();
    const daysParam = (q.get("days") ?? "").trim();
    const perWeek = Number(q.get("perWeek"));
    const tomorrow = tomorrowInput();
    setMinStartDate(tomorrow);
    setStartDateState(tomorrow);
    setTrialDateState(tomorrow);

    // Address: last saved (localStorage), unless this tab's saved selection has one.
    const savedAddr = saved?.address;
    const hasSavedAddr = Boolean(
      savedAddr && (savedAddr.line1 || savedAddr.area || savedAddr.building || savedAddr.postalCode || savedAddr.emirate !== "Dubai"),
    );
    setAddress(hasSavedAddr && savedAddr ? savedAddr : loadSavedAddress());

    if (saved) {
      setAddOns(saved.addOns);
      setStartDateState(saved.startDate);
      setOffDays(saved.offDays);
      setBagTypeState(saved.bagType);
      setAppliedCoupon(saved.couponCode);
      setCouponInputState(saved.couponInput);
      setTrialDateState(saved.trialDate);
    }

    let source: SelectionSource = "pending";
    if (goalParam) {
      source = "query";
      if (goalParam.kind === "goal") {
        setGoalIdState(goalParam.goalId);
        setExplicitProgramme(null);
      } else {
        setGoalIdState(null);
        setExplicitProgramme({ id: "", title: null, goalApi: goalParam.goalApi });
      }
      if (isPackageCode(planParam)) setPackageCodeState(planParam);
      else if (saved) setPackageCodeState(saved.packageCode);
      if (isPlanDurationDayKey(daysParam)) setSelectedCycle(daysParam);
      else if (saved) setSelectedCycle(saved.durationKey);
      if (Number.isInteger(perWeek) && perWeek >= 1 && perWeek <= 7) setDeliveriesPerWeekHint(perWeek);
    } else if (saved) {
      source = "saved";
      setGoalIdState(saved.goalId ?? (saved.programmeId ? null : DEFAULT_GOAL));
      setExplicitProgramme(
        saved.programmeId || saved.programmeGoalApi
          ? { id: saved.programmeId ?? "", title: saved.programmeTitle, goalApi: saved.programmeGoalApi }
          : null,
      );
      setPackageCodeState(saved.packageCode);
      setSelectedCycle(saved.durationKey);
    } else {
      if (isPackageCode(planParam)) setPackageCodeState(planParam);
      if (isPlanDurationDayKey(daysParam)) setSelectedCycle(daysParam);
    }
    setSelectionSource(source);
    setInitDone(true);
  }, []);

  /* ================= profile goal (old behaviour: programme from registration questions) ===== */
  useEffect(() => {
    if (!initDone || authLoading || touched) return;
    if (selectionSource !== "pending" && selectionSource !== "profile") return;
    const g = user?.goal?.trim();
    if (!g) {
      if (selectionSource === "pending") setSelectionSource("default");
      return;
    }
    const tile = goalIdForProfileGoal(g);
    if (tile) {
      setGoalIdState(tile);
      setExplicitProgramme(null);
    } else {
      setGoalIdState(null);
      setExplicitProgramme({ id: "", title: null, goalApi: g });
    }
    setSelectionSource("profile");
  }, [initDone, authLoading, touched, selectionSource, user?.goal]);

  /* ================= signed-in data ========================================================= */
  const fetchPlans = useCallback(async () => {
    try {
      const res = await api.get<BackendPlan[]>("/menu/plans");
      const plans = Array.isArray(res.data) ? res.data : [];
      setBackendPlans(plans);
    } catch {
      setBackendPlans([]);
    } finally {
      setPlansFetched(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) void fetchPlans();
  }, [isAuthenticated, fetchPlans]);

  useEffect(() => {
    if (typeof sessionStorage === "undefined") return;
    if (sessionStorage.getItem(PLANS_SUB_BANNER_DISMISSED_KEY) === "1") setSubscriptionBannerDismissed(true);
  }, []);

  const fetchSubscription = useCallback(async () => {
    try {
      const res = await api.get<ActiveSubscriptionPayload>("/payment/subscription");
      const data = res.data;
      setActiveSubscription(data && isActiveSubscriptionStatus(data.status) ? data : null);
    } catch {
      setActiveSubscription(null);
    } finally {
      setSubscriptionFetched(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) void fetchSubscription();
  }, [isAuthenticated, fetchSubscription]);

  const dismissSubscriptionBanner = useCallback(() => {
    setSubscriptionBannerDismissed(true);
    if (typeof sessionStorage !== "undefined") sessionStorage.setItem(PLANS_SUB_BANNER_DISMISSED_KEY, "1");
  }, []);

  /* ================= programme resolution =================================================== */
  const usingBackendPlans = isAuthenticated && backendPlans.length > 0;
  const templates: (BackendPlan | CatalogueTemplate)[] = usingBackendPlans ? backendPlans : catalogue;
  const programmes: Programme[] = useMemo(
    () => (templates.length ? toProgrammes(templates) : FALLBACK_PROGRAMMES),
    [templates],
  );

  /**
   * programmeId: the template the quote / checkout payloads use. Like the old page
   * (resolvePlanIdForGoal on user.goal), it can be a template the list hides: the 2nd PCOS
   * template ("hormonal_balance") or Endometriosis. programmeRowId: the visible row that stands
   * for it (the kept "PCOS / Hormonal health" row, or the programme itself).
   */
  const { programmeId, programmeRowId } = useMemo((): { programmeId: string | null; programmeRowId: string | null } => {
    const visible = new Set(programmes.map((p) => p.id));
    const rowFor = (id: string | null): string | null => {
      if (!id || !templates.length || visible.has(id)) return id;
      const t = templates.find((x) => x._id === id);
      if (t && /pcod|pcos|hormonal/i.test(`${t.title} ${t.goalType ?? ""}`)) {
        return programmes.find((p) => p.title === "PCOS / Hormonal health")?.id ?? id;
      }
      return id;
    };
    if (explicitProgramme) {
      if (!templates.length) {
        const id = explicitProgramme.id || null;
        return { programmeId: id, programmeRowId: id };
      }
      const id = resolveProgrammeTemplateId(explicitProgramme, templates);
      if (id) return { programmeId: id, programmeRowId: rowFor(id) };
    }
    if (!templates.length) return { programmeId: null, programmeRowId: null };
    const fromGoal = templateIdForGoal(goalId ?? DEFAULT_GOAL, templates);
    const id = fromGoal && visible.has(fromGoal) ? fromGoal : rowFor(fromGoal) ?? programmes[0]?.id ?? null;
    return { programmeId: id, programmeRowId: id };
  }, [explicitProgramme, goalId, templates, programmes]);

  const selectedTemplate = templates.find((t) => t._id === programmeId) ?? null;
  const hiddenProgramme: Programme | null = useMemo(() => {
    if (!programmeId || !selectedTemplate || programmes.some((p) => p.id === programmeId)) return null;
    // A hidden template (old page: selected from the profile goal, never listed). Show it under the
    // title of the row that stands for it, else its own title.
    const row = programmeRowId && programmeRowId !== programmeId ? programmes.find((p) => p.id === programmeRowId) : null;
    return row ? { ...row, id: programmeId } : programmeFromTemplate(selectedTemplate);
  }, [programmeId, programmeRowId, selectedTemplate, programmes]);
  const selectedProgramme: Programme | null =
    programmes.find((p) => p.id === programmeId) ??
    hiddenProgramme ??
    (explicitProgramme && !templates.length
      ? FALLBACK_PROGRAMMES.find((p) => p.id === explicitProgramme.id) ?? null
      : null);

  /** Tile to highlight: the goal itself, or the tile whose template the explicit programme is. */
  const activeGoalId: GoalId | null = explicitProgramme
    ? programmeId && templates.length
      ? goalIdForTemplate(programmeId, templates)
      : null
    : goalId ?? DEFAULT_GOAL;

  const packageFamily: PackageFamily = selectedTemplate
    ? resolvePackageFamily({
        title: selectedTemplate.title,
        goalType: selectedTemplate.goalType,
        dietType: selectedTemplate.dietType,
      })
    : selectedProgramme
      ? resolvePackageFamily({ title: selectedProgramme.title })
      : familyForGoal(activeGoalId ?? DEFAULT_GOAL);

  const packageDefs = getPackagesForFamily(packageFamily);
  const selectedPackage = packageDefs.find((p) => p.code === packageCode) ?? packageDefs[0];
  const mealSlots = useMemo(
    () => mealSlotsForPackage(packageFamily, packageCode, addOns) as MealSlotId[],
    [packageFamily, packageCode, addOns],
  );
  const soupAvailable = soupAddOnAed(packageFamily) != null;
  const pmAvailable = packageAllowsPmAddOn(packageCode);

  // Drop add-ons that the new package / family cannot sell (old page effect).
  useEffect(() => {
    setAddOns((prev) => {
      const next = prev.filter((a) => {
        if (a === "pm_meal") return packageAllowsPmAddOn(packageCode);
        if (a === "soup") return soupAddOnAed(packageFamily) != null;
        return false;
      });
      return next.length === prev.length ? prev : next;
    });
  }, [packageCode, packageFamily]);

  /* ================= lengths (old buildPackageCycles, AED) ================================== */
  const lengthRows = useMemo(() => lengthPrices(packageFamily, packageCode, addOns), [packageFamily, packageCode, addOns]);

  useEffect(() => {
    if (lengthRows.length > 0 && !lengthRows.find((r) => r.key === selectedCycle)) setSelectedCycle(lengthRows[0].key);
  }, [lengthRows, selectedCycle]);

  const currentLength = lengthRows.find((r) => r.key === selectedCycle) ?? null;
  const isBackendPlan = isAuthenticated && backendPlans.some((p) => p._id === programmeId);
  const durationDays = isPlanDurationDayKey(selectedCycle) ? Number(selectedCycle) : null;
  const startWeekday = weekdayOf(startDate);
  const startOnOffDay = startWeekday != null && offDays.includes(startWeekday);
  const planEnd = durationDays ? lastDeliveryDate(startDate, durationDays, offDays) : null;
  const outsideDubai = address.emirate !== "Dubai";

  /* ================= live quote (signed in; payload identical to the old page) ============== */
  useEffect(() => {
    if (!isAuthenticated || !isBackendPlan || !durationDays || !packageCode || !startDate || startOnOffDay) {
      setQuote(null);
      setQuoteError(null);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setQuoteLoading(true);
      try {
        const res = await api.post<QuoteResponse>("/checkout/quote", {
          templateId: programmeId,
          durationDays,
          mealSlots,
          packageCode,
          ...(addOns.length ? { addOns } : {}),
          startDate,
          offDays,
          address: { emirate: address.emirate },
          bagType,
          ...(appliedCoupon ? { couponCode: appliedCoupon } : {}),
        });
        if (!cancelled) {
          setQuote(res.data);
          setQuoteError(null);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setQuote(null);
          setQuoteError(apiErrorMessage(err, "Could not price this plan"));
        }
      } finally {
        if (!cancelled) setQuoteLoading(false);
      }
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    isAuthenticated,
    isBackendPlan,
    programmeId,
    durationDays,
    mealSlots,
    packageCode,
    addOns,
    startDate,
    startOnOffDay,
    offDays,
    address.emirate,
    bagType,
    appliedCoupon,
  ]);

  useEffect(() => {
    const templateId = resolveTrialTemplateId(backendPlans, programmeId);
    if (!isAuthenticated || !templateId) {
      setTrialQuote(null);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const res = await api.post<QuoteResponse>("/checkout/quote", {
          planType: "trial",
          templateId,
          address: { emirate: address.emirate },
        });
        if (!cancelled) setTrialQuote(res.data);
      } catch {
        if (!cancelled) setTrialQuote(null);
      }
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isAuthenticated, backendPlans, programmeId, address.emirate]);

  /* ================= persistence ============================================================ */
  const snapshot = useCallback(
    (intent: PersistedSelection["intent"]): Omit<PersistedSelection, "v" | "savedAt"> => ({
      intent,
      goalId: explicitProgramme ? activeGoalId : goalId,
      programmeId: explicitProgramme ? programmeId ?? (explicitProgramme.id || null) : null,
      programmeTitle: explicitProgramme ? selectedProgramme?.title ?? explicitProgramme.title : null,
      programmeGoalApi: explicitProgramme ? explicitProgramme.goalApi ?? selectedProgramme?.goalApi ?? null : null,
      packageCode,
      durationKey: isPlanDurationDayKey(selectedCycle) ? selectedCycle : DEFAULT_DURATION,
      addOns,
      startDate,
      offDays,
      bagType,
      couponCode: appliedCoupon,
      couponInput,
      address,
      trialDate,
    }),
    [
      explicitProgramme,
      activeGoalId,
      goalId,
      programmeId,
      selectedProgramme,
      packageCode,
      selectedCycle,
      addOns,
      startDate,
      offDays,
      bagType,
      appliedCoupon,
      couponInput,
      address,
      trialDate,
    ],
  );

  // Autosave once the visitor has touched the builder (refresh / header login keep the plan).
  useEffect(() => {
    if (!touched) return;
    const id = window.setTimeout(() => {
      // A pending autosave must not overwrite the "checkout" / "trial" save made on the way to login.
      if (Date.now() - intentSavedAt.current < 5000) return;
      savePlanSelection(snapshot("auto"));
    }, 250);
    return () => window.clearTimeout(id);
  }, [touched, snapshot]);

  // Back from login: the saved selection did its job.
  useEffect(() => {
    if (!initDone || authLoading || !isAuthenticated) return;
    const saved = savedRef.current;
    if (!saved) return;
    savedRef.current = null;
    if (saved.intent !== "auto") setResumedIntent(saved.intent);
    clearPlanSelection();
  }, [initDone, authLoading, isAuthenticated]);

  /* ================= setters (each marks the builder as touched) ============================ */
  const touch = useCallback(() => setTouched(true), []);

  const selectGoal = useCallback(
    (id: GoalId) => {
      touch();
      setGoalIdState(id);
      setExplicitProgramme(null);
      setFormError(null);
    },
    [touch],
  );

  const selectProgramme = useCallback(
    (id: string) => {
      touch();
      const p = programmes.find((x) => x.id === id);
      const tile = templates.length ? goalIdForTemplate(id, templates) : null;
      if (tile && templateIdForGoal(tile, templates) === id) {
        setGoalIdState(tile);
        setExplicitProgramme(null);
      } else {
        setGoalIdState(null);
        setExplicitProgramme({ id, title: p?.title ?? null, goalApi: p?.goalApi ?? null });
      }
      setFormError(null);
    },
    [touch, programmes, templates],
  );

  const setPackageCode = useCallback(
    (code: PackageCode) => {
      touch();
      setPackageCodeState(code);
    },
    [touch],
  );

  const setDurationKey = useCallback(
    (key: PlanDurationDayKey) => {
      touch();
      setSelectedCycle(key);
    },
    [touch],
  );

  const toggleAddOn = useCallback(
    (addOn: PackageAddOn) => {
      touch();
      setAddOns((prev) => (prev.includes(addOn) ? prev.filter((a) => a !== addOn) : [...prev, addOn]));
    },
    [touch],
  );

  const setStartDate = useCallback(
    (value: string) => {
      touch();
      setStartDateState(value);
    },
    [touch],
  );

  const toggleOffDay = useCallback(
    (day: number) => {
      touch();
      setOffDays((prev) => {
        if (prev.includes(day)) return prev.filter((d) => d !== day);
        if (prev.length >= 6) return prev;
        return [...prev, day].sort((a, b) => a - b);
      });
    },
    [touch],
  );

  const updateAddress = useCallback(
    (patch: Partial<DeliveryAddressDraft>) => {
      touch();
      setAddress((prev) => ({ ...prev, ...patch }));
      setTrialError(null);
    },
    [touch],
  );

  const setBagType = useCallback(
    (b: BagType) => {
      touch();
      setBagTypeState(b);
    },
    [touch],
  );

  const setCouponInput = useCallback(
    (v: string) => {
      touch();
      setCouponInputState(v);
    },
    [touch],
  );

  const applyCoupon = useCallback(() => {
    touch();
    setAppliedCoupon(couponInput.trim().toUpperCase());
  }, [touch, couponInput]);

  const removeCoupon = useCallback(() => {
    touch();
    setAppliedCoupon("");
    setCouponInputState("");
  }, [touch]);

  const setTrialDate = useCallback(
    (v: string) => {
      touch();
      setTrialDateState(v);
      setTrialError(null);
    },
    [touch],
  );

  /* ================= pricing views ========================================================== */
  const planTitleForLabel = selectedTemplate?.title ?? selectedProgramme?.title ?? goalDef(activeGoalId ?? DEFAULT_GOAL).label;

  const estimate: PlanEstimate | null = useMemo(
    () =>
      durationDays
        ? estimatePlan({
            family: packageFamily,
            packageCode,
            durationDays,
            addOns,
            emirate: address.emirate,
            bagType,
            couponCode: appliedCoupon,
            planTitle: planTitleForLabel,
          })
        : null,
    [durationDays, packageFamily, packageCode, addOns, address.emirate, bagType, appliedCoupon, planTitleForLabel],
  );

  const couponAccepted = Boolean(quote?.couponCode && appliedCoupon && quote.couponCode === appliedCoupon);
  const couponEstimate: CouponEstimate = estimate?.coupon ?? { status: "none" };

  /** Old page: plan line from the quote, else the selected length's package total. */
  const planMinorForCompare = quote?.lines.find((l) => l.code === "plan")?.amountMinor ?? currentLength?.amountMinor ?? 0;
  const priceCompare: PriceComparePair | null =
    durationDays && planMinorForCompare > 0 ? buildPriceCompareNc(planMinorForCompare / 100, durationDays) : null;

  const price: PriceView | null = useMemo(() => {
    if (!durationDays) return null;
    if (quote) {
      const planLine = quote.lines.find((l) => l.code === "plan")?.amountMinor ?? 0;
      return {
        source: "quote",
        isEstimate: false,
        lines: quote.lines,
        planMinor: planLine,
        totalMinor: quote.totalMinor,
        planPerDayAed: planLine ? Math.round(planLine / 100 / durationDays) : null,
        totalPerDayAed: Math.round(quote.totalMinor / 100 / durationDays),
        currency: quote.currency || "aed",
      };
    }
    if (!estimate) return null;
    return {
      source: "estimate",
      isEstimate: true,
      lines: estimate.lines,
      planMinor: estimate.planMinor,
      totalMinor: estimate.totalMinor,
      planPerDayAed: estimate.planPerDayAed,
      totalPerDayAed: estimate.totalPerDayAed,
      currency: "aed",
    };
  }, [durationDays, quote, estimate]);

  /** Short sentence for an aria-live region (changes only when the price changes). */
  const priceAnnouncement = price
    ? `${price.isEstimate ? "Estimated total" : "Total"} ${formatAedMinor(price.totalMinor)}${
        price.totalPerDayAed ? `, about ${formatAed(price.totalPerDayAed)} a day` : ""
      }.`
    : "";

  /* ================= options for the UI ===================================================== */
  const goals: GoalOption[] = PLAN_GOALS.map((g) => {
    const templateId = templates.length ? templateIdForGoal(g.id, templates) : null;
    const t = templateId ? templates.find((x) => x._id === templateId) : null;
    const kcal = t ? ("kcal" in t ? t.kcal : programmes.find((p) => p.id === t._id)?.kcal ?? null) : null;
    return {
      id: g.id,
      label: g.label,
      tagline: g.tagline,
      desc: g.desc,
      api: g.api,
      wedge: g.wedge,
      family: g.family,
      templateId,
      kcal,
      selected: activeGoalId === g.id,
    };
  });

  const more: Programme[] = useMemo(() => {
    const list = moreProgrammes(programmes, templates);
    // A hidden template selected from the profile goal (e.g. Endometriosis) is listed while selected.
    return hiddenProgramme && programmeRowId === programmeId ? [...list, hiddenProgramme] : list;
  }, [programmes, templates, hiddenProgramme, programmeRowId, programmeId]);

  const packages: PackageOption[] = packageDefs.map((pkg) => {
    const parts = packageSummaryParts(pkg);
    const atLen = durationDays ? lengthPrices(packageFamily, pkg.code, addOns).find((r) => r.days === durationDays) : null;
    return {
      code: pkg.code,
      title: pkg.title,
      summary: pkg.summary,
      what: parts.what,
      when: parts.when,
      mealSlots: pkg.mealSlots,
      mainMeals: mainMealCount(pkg),
      macros: pkg.macros,
      energySplit: packageEnergySplit(pkg),
      fromPerDayAed: packageFromPerDayAed(packageFamily, pkg.code),
      perDayAtLengthAed: atLen ? atLen.perDayAed : null,
      selected: pkg.code === packageCode,
    };
  });

  const minPerDay = lengthRows.length ? Math.min(...lengthRows.map((r) => r.totalAed / r.days)) : 0;
  const lengths: LengthOption[] = lengthRows.map((r) => ({
    key: r.key,
    days: r.days,
    title: r.title,
    totalAed: r.totalAed,
    amountMinor: r.amountMinor,
    perDayAed: r.perDayAed,
    priceDisplay: formatAed(r.totalAed),
    lowestPerDay: lengthRows.length > 1 && r.totalAed / r.days === minPerDay,
    selected: r.key === selectedCycle,
  }));

  const addOnOptions: AddOnOption[] = (["pm_meal", "soup"] as const)
    .filter((a) => (a === "pm_meal" ? pmAvailable : soupAvailable))
    .map((a) => ({
      id: a,
      label: ADD_ON_LABELS[a],
      priceAed: durationDays ? addOnPriceAed(a, packageFamily, packageCode, durationDays) : null,
      selected: addOns.includes(a),
    }));

  /* ================= checkout (identical to the old page once signed in) ===================== */
  const handleCheckout = async () => {
    if (payLock.current || authLoading) return;
    if (!isAuthenticated) {
      intentSavedAt.current = Date.now();
      savePlanSelection(snapshot("checkout"));
      router.push(loginHref("/plans"));
      return;
    }

    const cycle = currentLength;
    if (!cycle || cycle.amountMinor <= 0) return;

    const problem = !isBackendPlan
      ? "Please pick a plan above."
      : !packageCode
        ? "Please pick Plan A, B, or C."
        : !durationDays
          ? "Please pick a plan duration."
          : !startDate || startDate < tomorrowInput()
            ? "Choose a start date from tomorrow."
            : startOnOffDay
              ? "Your start date is one of your off days. Pick another date or off day."
              : incompleteAddressMessage(address)
                ? incompleteAddressMessage(address)
                : appliedCoupon && !couponAccepted
                  ? quote?.couponError || "Remove the promo code that did not apply."
                  : null;
    if (problem) {
      setFormError(problem);
      document.getElementById("delivery-details")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setFormError(null);

    payLock.current = true;
    setCheckoutLoading(true);
    try {
      saveAddress(address);
      const res = await api.post<{ url: string; orderId: string }>("/checkout/session", {
        templateId: programmeId,
        currency: currency.toLowerCase(),
        successUrl: `${window.location.origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${window.location.origin}/payment/cancel`,
        planType: "standard",
        durationDays,
        mealSlots,
        packageCode,
        ...(addOns.length ? { addOns } : {}),
        startDate,
        offDays,
        address: {
          emirate: address.emirate,
          area: address.area.trim() || undefined,
          building: address.building.trim(),
          line1: address.line1.trim(),
          postalCode: address.postalCode.trim(),
          landmark: address.landmark.trim() || undefined,
          mapsUrl: address.mapsUrl.trim() || undefined,
        },
        bagType,
        ...(appliedCoupon ? { couponCode: appliedCoupon } : {}),
        customer_creation: "always",
      });

      if (res.data?.url) {
        clearPlanSelection();
        window.location.href = res.data.url;
      }
    } catch (err: unknown) {
      setFormError(apiErrorMessage(err, "Checkout failed. Please try again."));
    } finally {
      payLock.current = false;
      setCheckoutLoading(false);
    }
  };

  const handleTrialCheckout = async () => {
    if (payLock.current || authLoading) return;
    const problem =
      incompleteAddressMessage(address) ||
      (!trialDate || trialDate < tomorrowInput() ? "Choose a delivery date from tomorrow." : null);
    if (problem) {
      setTrialError(problem);
      document.getElementById("trial-delivery")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setTrialError(null);
    saveAddress(address);

    if (!isAuthenticated) {
      intentSavedAt.current = Date.now();
      savePlanSelection(snapshot("trial"));
      router.push(loginHref("/plans#trial"));
      return;
    }

    const templateId = resolveTrialTemplateId(backendPlans, programmeId);
    if (!templateId) {
      setTrialError("Trial checkout is not available yet. Please pick a programme below or try again shortly.");
      return;
    }

    payLock.current = true;
    setTrialCheckoutLoading(true);
    try {
      const res = await api.post<{ url: string; orderId: string }>("/checkout/session", {
        templateId,
        productName: TRIAL_PLAN.productName,
        successUrl: `${window.location.origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${window.location.origin}/payment/cancel`,
        planType: "trial",
        durationDays: 1,
        startDate: trialDate,
        address: {
          emirate: address.emirate,
          area: address.area.trim() || undefined,
          building: address.building.trim(),
          line1: address.line1.trim(),
          postalCode: address.postalCode.trim(),
          landmark: address.landmark.trim() || undefined,
          mapsUrl: address.mapsUrl.trim() || undefined,
        },
        customer_creation: "always",
      });

      if (res.data?.url) {
        clearPlanSelection();
        window.location.href = res.data.url;
      }
    } catch (err: unknown) {
      setTrialError(apiErrorMessage(err, "Trial checkout failed. Please try again."));
    } finally {
      payLock.current = false;
      setTrialCheckoutLoading(false);
    }
  };

  /* ================= deep links (#trial, #delivery-details) + resume after login ============= */
  const selectionReady = initDone && !authLoading;
  const scrolledRef = useRef(false);
  useEffect(() => {
    if (!selectionReady || scrolledRef.current) return;
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const target = hash || (resumedIntent === "checkout" ? "delivery-details" : resumedIntent === "trial" ? "trial" : "");
    if (!target) return;
    scrolledRef.current = true;
    const frame = window.requestAnimationFrame(() => scrollToId(target));
    return () => window.cancelAnimationFrame(frame);
  }, [selectionReady, resumedIntent]);

  /* ================= derived display values ================================================= */
  const trialOutside = address.emirate !== "Dubai";
  const trialEstimate = estimateTrialMinor(address.emirate);
  const trialFeeMinor =
    trialQuote?.lines.find((line) => line.code === "outside_dubai")?.amountMinor ??
    (trialOutside ? trialEstimate.outsideDubaiMinor : 0);
  const trialTotalMinor = trialQuote?.totalMinor ?? TRIAL_PLAN.amountMinor + (trialOutside ? trialFeeMinor : 0);

  const subscribedTemplateId = activeSubscription ? resolveSubscribedTemplateId(activeSubscription) : null;
  const subscribedPlanTitle = activeSubscription ? resolveSubscriptionPlanTitle(activeSubscription) : null;
  const showSubscriptionBanner = Boolean(
    subscriptionFetched &&
      activeSubscription &&
      !subscriptionBannerDismissed &&
      isActiveSubscriptionStatus(activeSubscription.status),
  );

  const profileGoalLabel = GOAL_OPTIONS.find((g) => g.api === user?.goal)?.label ?? null;
  const previewProgramme =
    programmes.find((p) => p.id === previewPlanId) ??
    (selectedProgramme && selectedProgramme.id === previewPlanId ? selectedProgramme : null);

  const scheduleSummary = startOnOffDay
    ? "Your start date is an off day. Choose another start date or off day."
    : planEnd && durationDays
      ? `${durationDays} delivery days, from ${formatLongDate(new Date(`${startDate}T00:00:00Z`))} to ${formatLongDate(planEnd)}.`
      : "";

  return {
    /* auth */
    isAuthenticated,
    authLoading,
    user,
    /** Init done and auth resolved: the selection will not jump any more. */
    selectionReady,
    selectionSource,
    /** "checkout" / "trial" when the visitor just came back from login with a saved selection. */
    resumedIntent,
    /** ?perWeek= from the homepage price check (deliveries a week), for an off-days nudge. */
    deliveriesPerWeekHint,

    /* goal + programme */
    goals,
    activeGoalId,
    selectGoal,
    programmes,
    moreProgrammes: more,
    programmeId,
    /** Visible programme row that stands for programmeId (differs for the hidden 2nd PCOS template). */
    programmeRowId,
    selectedProgramme,
    selectProgramme,
    /** Template list in use: /menu/plans (signed in) or the public catalogue. */
    usingBackendPlans,
    programmesLoading: authLoading || (isAuthenticated && !plansFetched),
    isBackendPlan,
    profileGoalLabel,

    /* package / add-ons / length */
    packageFamily,
    packages,
    packageCode,
    selectedPackage,
    setPackageCode,
    mealSlots,
    mealsPerDay: mealSlots.length,
    addOnOptions,
    addOns,
    toggleAddOn,
    pmAvailable,
    soupAvailable,
    lengths,
    durationKey: selectedCycle,
    durationDays,
    currentLength,
    setDurationKey,

    /* schedule */
    startDate,
    setStartDate,
    /** Earliest start / trial date (tomorrow, local calendar). "" until hydrated. */
    minStartDate,
    offDays,
    toggleOffDay,
    maxOffDays: 6,
    startOnOffDay,
    planEnd,
    scheduleSummary,

    /* address + packaging */
    address,
    updateAddress,
    outsideDubai,
    addressProblem: incompleteAddressMessage(address),
    bagType,
    setBagType,

    /* coupon */
    couponInput,
    setCouponInput,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    couponAccepted,
    couponError: quote?.couponError ?? null,
    couponEstimate,
    /** Old page's coupon status line (signed in): "", "CODE applied.", the error, or "Checking code…". */
    couponStatusText: appliedCoupon && !quoteLoading
      ? couponAccepted
        ? `${appliedCoupon} applied.`
        : quote?.couponError || (quoteError ? "" : isAuthenticated ? "Checking code…" : "")
      : "",

    /* pricing */
    quote,
    quoteLoading,
    quoteError,
    estimate,
    price,
    priceCompare,
    priceAnnouncement,
    currency,

    /* checkout */
    handleCheckout,
    checkoutLoading,
    formError,
    setFormError,
    paying: checkoutLoading || trialCheckoutLoading,

    /* trial */
    trialDate,
    setTrialDate,
    trialError,
    trialQuote,
    trialOutside,
    trialFeeMinor,
    trialTotalMinor,
    trialPriceLabel: formatAedMinor(trialTotalMinor),
    trialIsEstimate: !trialQuote,
    handleTrialCheckout,
    trialCheckoutLoading,

    /* subscription banner */
    activeSubscription,
    showSubscriptionBanner,
    subscribedTemplateId,
    subscribedPlanTitle,
    dismissSubscriptionBanner,

    /* template preview modal */
    previewPlanId,
    previewProgramme,
    openPreview: setPreviewPlanId as (id: string) => void,
    closePreview: () => setPreviewPlanId(null),
    choosePreviewed: () => {
      if (previewPlanId) selectProgramme(previewPlanId);
      setPreviewPlanId(null);
    },
  };
}

export type PlanBuilderState = ReturnType<typeof usePlanBuilder>;
