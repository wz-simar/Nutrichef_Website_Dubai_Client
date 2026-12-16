/**
 * Step 5 price comparison: the new-site fork of components/plans/PriceCompareSummary (left unchanged
 * for the old /plans). Same data (usePlanBuilder.priceCompare: plan line vs its list price, and the
 * per-delivery-week share), but labelled "Plan price" so it never reads as a second "Total" next to
 * the real total, which also carries delivery, the bag and the promo. nc tokens instead of Tailwind.
 */
import type { ReactNode } from "react";
import { formatAed } from "@/lib/plans-nc/estimate";
import type { PriceComparePair } from "@/lib/nutrichefPackages";
import s from "./PlanPriceCompare.module.css";

function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1a1 1 0 0 1 .7.3l7.2 7.2a1 1 0 0 1 0 1.4l-8.1 8.1a1 1 0 0 1-1.4 0l-7.2-7.2a1 1 0 0 1-.3-.7Z" />
      <circle cx="8.5" cy="8.5" r="1.5" />
    </svg>
  );
}

export function PlanPriceCompare({ compare, children }: { compare: PriceComparePair; /** Small print under the figures. */ children?: ReactNode }) {
  const label =
    `Plan price before delivery, bag and promo: list ${formatAed(compare.listAed)}, you pay ${formatAed(compare.saleAed)}. ` +
    `About ${formatAed(compare.weeklySaleAed)} a delivery week, list ${formatAed(compare.weeklyListAed)}.`;
  return (
    <div className={s.cmp} role="group" aria-label={label}>
      <span className={s.icon} aria-hidden="true">
        <TagIcon />
      </span>
      <div className={s.body}>
        <p className={s.row} aria-hidden="true">
          <span className={s.label}>Plan price</span>
          <span className={s.figs}>
            <s className={s.list}>{formatAed(compare.listAed)}</s>
            <b className={s.sale}>{formatAed(compare.saleAed)}</b>
          </span>
        </p>
        <p className={s.sub} aria-hidden="true">
          ≈ <s className={s.list}>{formatAed(compare.weeklyListAed)}</s> {formatAed(compare.weeklySaleAed)} a delivery week · before
          delivery, bag and promo
        </p>
        {children}
      </div>
    </div>
  );
}
