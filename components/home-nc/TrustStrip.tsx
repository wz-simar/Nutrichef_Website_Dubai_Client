import type { ReactNode } from "react";
import { cx } from "@/components/nc/cx";
import { Tbc, TbcNote } from "@/components/nc/Tbc";
import { PRICES, SAMPLE_RATING, SAMPLE_TRUST, SHOW_SAMPLES } from "@/lib/redesign/samples";
import styles from "./TrustStrip.module.css";
import { CountUp } from "./TrustStripCountUp";
import type { HomeSectionProps } from "./types";

interface TrustItem {
  key: string;
  icon: ReactNode;
  /** White disc with a hairline (brand marks). */
  iconPlain?: boolean;
  big: ReactNode;
  label: ReactNode;
}

const stroke = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const Icons = {
  google: (
    <svg viewBox="0 0 24 24">
      <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" />
      <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" />
      <path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z" />
      <path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 5.9 12 5.9z" />
    </svg>
  ),
  bowl: (
    <svg {...stroke}>
      <path d="M3 11h18a9 9 0 0 1-18 0zM8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5" />
    </svg>
  ),
  shield: (
    <svg {...stroke}>
      <path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </svg>
  ),
  crescent: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M10.2 3.2a8.8 8.8 0 1 0 9.6 13.1 7 7 0 1 1-9.6-13.1z" />
      <path d="m17.6 6.2.9 1.9 2.1.3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.4 2.1-.3z" />
    </svg>
  ),
  clock: (
    <svg {...stroke}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
  menu: (
    <svg {...stroke}>
      <path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2.2 1.3-3.5 3.8-3.5 7v4H17" />
    </svg>
  ),
  truck: (
    <svg {...stroke}>
      <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="17.5" r="1.8" />
      <circle cx="17.5" cy="17.5" r="1.8" />
    </svg>
  ),
  pin: (
    <svg {...stroke}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  tag: (
    <svg {...stroke}>
      <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" />
      <circle cx="8" cy="8" r="1.5" />
    </svg>
  ),
};

/** Real, verifiable: delivery promise used across the site. */
const beforeTen: TrustItem = {
  key: "ten",
  icon: Icons.clock,
  big: "10 AM",
  label: (
    <>
      Delivered before, daily<span className={styles.dOnly}> in 4 emirates</span>
      <span className={styles.mOnly}> to Dubai, Abu Dhabi, Sharjah &amp; Ajman</span>
    </>
  ),
};

function sampleItems(): TrustItem[] {
  return [
    {
      key: "google",
      icon: Icons.google,
      iconPlain: true,
      big: (
        <>
          <Tbc>
            <CountUp to={SAMPLE_RATING.google.value} decimals={1} />
          </Tbc>
          <small aria-hidden="true">★★★★★</small>
          <span className="nc-sr-only"> out of 5</span>
        </>
      ),
      label: (
        <>
          Google rating · <Tbc>{SAMPLE_RATING.google.reviews}</Tbc> reviews
        </>
      ),
    },
    {
      key: "meals",
      icon: Icons.bowl,
      big: (
        <Tbc>
          <CountUp to={SAMPLE_TRUST.mealsDelivered.value} />
          {SAMPLE_TRUST.mealsDelivered.suffix}
        </Tbc>
      ),
      label: SAMPLE_TRUST.mealsDelivered.label,
    },
    { key: "grade", icon: Icons.shield, big: <Tbc>{SAMPLE_TRUST.hygieneGrade.value}</Tbc>, label: SAMPLE_TRUST.hygieneGrade.label },
    { key: "halal", icon: Icons.crescent, big: <Tbc>{SAMPLE_TRUST.halal.value}</Tbc>, label: SAMPLE_TRUST.halal.label },
    beforeTen,
  ];
}

function realItems(dishCount: number): TrustItem[] {
  return [
    ...(dishCount > 0
      ? [
          {
            key: "dishes",
            icon: Icons.menu,
            big: <CountUp to={dishCount} />,
            label: "dishes on the menu, every one macro-counted",
          },
        ]
      : []),
    { key: "trial", icon: Icons.tag, big: `${PRICES.currency} ${PRICES.tasteTrial}`, label: "Taste Trial: try a day of meals first" },
    { key: "free", icon: Icons.truck, big: "Free", label: "delivery anywhere in Dubai" },
    { key: "emirates", icon: Icons.pin, big: "4 emirates", label: "Dubai, Abu Dhabi, Sharjah & Ajman" },
    beforeTen,
  ];
}

/** 01 · Trust strip. Unverified proof (rating, meals delivered, grade, halal) shows only with SHOW_SAMPLES. */
export function TrustStrip({ dishes }: HomeSectionProps) {
  const items = SHOW_SAMPLES ? sampleItems() : realItems(dishes.length);

  return (
    <section id="trust" className={styles.trust} aria-labelledby="trust-title">
      <div className="nc-container">
        <h2 id="trust-title" className="nc-sr-only">
          Why people trust NutriChef
        </h2>
        <ul className={styles.list}>
          {items.map((it) => (
            <li key={it.key} className={styles.item}>
              <span className={cx(styles.ico, it.iconPlain && styles.icoPlain)} aria-hidden="true">
                {it.icon}
              </span>
              <span className={styles.big}>{it.big}</span>
              <span className={styles.lbl}>{it.label}</span>
            </li>
          ))}
        </ul>
        <TbcNote className={styles.note}>
          Sample values, to be confirmed by NutriChef before launch (rating, review count, meals delivered, Dubai
          Municipality grade and halal certificate need real proof).
        </TbcNote>
      </div>
    </section>
  );
}
