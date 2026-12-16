import { Button } from "@/components/nc/Button";
import { Eyebrow } from "@/components/nc/Eyebrow";
import { CheckIcon } from "@/components/nc/icons";
import { isMeal } from "@/lib/redesign/dish-utils";
import { findDishByTitle } from "@/lib/redesign/menu";
import { PRICES } from "@/lib/redesign/samples";
import type { Dish } from "@/lib/redesign/types";
import styles from "./HeroDial.module.css";
import { HeroDialStage, type HeroDish, type HeroWedge } from "./HeroDialStage";
import type { HomeSectionProps } from "./types";
import { NS } from "@/lib/redesign/routes";

/** Dial order: wedge k carries dish k. The tomato wedge (k = 2) is the rest state and the LCP plate. */
const DIAL_WEDGES: HeroWedge[] = ["saffron", "herb", "tomato", "beet", "lagoon"];
const START_INDEX = 2;

/** Curated hero plates by title, in dial order (missing titles fall back to top-protein meals with cut-outs). */
const HERO_TITLES = [
  "Grilled Chimichurri Chicken",
  "Banana Choco Fuel Pancakes",
  "Classic Salmon Risotto with Lemon & Herbs",
  "Signature beef Steak with Pilaf rice",
  "Shawarma Power Bowl",
] as const;

/** Phone chip names (the full title is kept everywhere else). */
const SHORT_NAMES: Record<string, string> = {
  "Classic Salmon Risotto with Lemon & Herbs": "Salmon Risotto · Lemon & Herbs",
  "Signature beef Steak with Pilaf rice": "Beef Steak · Pilaf Rice",
};

function shortName(title: string): string {
  return SHORT_NAMES[title] ?? title.replace(/^(Classic|Signature)\s+/i, "").replace(/\s+with\s+/i, " · ");
}

function pickHeroDishes(dishes: Dish[]): Dish[] {
  const seen = new Set<string>();
  const slots: (Dish | undefined)[] = HERO_TITLES.map((t) => {
    const d = findDishByTitle(dishes, t);
    if (!d || seen.has(d.id)) return undefined;
    seen.add(d.id);
    return d;
  });
  const fillers = dishes
    .filter((d) => !seen.has(d.id) && isMeal(d) && d.cutout && d.macrosKnown)
    .sort((a, b) => b.protein - a.protein);
  return slots
    .map((d) => d ?? fillers.shift())
    .filter((d): d is Dish => Boolean(d));
}

function toHeroDish(d: Dish, k: number): HeroDish {
  const img = d.cutout
    ? { src: d.cutout.src, w: d.cutout.w, h: d.cutout.h, cutout: true }
    : d.photoUrl
      ? { src: d.photoUrl, w: 800, h: 800, cutout: false }
      : null;
  return {
    id: d.id,
    title: d.title,
    short: shortName(d.title),
    kcal: d.kcal,
    protein: d.macrosKnown ? d.protein : null,
    wedge: DIAL_WEDGES[k] ?? "tomato",
    img,
  };
}

/** 01 · Hero dial. Owns the page's only <h1>; keeps `data-nc-hero` (mobile sticky bar trigger). */
export function HeroDial({ dishes }: HomeSectionProps) {
  const items = pickHeroDishes(dishes).map(toHeroDish);

  return (
    <HeroDialStage items={items} start={Math.min(START_INDEX, Math.max(items.length - 1, 0))} total={dishes.length}>
      <Eyebrow className={styles.eyebrow}>Chef-crafted · Nutritionist-approved</Eyebrow>
      <h1 id="hero-title" className={`nc-h1 ${styles.h1}`}>
        Healthy meal plans in Dubai, <em>cooked by your</em> <strong>private chef.</strong>
      </h1>
      <p className={styles.sub}>
        Macro-counted <span className={styles.dOnly}>breakfasts, lunches and dinners</span>
        <span className={styles.mOnly}>meals</span>, cooked fresh every morning in our Al Safa kitchen
        <span className={styles.dOnly}> and</span>
        <span className={styles.mOnly}>,</span> at your door before&nbsp;10&nbsp;AM.
      </p>
      <div className={styles.ctas}>
        <Button href={NS.plans} size="lg" arrow className={styles.ctaPrimary}>
          Build my plan
        </Button>
        <Button href={NS.menu} variant="secondary" size="lg" className={styles.ctaSecondary}>
          This week&apos;s menu
        </Button>
      </div>
      <ul className={styles.fine} aria-label="Plan highlights">
        <li>
          <CheckIcon />
          <span>
            from {PRICES.currency} {PRICES.perDay} / day
          </span>
        </li>
        <li>
          <CheckIcon />
          <span>
            Taste Trial {PRICES.currency} {PRICES.tasteTrial}
          </span>
        </li>
        <li>
          <CheckIcon />
          <span>Free delivery in Dubai</span>
        </li>
      </ul>
    </HeroDialStage>
  );
}
