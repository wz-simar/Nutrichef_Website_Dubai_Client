"use client";
/**
 * "You're subscribed to …" banner (signed in, active subscription). Same content and actions as the
 * old /plans banner; dismissal is remembered for the tab (PLANS_SUB_BANNER_DISMISSED_KEY in the hook).
 */
import Link from "next/link";
import { cx } from "@/components/nc/cx";
import { ArrowIcon, CloseIcon } from "@/components/nc/icons";
import { formatMinorUnits } from "@/lib/formatCurrency";
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import s from "./SubscriptionBanner.module.css";
import { NS } from "@/lib/redesign/routes";

export function SubscriptionBanner({ b, className }: { b: PlanBuilderState; className?: string }) {
  if (!b.showSubscriptionBanner) return null;
  const sub = b.activeSubscription;
  const billing =
    sub?.amount != null && sub.amount > 0 && typeof sub.currency === "string" && sub.currency.trim()
      ? formatMinorUnits(sub.amount, sub.currency)
      : null;
  return (
    <div className={cx(s.banner, className)} role="status" aria-live="polite">
      <span className={s.icon} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
          <path d="M3.5 10h17M8 3v4M16 3v4M9 14.5l2 2 4-4" />
        </svg>
      </span>
      <div className={s.txt}>
        <p className={s.title}>
          {b.subscribedPlanTitle ? `You're subscribed to ${b.subscribedPlanTitle}.` : "You have an active meal plan subscription."}
        </p>
        <p className={s.sub}>
          {billing ? <>Current plan billing: {billing}. </> : null}
          You can still build and buy another plan below.
        </p>
      </div>
      <Link
        className={cx("nc-btn nc-btn-sm", b.subscribedTemplateId ? "nc-btn-primary" : "nc-btn-secondary", s.cta)}
        href={b.subscribedTemplateId ? `/meal-plans/${b.subscribedTemplateId}` : NS.home}
      >
        {b.subscribedTemplateId ? "View your meal plan" : "Browse meal plans"}
        <ArrowIcon />
      </Link>
      <button type="button" className={s.close} onClick={b.dismissSubscriptionBanner} aria-label="Dismiss subscription notice">
        <CloseIcon />
      </button>
    </div>
  );
}
