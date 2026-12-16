import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/nc/Button";
import { cx } from "@/components/nc/cx";
import { PlusIcon } from "@/components/nc/icons";
import { videoSources } from "@/lib/redesign/media";
import { PRICES } from "@/lib/redesign/samples";
import type { Dish, Wedge } from "@/lib/redesign/types";
import type { DishTag, EnergySplit } from "./dish-data";
import { dishVideo, splitTitle } from "./dish-data";
import { DishStage } from "./DishStage";
import styles from "./DishPage.module.css";
import { NS } from "@/lib/redesign/routes";

function TruckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h10" />
    </svg>
  );
}

export function DishHero({
  dish,
  wedge,
  tags,
  split,
  noun,
  crumb,
}: {
  dish: Dish;
  wedge: Wedge;
  tags: DishTag[];
  split: EnergySplit;
  noun: string;
  crumb: { name: string; href: string };
}) {
  const [first, rest] = splitTitle(dish.title);
  const reel = dishVideo(dish);
  const video = reel ? videoSources(reel.name) : undefined;
  const m = dish.macrosKnown;
  // Upright cut-outs (glasses, stacked plates) are sized by height so they stay inside the stage.
  const aspect = dish.cutout ? dish.cutout.h / dish.cutout.w : 0;
  const tall = aspect > 0.8;
  const plateVars = {
    "--dp-pw": `${Math.min(84, Math.round(76 / aspect))}%`,
    "--dp-pw-sm": `${Math.min(80, Math.round(62 / aspect))}%`,
  } as CSSProperties;

  const sealWords = [
    tags.some((t) => t.label === "High protein") ? "High protein" : "Chef-made",
    tags.some((t) => t.label === "Low carb") ? "Low carb" : tags.some((t) => t.label === "Vegetarian") ? "Vegetarian" : "Fresh daily",
    `${dish.kcal} kcal`,
  ];
  const sealText = `${sealWords.join(" · ")} ·`;

  const lead = dish.description
    ? `${dish.description.replace(/[.!]?\s*$/, ".")} Cooked fresh every morning in our Dubai kitchen.`
    : `${dish.title}, portioned to ${dish.kcal} kcal and cooked fresh every morning in our Dubai kitchen.`;

  const rows = [
    { key: "p", name: "Protein", g: dish.protein, pct: split.p, dot: "var(--nc-macro-p)" },
    { key: "c", name: "Carbs", g: dish.carbs, pct: split.c, dot: "var(--nc-macro-c)" },
    { key: "f", name: "Fat", g: dish.fat, pct: split.f, dot: "var(--nc-macro-f)" },
  ];

  return (
    <section className={cx(styles.hero, `nc-w-${wedge}`)} aria-labelledby="dp-title" data-nc-hero="">
      <div className={cx("nc-container", styles.heroGrid)}>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href={NS.menu}>Menu</Link>
            </li>
            <li>
              <Link href={crumb.href}>{crumb.name}</Link>
            </li>
            <li>
              <span aria-current="page">{dish.title}</span>
            </li>
          </ol>
        </nav>

        <DishStage title={dish.title} cutout={dish.cutout} photoUrl={dish.photoUrl} video={video} videoCaption={reel?.caption}>
          <span className={styles.orbit} aria-hidden="true" />
          <span className={styles.disc} aria-hidden="true" />
          <div className={styles.seal} aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <defs>
                <path id="dp-seal-path" d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0" />
              </defs>
              <text>
                <textPath href="#dp-seal-path" textLength="292" lengthAdjust="spacing">
                  {sealText}
                </textPath>
              </text>
            </svg>
            <div className={styles.sealCore}>
              <b>{m ? `${dish.protein}g` : dish.kcal}</b>
              <span>{m ? "protein" : "kcal"}</span>
            </div>
          </div>
          {dish.cutout ? (
            <figure className={cx(styles.plate, tall && styles.plateTall)} style={tall ? plateVars : undefined}>
              <Image
                src={dish.cutout.src}
                width={dish.cutout.w}
                height={dish.cutout.h}
                alt={dish.title}
                sizes="(max-width: 1023px) 92vw, 640px"
                preload
                fetchPriority="high"
              />
            </figure>
          ) : dish.photoUrl ? (
            <figure className={cx(styles.plate, styles.platePhoto)}>
              <Image src={dish.photoUrl} width={800} height={800} alt={dish.title} sizes="(max-width: 1023px) 62vw, 420px" preload fetchPriority="high" />
            </figure>
          ) : null}
          {m ? (
            <div className={cx("nc-glass", styles.glass)}>
              <span className="nc-glass__thumb">{split.p}%</span>
              <span className="nc-glass__text">
                <b>of energy from protein</b>
                <span>
                  {dish.protein} g P · {dish.carbs} g C · {dish.fat} g F
                </span>
              </span>
            </div>
          ) : null}
        </DishStage>

        <div className={styles.copy}>
          {tags.length ? (
            <ul className={styles.tags} aria-label="Dish highlights">
              {tags.map((t) => (
                <li key={t.label} className={cx(styles.tag, t.goal && styles.tagGoal)} style={{ "--dp-dot": t.dot } as CSSProperties}>
                  <i aria-hidden="true" />
                  {t.label}
                </li>
              ))}
            </ul>
          ) : null}
          <h1 className={cx(styles.title, dish.title.length > 26 && styles.titleLong)} id="dp-title">
            {first}
            {rest ? (
              <>
                {" "}
                <em>{rest}</em>
              </>
            ) : null}
          </h1>
          <p className={styles.kpill}>
            <b>{dish.kcal} kcal</b>
            {m ? `${dish.protein} g protein · ${dish.carbs} g carbs` : `per ${noun}`}
          </p>
          <p className={styles.lead}>{lead}</p>

          <div className={styles.nutri} role="group" aria-label={`Nutrition per ${noun}`}>
            <div className={styles.ringWrap}>
              <div
                className={styles.ring}
                style={{ "--dp-p": m ? split.p : 0, "--dp-c": m ? split.c : 0 } as CSSProperties}
                role="img"
                aria-label={m ? `Energy split: ${split.p}% protein, ${split.c}% carbs, ${split.f}% fat` : "Energy split not available"}
              />
              <div className={styles.ringLabel}>
                <b>{dish.kcal}</b>
                <span>kcal</span>
              </div>
            </div>
            {m ? (
              <dl className={styles.mrows}>
                {rows.map((r) => (
                  <div key={r.key} className={styles.mrow} style={{ "--dp-dot": r.dot } as CSSProperties}>
                    <dt className={`nc-macro nc-macro--${r.key}`}>{r.name}</dt>
                    <dd>
                      <b>{r.g} g</b>
                      <span className={styles.mrowBar} aria-hidden="true">
                        <span style={{ "--dp-v": r.pct } as CSSProperties} />
                      </span>
                      <span className={styles.mrowPct}>{r.pct}%</span>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="nc-small nc-muted">Our kitchen is re-checking the macro breakdown for this dish.</p>
            )}
            <div className={styles.nutriFoot}>
              <span>
                Per {noun} · <b>{m ? "% of energy" : "kcal"}</b>
              </span>
              <span>Values from NutriChef kitchen data</span>
            </div>
          </div>

          <div className={styles.ctas} id="dp-ctas">
            <Button href={NS.plans} size="lg">
              <PlusIcon />
              Add to my plan
            </Button>
            <Button href="#dp-plans" variant="secondary" size="lg">
              See plans with this dish
            </Button>
          </div>
          <div className={styles.assure}>
            <span>
              <TruckIcon />
              <span>
                At your door <b>before 10 AM</b>
              </span>
            </span>
            <span>
              <ListIcon />
              <span>
                In plans from <b>AED {PRICES.perDay}</b> / day
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
