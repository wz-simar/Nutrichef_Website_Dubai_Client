import Image from "next/image";
import type { CSSProperties } from "react";
import { cx } from "@/components/nc/cx";
import { Eyebrow } from "@/components/nc/Eyebrow";
import type { Dish } from "@/lib/redesign/types";
import type { WhyStat } from "./dish-data";
import styles from "./DishPage.module.css";

function SproutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21v-8" />
      <path d="M12 13c0-4 2.5-7 8-7 0 4.5-3 7-8 7z" />
      <path d="M12 15c0-3-2-5.5-7-5.5 0 3.5 2.5 5.5 7 5.5z" />
    </svg>
  );
}

/** Dark band: the dish photo with live macro callouts, three stats and a fit tip. */
export function DishWhy({
  dish,
  title,
  tip,
  stats,
}: {
  dish: Dish;
  title: [string, string];
  tip: string;
  stats: WhyStat[];
}) {
  const m = dish.macrosKnown;
  const callouts = m
    ? [
        { at: { left: "62%", top: "30%" }, name: "Protein", value: `${dish.protein} g` },
        { at: { left: "10%", top: "52%" }, name: "Fat", value: `${dish.fat} g` },
        { at: { left: "40%", top: "76%" }, name: "Carbs", value: `${dish.carbs} g` },
      ]
    : [{ at: { left: "56%", top: "30%" }, name: "Energy", value: `${dish.kcal} kcal` }];

  return (
    <section className="nc-section nc-section--dark" aria-labelledby="dp-why-h">
      <div className={cx("nc-container", styles.whyGrid)}>
        <figure className={cx(styles.ar, !dish.photoUrl && styles.arCut)}>
          {dish.photoUrl ? (
            <Image src={dish.photoUrl} alt={`${dish.title}, as it leaves our kitchen`} fill sizes="(max-width: 1023px) 100vw, 640px" />
          ) : dish.cutout ? (
            <Image src={dish.cutout.src} width={dish.cutout.w} height={dish.cutout.h} alt={`${dish.title}, as it leaves our kitchen`} sizes="(max-width: 1023px) 80vw, 520px" />
          ) : null}
          {callouts.map((c) => (
            <span key={c.name} className={styles.callout} style={c.at as CSSProperties} aria-hidden="true">
              <i />
              <span>
                {c.name} <em>· {c.value}</em>
              </span>
            </span>
          ))}
          <figcaption className="nc-sr-only">
            {m
              ? `${dish.title}: ${dish.kcal} kcal, ${dish.protein} g protein, ${dish.carbs} g carbs, ${dish.fat} g fat.`
              : `${dish.title}: ${dish.kcal} kcal.`}
          </figcaption>
        </figure>
        <div>
          <Eyebrow>Why it works</Eyebrow>
          <h2 className={cx("nc-h2", styles.whyTitle)} id="dp-why-h">
            {title[0]} <em>{title[1]}</em>
          </h2>
          <ul className={cx(styles.stats, stats.length === 1 && styles.stats1)}>
            {stats.map((s) => (
              <li key={s.label} className={styles.stat}>
                <b>
                  {s.value}
                  <sup>{s.unit}</sup>
                </b>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
          <div className={styles.note}>
            <span className={styles.noteIcon} aria-hidden="true">
              <SproutIcon />
            </span>
            <div>
              <p>{tip}</p>
              <span className={styles.noteLabel}>
                <b>How it fits your week</b> · based on its macros
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
