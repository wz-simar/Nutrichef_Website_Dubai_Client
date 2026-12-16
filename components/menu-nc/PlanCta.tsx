import { Button } from "@/components/nc/Button";
import { GlassChip } from "@/components/nc/GlassChip";
import { Plate } from "@/components/nc/Plate";
import { WedgeDial } from "@/components/nc/WedgeDial";
import { HIGH_PROTEIN_MIN_G, LOW_CARB_MAX_G, dishSummary } from "@/lib/redesign/dish-utils";
import { PRICES } from "@/lib/redesign/samples";
import type { Dish } from "@/lib/redesign/types";
import s from "./PlanCta.module.css";
import { NS } from "@/lib/redesign/routes";

/** "From menu to plan" card (screen 08 §6). Prices are the real site-config floors. */
export function PlanCta({ dish }: { dish?: Dish }) {
  return (
    <section className={s.pcta} aria-labelledby="pcta-title">
      <div className="nc-container">
        <div className={s.card}>
          <div className={s.copy}>
            <span className="nc-eyebrow">From menu to plan</span>
            <h2 id="pcta-title" className="nc-h2">
              Like what you see? <em>We&apos;ll fill your week.</em>
            </h2>
            <p className="nc-lead">
              Pick a goal and NutriChef builds every day around it, from these same dishes. Swap anything you like.
            </p>
            <div className={s.row}>
              <Button href={NS.plans} size="lg">
                <span>
                  Build my plan
                  <span className={s.price}>
                    {" "}
                    · from {PRICES.currency} {PRICES.perDay}/day
                  </span>
                </span>
              </Button>
              <Button href={NS.trial} variant="secondary" size="lg">
                Taste Trial {PRICES.currency} {PRICES.tasteTrial}
              </Button>
            </div>
            <p className={s.from}>
              Plans from {PRICES.currency} {PRICES.perDay} / day · from {PRICES.currency} {PRICES.perMeal} / meal
            </p>
          </div>
          {dish ? (
            <div className={s.art} aria-hidden="true">
              <WedgeDial spin className={s.dial} gapColor="var(--nc-saffron-pale)" style={{ animationDuration: "120s" }} />
              <Plate dish={dish} alt="" backdrop="bare" className={s.plate} sizes="(max-width: 767px) 250px, 280px" />
              <GlassChip dish={dish} wedge="tomato" meta={dishSummary(dish)} className={s.glass} />
            </div>
          ) : null}
        </div>
        <p className={s.note}>
          Kcal and macros are per portion from the live menu, rounded. Badges: High protein = {HIGH_PROTEIN_MIN_G} g
          protein or more; Low carb = {LOW_CARB_MAX_G} g carbs or less.
        </p>
      </div>
    </section>
  );
}
