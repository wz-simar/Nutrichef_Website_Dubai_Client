"use client";
/**
 * Taste Trial panel (#trial): one day, fixed AED 99 SKU (lib/trialPlan.ts), its own delivery date,
 * the shared address draft and its own Stripe checkout (usePlanBuilder.handleTrialCheckout).
 * Signed out, "Buy trial" validates the date + address, saves the selection and goes to login;
 * the visitor comes back here (#trial).
 */
import { cx } from "@/components/nc/cx";
import { ArrowIcon, CheckIcon } from "@/components/nc/icons";
import { Plate } from "@/components/nc/Plate";
import { formatAedMinor } from "@/lib/plans-nc/estimate";
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import type { PlanBuilderDishData } from "@/lib/plans-nc/types";
import { TRIAL_PLAN } from "@/lib/trialPlan";
import { AddressFields, focusField, focusFirstInvalidAddressField, invalidAddressFields } from "./AddressFields";
import { PLAN_IDS } from "./ids";
import { LockIcon } from "./PlanSummary";
import f from "./Form.module.css";
import s from "./TrialPanel.module.css";

const INCLUDES = TRIAL_PLAN.includes;
const TRIAL_ERROR_ID = PLAN_IDS.trialError;

export function TrialPanel({ b, dishData, className }: { b: PlanBuilderState; dishData?: PlanBuilderDishData; className?: string }) {
  const goal = b.activeGoalId ?? "balanced";
  const day = dishData?.dayPreviews[goal]?.B ?? dishData?.dayPreviews[goal]?.A;
  const plates = (day?.slots ?? []).filter((x) => x.slot !== "detox").slice(0, 2).map((x) => x.dish);
  const feeLabel = formatAedMinor(b.trialFeeMinor);
  const badAddress = invalidAddressFields(b.address, b.trialError);
  const badDate = Boolean(b.trialError) && !badAddress.length && /delivery date/i.test(b.trialError ?? "");

  /** Buy trial: when the hook rejects the form, move focus to the field its message is about. */
  const onBuy = () => {
    const address = b.address;
    void b.handleTrialCheckout().then(() =>
      requestAnimationFrame(() => {
        const msg = document.getElementById(TRIAL_ERROR_ID)?.textContent?.trim();
        if (!msg || focusFirstInvalidAddressField("trial", address, msg)) return;
        const date = document.getElementById("trial-date");
        if (date && /delivery date/i.test(msg)) focusField(date);
      }),
    );
  };

  return (
    <section id={PLAN_IDS.trial} className={cx(s.panel, className)} aria-labelledby="plans-trial-h">
      <div className={s.inner}>
      <div className={s.intro}>
        <span className={cx("nc-eyebrow", s.eyebrow)}>Taste Trial · one day</span>
        <h2 className={s.title} id="plans-trial-h">
          Not sure yet? <em>Try a day first.</em>
        </h2>
        <p className={s.lead}>{TRIAL_PLAN.tagline} Move to a full plan whenever you are ready.</p>
        <ul className={s.includes}>
          {INCLUDES.map((it) => (
            <li key={it.label}>
              <span className={s.tick} aria-hidden="true">
                <CheckIcon />
              </span>
              <span>
                <b>{it.label}</b>
                <span>{it.detail}</span>
              </span>
            </li>
          ))}
        </ul>
        {plates.length ? (
          <div className={s.plates} aria-hidden="true">
            {plates.map((d) => (
              <Plate key={d.id} dish={d} alt="" backdrop="bare" fill="100%" sizes="160px" className={s.plate} />
            ))}
          </div>
        ) : null}
      </div>

      <div id={PLAN_IDS.trialDelivery} className={s.form}>
        <div className={s.priceRow}>
          <span className={s.priceLabel}>
            Trial price
            {b.trialIsEstimate ? <span className={s.est}>Estimate</span> : null}
          </span>
          <span className={s.price}>{b.trialPriceLabel}</span>
          <span className={s.priceSub}>
            {b.trialOutside ? `Includes ${feeLabel} delivery to ${b.address.emirate}` : "Free delivery inside Dubai"}
            {/* The badge already says "Estimate"; the AED 99 Dubai trial is fixed, so the hedge only matters when a fee is added. */}
            {b.trialIsEstimate && b.trialOutside ? <span className={s.priceNote}>Final price confirmed at checkout</span> : null}
          </span>
        </div>

        <h3 className={s.formTitle}>Where and when should we deliver it?</h3>
        <div className={s.fields}>
          <div className={f.field}>
            <label className={f.label} htmlFor="trial-date">
              Delivery date
            </label>
            <input
              id="trial-date"
              className={f.input}
              type="date"
              value={b.trialDate}
              min={b.minStartDate || undefined}
              onChange={(e) => b.setTrialDate(e.target.value)}
              aria-describedby={badDate ? `trial-date-hint ${TRIAL_ERROR_ID}` : "trial-date-hint"}
              aria-invalid={badDate || undefined}
            />
            <span className={f.hint} id="trial-date-hint">
              From tomorrow. We deliver before 10 AM.
            </span>
          </div>
          <AddressFields
            idPrefix="trial"
            address={b.address}
            onChange={b.updateAddress}
            invalid={badAddress}
            errorId={TRIAL_ERROR_ID}
            emirateHint={
              b.trialOutside ? (
                <span className={f.hintStrong}>Outside Dubai: {feeLabel} delivery is added.</span>
              ) : (
                "Free delivery in Dubai."
              )
            }
          />
        </div>
        <p className={s.shared}>Same address as your plan: change it here or in step 5.</p>

        {b.trialError ? (
          <p className={cx(f.alert, s.alert)} role="alert" id={TRIAL_ERROR_ID}>
            {b.trialError}
          </p>
        ) : null}

        <button
          id={PLAN_IDS.trialBuy}
          type="button"
          className={cx("nc-btn nc-btn-dark nc-btn-lg nc-btn-block", s.buy)}
          onClick={onBuy}
          disabled={b.paying || b.authLoading}
          aria-busy={b.trialCheckoutLoading || undefined}
        >
          <span>{b.trialCheckoutLoading ? "Opening Stripe…" : `Buy trial · ${b.trialPriceLabel}`}</span>
          <span className={s.go} aria-hidden="true">
            <ArrowIcon />
          </span>
        </button>
        <p className={s.note}>
          <LockIcon />
          <span>
            {b.isAuthenticated
              ? "One-time payment on secure Stripe checkout. No subscription."
              : "No account needed yet. We confirm your phone with a one-time code, then you pay. No subscription."}
          </span>
        </p>
      </div>
      </div>
    </section>
  );
}
