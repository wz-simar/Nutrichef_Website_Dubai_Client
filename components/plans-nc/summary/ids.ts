/**
 * Element ids the /plans builder relies on. `trial`, `trial-delivery` and `delivery-details` are
 * deep-link targets (login round trip, #trial links, validation scrolls in usePlanBuilder): keep them.
 */
export const PLAN_IDS = {
  /** Taste Trial panel (deep link /plans#trial, resume after login with intent "trial"). */
  trial: "trial",
  /** Trial date + address block (trial validation scrolls here). */
  trialDelivery: "trial-delivery",
  /** Step 5 "Delivery & pay" (checkout validation scrolls here; resume with intent "checkout"). */
  delivery: "delivery-details",
  /** Promo code input in step 5 ("Have a promo code?" focuses it). */
  promo: "plan-promo-code",
  /** Step 5's own checkout button (the mobile bar steps aside while it is on screen). */
  pay: "plan-pay",
  /** Trial buy button (the mobile bar steps aside while it is on screen). */
  trialBuy: "trial-buy",
  /** Step 5 checkout validation / API message (role="alert"); invalid fields point to it. */
  formError: "plan-form-error",
  /** Step 5 live-quote error (role="alert"). */
  quoteError: "plan-quote-error",
  /** Taste Trial validation / API message (role="alert"). */
  trialError: "trial-error",
} as const;

/** Scroll to the promo field in step 5 and focus it. */
export function focusPromoField(): void {
  const el = document.getElementById(PLAN_IDS.promo) as HTMLInputElement | null;
  if (!el) return;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  el.focus({ preventScroll: true });
}
