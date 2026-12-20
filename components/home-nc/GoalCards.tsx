import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/nc/Button";
import { cx } from "@/components/nc/cx";
import { Eyebrow } from "@/components/nc/Eyebrow";
import { ArrowIcon, WhatsAppIcon } from "@/components/nc/icons";
import { MacroBar } from "@/components/nc/MacroBar";
import { Plate } from "@/components/nc/Plate";
import { TbcNote } from "@/components/nc/Tbc";
import { WedgeDial } from "@/components/nc/WedgeDial";
import { goalPlate } from "@/lib/redesign/menu";
import { PRICES, SAMPLE_GOAL_TIERS, SHOW_SAMPLES } from "@/lib/redesign/samples";
import { whatsappLink } from "@/lib/site-config";
import { GOAL_CARDS, fromPerDayAed, goalPlanHref } from "./GoalCards.data";
import styles from "./GoalCards.module.css";
import { GoalCardsTrack } from "./GoalCardsTrack";
import { displayTitle } from "./MenuPreview.data";
import type { HomeSectionProps } from "./types";
import { NS, prefetchFor } from "@/lib/redesign/routes";

function Steam() {
  return (
    <svg className={styles.steam} viewBox="0 0 120 90" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" aria-hidden="true">
      <path d="M30 86c-10-12 10-20 0-34s8-22 2-40" />
      <path d="M60 86c-10-12 10-20 0-34s8-22 2-40" />
      <path d="M90 86c-10-12 10-20 0-34s8-22 2-40" />
    </svg>
  );
}

/** §4 · Meals for every goal: six wedge-coloured goal cards, each with a real dish on the plate. */
export function GoalCards({ dishes }: HomeSectionProps) {
  const cards = GOAL_CARDS.map((goal, i) => ({ goal, index: i, dish: goalPlate(dishes, goal.key) }));

  return (
    <section id="goals" aria-labelledby="goals-title" className={cx("nc-section", styles.goals)}>
      <span className={styles.ring} aria-hidden="true" />
      <div className={cx("nc-container", styles.inner)}>
        <header className={styles.head}>
          <div>
            <Eyebrow>Meals for every goal</Eyebrow>
            <h2 id="goals-title" className="nc-h2">
              Pick a goal. <em>We&rsquo;ll cook to it.</em>
            </h2>
          </div>
          <div className={styles.aside}>
            <p className="nc-lead">
              Six plans, one kitchen. Your goal sets the calories and the macro split, then our chefs build every
              plate of your week around it.
            </p>
            <Link href="/subscribe" prefetch={prefetchFor("/subscribe")} className={cx("nc-link", styles.headLink)}>
              Compare all plans <ArrowIcon width={18} height={18} />
            </Link>
          </div>
        </header>

        <GoalCardsTrack
          className={styles.track}
          dotsClassName={styles.dots}
          dotClassName={styles.dot}
          activeDotClassName={styles.dotActive}
          labels={cards.map(({ goal }) => goal.label)}
        >
          {cards.map(({ goal, index, dish }) => {
            const sample = SHOW_SAMPLES ? SAMPLE_GOAL_TIERS[goal.key] : null;
            const price = fromPerDayAed(goal.family);
            const no = String(index + 1).padStart(2, "0");
            const titleId = `goal-${goal.key}-title`;
            return (
              <li key={goal.key} className={styles.item}>
                <Link
                  href={goalPlanHref(goal)}
                  className={cx(styles.card, `nc-w-${goal.wedge}`)}
                  aria-labelledby={titleId}
                  aria-describedby={`goal-${goal.key}-price`}
                  data-goal={goal.key}
                >
                  <span className={styles.bg} aria-hidden="true" />
                  {dish ? (
                    <span className={styles.plateWrap}>
                      <Steam />
                      <Plate
                        dish={dish}
                        alt=""
                        backdrop="bare"
                        className={cx(styles.plate, goal.key === "muscle-gain" && styles.plateWide)}
                        sizes="(max-width: 767px) 58vw, (max-width: 1023px) 30vw, 290px"
                      />
                    </span>
                  ) : null}
                  <span className={styles.cardHead}>
                    <span className={styles.no} aria-hidden="true">
                      {no}
                    </span>
                    {sample ? <span className={styles.goalPill}>{goal.label}</span> : null}
                  </span>
                  <span className={styles.body}>
                    {dish ? (
                      <span className={styles.dish}>
                        <i aria-hidden="true" />
                        <span>
                          <small>On the plate</small>
                          {displayTitle(dish.title)} · {dish.kcal} kcal
                        </span>
                      </span>
                    ) : null}
                    <h3 id={titleId} className={styles.title}>
                      {sample ? (
                        <>
                          <span className="nc-sr-only">{goal.label}: </span>
                          {sample.tier}
                        </>
                      ) : (
                        goal.label
                      )}
                    </h3>
                    <span className={styles.desc}>{goal.desc}</span>
                    {sample ? (
                      <MacroBar
                        p={sample.split.p}
                        c={sample.split.c}
                        f={sample.split.f}
                        legend
                        className={styles.macros}
                        label={`Sample macro split: protein ${sample.split.p}%, carbs ${sample.split.c}%, fat ${sample.split.f}% of calories`}
                      />
                    ) : null}
                    <span className={styles.foot}>
                      <span id={`goal-${goal.key}-price`} className={styles.price}>
                        from <b>AED {price}</b> / day
                      </span>
                      <span className={styles.go} aria-hidden="true">
                        <ArrowIcon className={styles.arrow} />
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </GoalCardsTrack>

        <div className={styles.foot2}>
          <div className={styles.footText}>
            <WedgeDial size="40px" className={styles.miniDial} />
            <p>
              <b>Not sure which goal fits?</b> Tell our team how you eat and train, and we&rsquo;ll match you to a plan.
              Plans start from AED {PRICES.perDay} a day.
            </p>
          </div>
          <div className={cx("nc-row", styles.footActions)} style={{ "--nc-row-gap": "10px" } as CSSProperties}>
            <Button
              href={whatsappLink("Hi NutriChef, can you help me choose the right meal plan for my goal?")}
              variant="secondary"
              size="sm"
              className={styles.waBtn}
            >
              <WhatsAppIcon />
              Ask our team
            </Button>
            <Button href={NS.price} variant="dark" size="sm" arrow>
              Check my price
            </Button>
          </div>
        </div>
        <TbcNote className={styles.note}>
          Sample tier names and macro splits, to be confirmed by NutriChef before launch. Dishes, kcal and prices are
          real menu data.
        </TbcNote>
      </div>
    </section>
  );
}
