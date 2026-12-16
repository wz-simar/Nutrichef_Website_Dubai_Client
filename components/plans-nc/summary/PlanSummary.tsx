"use client";
/**
 * Dark "Your plan" summary card (mockup 07 aside). Used in the desktop aside (`variant="card"`) and
 * inside the mobile bottom sheet (`variant="sheet"`). Prices: live /checkout/quote when signed in,
 * else the package-table estimate (labelled "Estimate").
 */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/nc/cx";
import { ArrowIcon } from "@/components/nc/icons";
import { Plate } from "@/components/nc/Plate";
import { Tbc } from "@/components/nc/Tbc";
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import type { PlanBuilderDishData } from "@/lib/plans-nc/types";
import { focusField, invalidAddressFields } from "./AddressFields";
import { focusPromoField, PLAN_IDS } from "./ids";
import { summaryModel, type SummaryModel } from "./summaryModel";
import s from "./Summary.module.css";

export function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </svg>
  );
}

/** "Continue · AED 1,998" label shared by the card, the bar and the sheet. */
export function continueLabel(b: PlanBuilderState, m: SummaryModel): string {
  if (b.checkoutLoading) return "Processing…";
  // The live quote failed: the figure on screen is not a confirmed price, so the button does not repeat it.
  if (b.quoteError) return "Continue";
  return m.total ? `Continue · ${m.total}` : "Continue";
}

/**
 * Every plan pay button (summary card, sheet, phone bar, step 5): run the hook's checkout and, when it
 * rejects the form, move focus to the field its message is about (address field or start date).
 * `beforeFocus` closes the bottom sheet first so the field is reachable.
 */
export function startCheckout(b: PlanBuilderState, beforeFocus?: () => void): void {
  const address = b.address;
  void b.handleCheckout().then(() =>
    requestAnimationFrame(() => {
      const msg = document.getElementById(PLAN_IDS.formError)?.textContent?.trim();
      if (!msg) return;
      const field = invalidAddressFields(address, msg)[0];
      const id = field ? `plan-${field}` : /start date/i.test(msg) ? "plan-start-date" : null;
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      if (!beforeFocus) return focusField(el);
      beforeFocus();
      window.setTimeout(() => focusField(el), 60);
    }),
  );
}

export function checkoutDisabled(b: PlanBuilderState): boolean {
  return b.paying || b.authLoading || !b.durationKey;
}

export function PlanSummary({
  b,
  dishData,
  variant = "card",
  headingId,
  onNavigate,
}: {
  b: PlanBuilderState;
  dishData: PlanBuilderDishData;
  variant?: "card" | "sheet";
  /** id for the card title (the sheet dialog is labelled by it). */
  headingId?: string;
  /** Called before an in-page jump (promo field, step 5): the sheet closes itself first. */
  onNavigate?: () => void;
}) {
  const m = summaryModel(b, dishData);
  const sheet = variant === "sheet";
  const errId = `plans-summary-${variant}-error`;

  /* Desktop card on a short viewport: the line items scroll inside the card (Summary.module.css) so the
     total and Continue stay on screen; fade the bottom edge while more lines sit below. */
  const linesRef = useRef<HTMLDListElement>(null);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = linesRef.current;
    if (!el || sheet) return;
    const check = () => setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 2);
    check();
    el.addEventListener("scroll", check, { passive: true });
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(check);
    ro?.observe(el);
    window.addEventListener("resize", check);
    return () => {
      el.removeEventListener("scroll", check);
      ro?.disconnect();
      window.removeEventListener("resize", check);
    };
  }, [sheet, m.rows.length]);

  return (
    <div className={cx(s.card, sheet && s.cardSheet, `nc-w-${m.wedge}`)}>
      <div className={s.top}>
        <div>
          <span className={cx("nc-eyebrow", s.eyebrow)}>Your plan</span>
          <h2 className={s.title} id={headingId}>
            {m.goalTitle}
            {m.nickname ? (
              <>
                <br />
                <em>
                  <Tbc>{m.nickname}</Tbc>
                </em>
              </>
            ) : m.packageTitle ? (
              <>
                <br />
                <em>
                  {m.packageTitle}
                  {m.packageWhen ? <span className={s.titleWhen}> · {m.packageWhen}</span> : null}
                </em>
              </>
            ) : null}
          </h2>
        </div>
        {m.dish ? (
          <div className={s.plate} aria-hidden="true">
            <Plate dish={m.dish} alt="" backdrop="bare" fill="100%" sizes="150px" />
          </div>
        ) : null}
      </div>

      <dl ref={linesRef} className={cx(s.lines, more && s.linesMore)}>
        {m.rows.map((r) => (
          <div key={r.key} className={cx(s.line, r.tone === "pending" && s.linePending)}>
            <dt>
              <b>{r.label}</b>
              {r.sub ? <span>{r.sub}</span> : null}
            </dt>
            <dd className={cx(r.tone === "free" && s.free, r.tone === "discount" && s.discount)}>
              {r.amount}
              {r.href && r.hrefLabel ? (
                <a className={s.lineLink} href={r.href} onClick={onNavigate}>
                  {r.hrefLabel}
                  <span className="nc-sr-only"> start date and off days</span>
                </a>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>

      <div className={s.total}>
        <span className={s.totalLabel}>
          <b>
            Total
            {m.isEstimate ? <span className={s.estBadge}>Estimate</span> : <span className={cx(s.estBadge, s.liveBadge)}>Live price</span>}
          </b>
          {m.perDay ? <>≈ {m.perDay} / day</> : null}
        </span>
        <span className={s.totalAmt}>
          {m.totalNumber ? (
            <>
              <small>AED</small>
              {m.totalNumber}
            </>
          ) : (
            "—"
          )}
        </span>
      </div>
      <p className={s.status}>
        {/* The "Estimate" badge sits right above: the line only adds what is left to say. */}
        {b.quoteLoading ? "Updating price…" : b.quoteError ? "Price not confirmed yet." : m.isEstimate ? "Final price confirmed at checkout." : "Priced for your address, dates and code."}
      </p>
      {/* Announced once by step 5 (role="alert" there); repeated here so the message sits next to the button. */}
      {b.quoteError ? (
        <p className={s.error} aria-hidden="true" id={errId}>
          {b.quoteError}
        </p>
      ) : null}
      {b.formError ? (
        <p className={s.error} aria-hidden="true">
          {b.formError}
        </p>
      ) : null}

      <button
        type="button"
        className={cx("nc-btn nc-btn-light nc-btn-lg nc-btn-block", s.cta)}
        onClick={() => startCheckout(b, onNavigate)}
        disabled={checkoutDisabled(b)}
        aria-busy={b.checkoutLoading || undefined}
        aria-describedby={b.quoteError ? errId : undefined}
      >
        <span>{continueLabel(b, m)}</span>
        <span className={s.go} aria-hidden="true">
          <ArrowIcon />
        </span>
      </button>

      <p className={s.note}>
        <LockIcon />
        {b.isAuthenticated ? (
          <span>You are signed in. Continue takes you to secure Stripe checkout for the exact total.</span>
        ) : (
          <span>
            No account needed yet. When you continue we confirm your phone with a one-time code, then you pay the exact total.
          </span>
        )}
      </p>
      <button
        type="button"
        className={s.promo}
        onClick={() => {
          onNavigate?.();
          // Let a closing sheet release focus first.
          window.setTimeout(focusPromoField, onNavigate ? 60 : 0);
        }}
      >
        {b.appliedCoupon ? `Promo ${b.appliedCoupon} · change` : "Have a promo code?"}
      </button>

      {/* The price is announced by the page's single live region (PlanBuilder), not here. */}
    </div>
  );
}
