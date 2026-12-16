import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/components/nc/cx";
import { ArrowIcon, CheckIcon } from "@/components/nc/icons";
import { KcalPill } from "@/components/nc/KcalPill";
import { MacroBar } from "@/components/nc/MacroBar";
import { SectionHead } from "@/components/nc/SectionHead";
import { Tbc, TbcNote } from "@/components/nc/Tbc";
import { dishHref } from "@/lib/redesign/dish-utils";
import { SAMPLE_TRUST, SHOW_SAMPLES } from "@/lib/redesign/samples";
import type { Dish } from "@/lib/redesign/types";
import { whatsappLink } from "@/lib/site-config";
import { INGREDIENT_KIND_LABEL, ingredientKind, type EnergySplit, type IngredientKind, type Pairing, type ParsedIngredients } from "./dish-data";
import { DishImg } from "./DishImg";
import styles from "./DishPage.module.css";

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function LeafIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" />
      <path d="M5 19 13 11" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5v.01" />
    </svg>
  );
}

/** Small line glyphs for the ingredient kinds (colour comes from `data-kind` in CSS). */
const KIND_ICON: Record<IngredientKind | "other", ReactNode> = {
  protein: <path d="M14.5 4.5a5 5 0 0 1 2 8.6l-3.3 3.3a2.5 2.5 0 0 1-1.6.7l-1.2.1-2.2 2.2a1.8 1.8 0 1 1-2.6-2.6l-.4-.4a1.8 1.8 0 1 1 2.6-2.6l2.2-2.2.1-1.2c0-.6.3-1.2.7-1.6l1.6-1.6a5 5 0 0 1 2.1-2.7z" />,
  carb: (
    <>
      <path d="M12 21V8" />
      <path d="M12 12c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4zm0 0c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4zm0 4.5c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4zm0 0c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4zM12 8c-1.2-1-1.2-3 0-4.5 1.2 1.5 1.2 3.5 0 4.5z" />
    </>
  ),
  fat: <path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z" />,
  veg: (
    <>
      <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" />
      <path d="M5 19 13 11" />
    </>
  ),
  seasoning: (
    <>
      <path d="M8 10h8l-1 10H9z" />
      <path d="M9 10V7a3 3 0 0 1 6 0v3" />
      <path d="M11 4.5v.01M13 4.5v.01M12 3v.01" />
    </>
  ),
  other: <circle cx="12" cy="12" r="3.5" />,
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** 3 or 4 tiles per row, whichever leaves the fewer gaps in the last row (4 on a tie). */
function tileCols(n: number): number {
  const gaps = (c: number) => (c - (n % c)) % c;
  return gaps(3) < gaps(4) ? 3 : 4;
}

export function DishInside({
  dish,
  split,
  noun,
  ingredients,
  pairing,
}: {
  dish: Dish;
  split: EnergySplit;
  noun: string;
  ingredients: ParsedIngredients | null;
  pairing: Pairing | null;
}) {
  const m = dish.macrosKnown;
  const showHalal = SHOW_SAMPLES;
  const hasDiet = dish.isVegetarian || showHalal;
  const pair = pairing?.sides[0];

  return (
    <section className="nc-section" aria-labelledby="dp-inside-h">
      <div className="nc-container">
        <SectionHead id="dp-inside-h" eyebrow={`Inside the ${noun}`} title={<>Every layer, <em>accounted for.</em></>} />
        <div className={styles.insideGrid}>
          <div className={styles.side}>
            <aside className={styles.label} aria-labelledby="dp-facts-h">
              <h3 id="dp-facts-h">Nutrition facts</h3>
              <p className={styles.labelSub}>
                1 serving · 1 {noun}
              </p>
              <dl>
                <div className={styles.isBig}>
                  <dt>Calories</dt>
                  <dd>
                    {dish.kcal} <small>kcal</small>
                  </dd>
                </div>
                {m ? (
                  <>
                    <div>
                      <dt>
                        <span className="nc-macro nc-macro--p" aria-hidden="true" />
                        Protein
                      </dt>
                      <dd>
                        {dish.protein} g <small>{split.p}% energy</small>
                      </dd>
                    </div>
                    <div>
                      <dt>
                        <span className="nc-macro nc-macro--c" aria-hidden="true" />
                        Carbohydrate
                      </dt>
                      <dd>
                        {dish.carbs} g <small>{split.c}% energy</small>
                      </dd>
                    </div>
                    <div>
                      <dt>
                        <span className="nc-macro nc-macro--f" aria-hidden="true" />
                        Fat
                      </dt>
                      <dd>
                        {dish.fat} g <small>{split.f}% energy</small>
                      </dd>
                    </div>
                  </>
                ) : null}
              </dl>
              {m ? (
                <MacroBar p={split.p} c={split.c} f={split.f} size="lg" legend className={styles.labelBar} label={`Energy split: ${split.p}% protein, ${split.c}% carbs, ${split.f}% fat`} />
              ) : null}
              <p className={styles.labelNote}>
                {m
                  ? "Values from NutriChef kitchen data, per serving as delivered."
                  : "Calories from NutriChef kitchen data. The macro breakdown is being re-checked."}
              </p>
            </aside>

            {pairing && pair ? (
              <div className={cx(styles.pair, "nc-w-saffron")} role="group" aria-labelledby="dp-pair-h">
                <span className={styles.pairEyebrow}>{pairing.eyebrow}</span>
                <h3 id="dp-pair-h">{pairing.title}</h3>
                <ul className={styles.pairList}>
                  {pairing.sides.map((s) => (
                    <li key={s.id}>
                      <span className={styles.pairImg}>
                        <DishImg dish={s} sizes="80px" photoClassName={styles.pairPhoto} />
                      </span>
                      <div>
                        <b className={styles.pairName}>
                          <Link href={dishHref(s)}>{s.title}</Link>
                        </b>
                        <div className={styles.pairMeta}>
                          <KcalPill kcal={s.kcal} />
                          {pairing.macro === "carbs" ? (
                            <span className="nc-macro nc-macro--c">
                              <b>{s.carbs}g</b> carbs
                            </span>
                          ) : (
                            <span className="nc-macro nc-macro--p">
                              <b>{s.protein}g</b> protein
                            </span>
                          )}
                        </div>
                      </div>
                      <span className={styles.pairGo} aria-hidden="true">
                        <ArrowIcon />
                      </span>
                    </li>
                  ))}
                </ul>
                <p className={styles.pairFoot}>
                  {cap(noun)} + {pair.title.split(" ").slice(-2).join(" ").toLowerCase()} ={" "}
                  <b>{dish.kcal + pair.kcal} kcal</b> · {dish.protein + pair.protein} g protein · {dish.carbs + pair.carbs} g carbs
                </p>
              </div>
            ) : null}
          </div>

          <div>
            {ingredients || dish.description ? (
              <div className={styles.block}>
                <div className={styles.blockHead}>
                  <h3>What&apos;s in it</h3>
                  <span className={styles.source}>From our recipe card</span>
                </div>
                {ingredients ? (
                  <>
                    <ul className={styles.ingr} style={{ "--dp-cols": tileCols(ingredients.items.length) } as CSSProperties}>
                      {ingredients.items.map((it) => {
                        const kind = ingredientKind(it);
                        return (
                          <li key={it} data-kind={kind ?? "other"}>
                            <span className={styles.ingrIcon} aria-hidden="true">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                {KIND_ICON[kind ?? "other"]}
                              </svg>
                            </span>
                            <span className={styles.ingrTxt}>
                              <b>{it}</b>
                              {kind ? (
                                <span className={styles.ingrKind}>
                                  <span className="nc-sr-only">, </span>
                                  {INGREDIENT_KIND_LABEL[kind]}
                                </span>
                              ) : null}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                    {ingredients.note ? <p className={styles.ingrNote}>{ingredients.note}.</p> : null}
                  </>
                ) : (
                  <p className={styles.ingrText}>{dish.description}</p>
                )}
              </div>
            ) : null}

            <div className={styles.block}>
              <div className={styles.blockHead}>
                <h3>Allergens &amp; diet</h3>
              </div>
              <div className={styles.allergenGrid}>
                {dish.allergens.length ? (
                  <div className={cx(styles.al, styles.alContains)}>
                    <h4>Contains</h4>
                    <div className="nc-chips">
                      {dish.allergens.map((a) => (
                        <span key={a} className="nc-chip">
                          <AlertIcon />
                          {cap(a)}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
                <div className={cx(styles.al, styles.alAsk)}>
                  <h4>{dish.allergens.length ? "Questions?" : "Allergies?"}</h4>
                  <p>
                    {dish.allergens.length
                      ? "Our team can tell you exactly how this dish is prepared. "
                      : "Full allergen details for this dish are available on request. If you have an allergy, check with us before you order. "}
                    <a href={whatsappLink(`Hi NutriChef, I have an allergy question about the ${dish.title}.`)} target="_blank" rel="noopener noreferrer">
                      Ask on WhatsApp
                    </a>
                  </p>
                </div>
                {hasDiet ? (
                  <div className={cx(styles.al, styles.alDiet)}>
                    <h4>Diet</h4>
                    <div className="nc-chips">
                      {dish.isVegetarian ? (
                        <span className="nc-chip">
                          <LeafIcon />
                          Vegetarian
                        </span>
                      ) : null}
                      {showHalal ? (
                        <span className="nc-chip">
                          <ShieldIcon />
                          <Tbc>{SAMPLE_TRUST.halal.value}</Tbc>
                        </span>
                      ) : null}
                      {m && dish.carbs <= 10 ? (
                        <span className="nc-chip">
                          <CheckIcon />
                          Low carb
                        </span>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
              <TbcNote className="mt-5" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
