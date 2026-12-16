"use client";
/**
 * Step 5 "Delivery & pay" (#delivery-details): start date (from tomorrow), weekly off days (max 6,
 * the start date cannot be one), end date, delivery address (fee outside Dubai), bag type, promo
 * code, price comparison and the checkout button. Every rule and message comes from usePlanBuilder;
 * checkout validation scrolls back here and its message is announced here (role="alert").
 */
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "@/components/nc/cx";
import { ArrowIcon, CheckIcon } from "@/components/nc/icons";
import { COOLER_BAG_FEE_AED, OUTSIDE_DUBAI_FEE_AED, WEEKDAYS, type BagType } from "@/lib/orderDraft";
import { PACKAGE_SALE_OF_LIST } from "@/lib/nutrichefPackages";
import {
  deliveriesPerWeekForDays,
  ESTIMATE_NOTE,
  formatAed,
  formatAedMinor,
  WELCOME_COUPON_AED,
  WELCOME_COUPON_CODE,
} from "@/lib/plans-nc/estimate";
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import { StepHead, type StepState } from "./StepperHead";
import { AddressFields, invalidAddressFields } from "./summary/AddressFields";
import { PLAN_IDS } from "./summary/ids";
import { PlanPriceCompare } from "./summary/PlanPriceCompare";
import { checkoutDisabled, LockIcon, startCheckout } from "./summary/PlanSummary";
import f from "./summary/Form.module.css";
import s from "./DeliveryStep.module.css";

const BAGS: { id: BagType; title: string; detail: string }[] = [
  { id: "paper", title: "Paper bag", detail: "Recyclable bag, free" },
  { id: "cooler", title: "Cooler bag", detail: "Insulated bag that keeps meals cold, yours to keep" },
];

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5v.01" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

export function DeliveryStep({
  b,
  state = "idle",
  stepAside,
  className,
}: {
  b: PlanBuilderState;
  /** Header disc state (stepper): "active" while step 5 is in view, "done" never (it is the last step). */
  state?: StepState;
  /** Right-hand header slot; defaults to "Step 5 of 5". */
  stepAside?: ReactNode;
  className?: string;
}) {
  const bagRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const price = b.price;
  const outsideLine = price?.lines.find((l) => l.code === "outside_dubai");
  const outsideFee = outsideLine ? formatAedMinor(outsideLine.amountMinor) : formatAed(OUTSIDE_DUBAI_FEE_AED);
  const coolerLine = price?.lines.find((l) => l.code === "cooler_bag");
  const coolerFee = coolerLine ? formatAedMinor(coolerLine.amountMinor) : formatAed(COOLER_BAG_FEE_AED);
  const offFull = b.offDays.length >= b.maxOffDays;
  const perWeek = b.deliveriesPerWeekHint;
  /* checkout validation: mark the field the message is about (address fields, start date) */
  const badAddress = invalidAddressFields(b.address, b.formError);
  const badStart = b.startOnOffDay || (!badAddress.length && /start date/i.test(b.formError ?? ""));

  const onBagKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const i = BAGS.findIndex((x) => x.id === b.bagType);
    const n = BAGS.length;
    const next =
      e.key === "Home" ? 0 : e.key === "End" ? n - 1 : e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % n : (i - 1 + n) % n;
    b.setBagType(BAGS[next].id);
    bagRefs.current[next]?.focus();
  };

  /* promo status line: live quote wording when signed in, estimate wording when signed out */
  let couponLine: { text: string; tone: "ok" | "err" | "info" } | null = null;
  if (b.isAuthenticated) {
    if (b.couponStatusText) couponLine = { text: b.couponStatusText, tone: b.couponAccepted ? "ok" : b.quoteLoading || /Checking/.test(b.couponStatusText) ? "info" : "err" };
  } else if (b.couponEstimate.status !== "none") {
    const c = b.couponEstimate;
    couponLine =
      c.status === "invalid"
        ? { text: c.reason, tone: "err" }
        : c.status === "likely"
          ? { text: `${c.code} should take ${formatAedMinor(c.discountMinor)} off. ${c.note} We confirm it at checkout.`, tone: "ok" }
          : { text: `${c.code}: ${c.note}`, tone: "info" };
  }

  return (
    <section id={PLAN_IDS.delivery} className={cx(s.blk, className)} aria-labelledby="plans-step5-h">
      <StepHead
        n={5}
        state={state}
        titleId="plans-step5-h"
        title={
          <>
            Delivery <em>&amp; pay</em>
          </>
        }
        sub="Pick your first day and any weekly off days. Off days move your end date, so you still get every day you paid for."
        aside={stepAside}
      />

      <div className={s.card}>
        {/* ---- when ---- */}
        <div className={s.group}>
          <h3 className={s.groupTitle}>When</h3>
          <div className={s.when}>
            <div className={f.field}>
              <label className={f.label} htmlFor="plan-start-date">
                Start date
              </label>
              <input
                id="plan-start-date"
                className={f.input}
                type="date"
                value={b.startDate}
                min={b.minStartDate || undefined}
                onChange={(e) => b.setStartDate(e.target.value)}
                aria-describedby={badStart && b.formError ? `plan-start-hint ${PLAN_IDS.formError}` : "plan-start-hint"}
                aria-invalid={badStart || undefined}
              />
              <span className={f.hint} id="plan-start-hint">
                From tomorrow. Delivered before 10 AM.
              </span>
            </div>
            <fieldset className={s.offDays}>
              <legend className={f.label}>
                Weekly off days <small>(no delivery, up to {b.maxOffDays})</small>
              </legend>
              <div className={s.days}>
                {WEEKDAYS.map((d) => {
                  const checked = b.offDays.includes(d.id);
                  return (
                    <label key={d.id} className={cx(s.day, checked && s.dayOn, !checked && offFull && s.dayOff)}>
                      <input
                        type="checkbox"
                        className={s.visuallyHidden}
                        checked={checked}
                        disabled={!checked && offFull}
                        onChange={() => b.toggleOffDay(d.id)}
                      />
                      {d.short}
                    </label>
                  );
                })}
              </div>
              {perWeek && perWeek < 7 && b.offDays.length !== 7 - perWeek ? (
                <span className={f.hint}>
                  You asked for {perWeek} deliveries a week: pick {7 - perWeek} off day{7 - perWeek === 1 ? "" : "s"}.
                </span>
              ) : null}
            </fieldset>
          </div>
          <p className={cx(s.schedule, b.startOnOffDay && s.scheduleWarn)} aria-live="polite">
            {b.scheduleSummary ? (
              <>
                {b.startOnOffDay ? <AlertIcon /> : <CalendarIcon />}
                <span>{b.scheduleSummary}</span>
              </>
            ) : null}
          </p>
        </div>

        {/* ---- where ---- */}
        <div className={s.group}>
          <h3 className={s.groupTitle}>Where</h3>
          <p className={s.groupSub}>Free delivery in Dubai. Outside Dubai, the delivery charge is added to your total.</p>
          <AddressFields
            idPrefix="plan"
            address={b.address}
            onChange={b.updateAddress}
            invalid={badAddress}
            errorId={PLAN_IDS.formError}
            emirateHint={
              b.outsideDubai ? <span className={f.hintStrong}>Outside Dubai: {outsideFee} delivery is added.</span> : "Free delivery in Dubai."
            }
          />
        </div>

        {/* ---- packaging ---- */}
        <div className={s.group}>
          <h3 className={s.groupTitle} id="plans-bag-h">
            How should we pack it?
          </h3>
          <div className={s.bags} role="radiogroup" aria-labelledby="plans-bag-h" onKeyDown={onBagKey}>
            {BAGS.map((o, i) => {
              const on = b.bagType === o.id;
              return (
                <button
                  key={o.id}
                  ref={(el) => {
                    bagRefs.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  tabIndex={on ? 0 : -1}
                  className={cx(s.bag, on && s.bagOn)}
                  onClick={() => b.setBagType(o.id)}
                >
                  <span className={s.bagTxt}>
                    <b>{o.title}</b>
                    <span>{o.detail}</span>
                  </span>
                  <span className={s.bagPrice}>{o.id === "cooler" ? `+ ${coolerFee}` : "Free"}</span>
                  <span className={s.radio} aria-hidden="true">
                    <CheckIcon />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ---- promo ---- */}
        <div className={s.group}>
          <h3 className={s.groupTitle}>Promo code</h3>
          <div className={s.promoRow}>
            <div className={f.field}>
              <label className="nc-sr-only" htmlFor={PLAN_IDS.promo}>
                Promotion code
              </label>
              <input
                id={PLAN_IDS.promo}
                className={cx(f.input, s.promoInput)}
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="Add promotion code"
                value={b.couponInput}
                onChange={(e) => b.setCouponInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    b.applyCoupon();
                  }
                }}
                aria-describedby={couponLine ? "plan-promo-status" : undefined}
              />
            </div>
            {b.appliedCoupon ? (
              <button type="button" className={cx("nc-btn nc-btn-secondary", s.promoBtn)} onClick={b.removeCoupon}>
                Remove
              </button>
            ) : (
              <button type="button" className={cx("nc-btn nc-btn-dark", s.promoBtn)} onClick={b.applyCoupon} disabled={!b.couponInput.trim()}>
                Apply
              </button>
            )}
          </div>
          <p
            id="plan-promo-status"
            className={cx(s.promoStatus, couponLine?.tone === "ok" && s.ok, couponLine?.tone === "err" && s.err)}
            role="status"
          >
            {couponLine?.text ?? ""}
          </p>
          {b.outsideDubai && !b.appliedCoupon ? (
            <p className={f.hint}>
              First order outside Dubai? Use {WELCOME_COUPON_CODE} for {formatAed(WELCOME_COUPON_AED)} off.
            </p>
          ) : null}
        </div>

        {/* ---- pay ---- */}
        <div className={s.pay}>
          {b.priceCompare ? (
            <div className={s.compare}>
              <PlanPriceCompare compare={b.priceCompare}>
                <p className={s.compareNote}>
                  Struck-through: list price. You pay {Math.round((1 - PACKAGE_SALE_OF_LIST) * 100)}% less. Weekly = one
                  week of {deliveriesPerWeekForDays(b.durationDays ?? 0)} delivery days.
                </p>
              </PlanPriceCompare>
            </div>
          ) : null}
          <div className={s.totalRow}>
            <span className={s.totalLabel}>
              <b>
                {price?.isEstimate ? "Total" : "Payable now"}
                {price?.isEstimate ? <span className={s.est}>Estimate</span> : null}
              </b>
              <span>
                {b.quoteLoading
                  ? "Updating price…"
                  : b.quoteError
                    ? "Price not confirmed yet: see the message below"
                    : price?.isEstimate
                      ? ESTIMATE_NOTE
                      : b.outsideDubai || b.bagType === "cooler"
                        ? "Including delivery and packaging fees"
                        : "Priced for your address, dates and code"}
              </span>
            </span>
            <span className={s.totalAmt}>
              {price ? formatAedMinor(price.totalMinor) : "—"}
              {price?.totalPerDayAed ? <small>≈ {formatAed(price.totalPerDayAed)} / day</small> : null}
            </span>
          </div>

          {b.quoteError ? (
            <p className={f.alert} role="alert" id={PLAN_IDS.quoteError}>
              <AlertIcon />
              {b.quoteError}
            </p>
          ) : null}
          {b.formError ? (
            <p className={f.alert} role="alert" id={PLAN_IDS.formError}>
              <AlertIcon />
              {b.formError}
            </p>
          ) : null}

          <button
            id={PLAN_IDS.pay}
            type="button"
            className={cx("nc-btn nc-btn-primary nc-btn-lg nc-btn-block", s.cta)}
            onClick={() => startCheckout(b)}
            disabled={checkoutDisabled(b)}
            aria-busy={b.checkoutLoading || undefined}
            aria-describedby={[b.quoteError && PLAN_IDS.quoteError, b.formError && PLAN_IDS.formError].filter(Boolean).join(" ") || undefined}
          >
            <span className={s.ctaTxt}>
              {b.checkoutLoading ? (
                "Processing…"
              ) : (
                <>
                  {/* Phones keep it on one line like the sheet: "to payment" is visually hidden there, still read out. */}
                  <span>
                    Continue{b.isAuthenticated ? <span className={s.ctaLong}> to payment</span> : null}
                  </span>
                  {/* no amount while the live quote failed: the figure on screen is not a confirmed price */}
                  {price && !b.quoteError ? (
                    <span>
                      <span className={s.ctaDot}> · </span>
                      <span className={s.ctaAmt}>{formatAedMinor(price.totalMinor)}</span>
                    </span>
                  ) : null}
                </>
              )}
            </span>
            <span className={s.go} aria-hidden="true">
              <ArrowIcon />
            </span>
          </button>
          <p className={s.note}>
            <LockIcon />
            <span>
              {b.isAuthenticated
                ? "You pay on secure Stripe checkout. Your address is saved for next time."
                : "No account needed yet. We confirm your phone with a one-time code, then bring you back here to pay. Your choices are kept."}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
