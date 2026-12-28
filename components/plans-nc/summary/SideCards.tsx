/**
 * /plans side modules (mockup 07 aside): delivery promises, Taste Trial teaser, "Swap any dish"
 * (real dishes from getDishes(), passed in from the server wrapper) and "Not sure which plan fits?".
 * Mobile variants (`TrialCardMobile`, `SwapCardMobile`) render only below 768px and are meant to sit
 * inside steps 3 and 4, as in the mockup.
 */
import Link from "next/link";
import { cx } from "@/components/nc/cx";
import { DishImg } from "@/components/dish-nc/DishImg";
import { ArrowIcon, PhoneIcon, WhatsAppIcon } from "@/components/nc/icons";
import { KcalPill } from "@/components/nc/KcalPill";
import { formatAedMinor } from "@/lib/plans-nc/estimate";
import type { GoalId, PlanBuilderDishData } from "@/lib/plans-nc/types";
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import type { Dish, Wedge } from "@/lib/redesign/types";
import { CONTACT, whatsappLink } from "@/lib/site-config";
import { TRIAL_PLAN } from "@/lib/trialPlan";
import { PLAN_IDS } from "./ids";
import s from "./SideCards.module.css";
import { NS } from "@/lib/redesign/routes";

const TRIAL_PRICE = formatAedMinor(TRIAL_PLAN.amountMinor);
const SWAP_WEDGES: Wedge[] = ["tomato", "saffron", "lagoon", "forest"];

/** /menu filter link for a goal (the menu's goal chips use slightly different keys). */
export function menuHrefForGoal(goal: GoalId | null): string {
  switch (goal) {
    case "fat-loss":
    case "muscle-gain":
    case "balanced":
      return `${NS.menu}?goal=${goal}`;
    case "diabetic":
    case "glp1":
      return `${NS.menu}?goal=diabetic-glp1`;
    case "vegetarian":
      return `${NS.menu}?veg=1`;
    default:
      return NS.menu;
  }
}

/** Dish for the trial teaser: the day preview's snack, else a goal pick. */
function trialDish(data: PlanBuilderDishData, goal: GoalId | null): Dish | null {
  const g = goal ?? "balanced";
  const day = data.dayPreviews[g]?.B ?? data.dayPreviews[g]?.A;
  const snack = day?.slots.find((x) => x.slot === "snack")?.dish;
  return snack ?? data.swapPicks[g]?.[1] ?? null;
}

export function Perks() {
  return (
    <ul className={s.perks}>
      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
          <circle cx="7" cy="17.5" r="1.8" />
          <circle cx="17" cy="17.5" r="1.8" />
        </svg>
        At your door before 10 AM
      </li>
      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 7h12l-3-3M20 17H8l3 3" />
        </svg>
        Pause up to 10 days on WhatsApp
      </li>
      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z" />
          <path d="m8.8 12.2 2.2 2.2 4.4-4.6" />
        </svg>
        Macros signed off by a nutritionist
      </li>
    </ul>
  );
}

function trialTitle(days: number | null): string {
  return days ? `Not ready for ${days} days?` : "Not ready for a full plan?";
}

/** The Taste Trial price the teasers show: the same figure as the Trial panel and its button. */
export interface TrialTeaserPrice {
  /** e.g. "AED 598" (hook `trialPriceLabel`). */
  label: string;
  /** Emirate when a delivery fee is included (outside Dubai), else null. */
  outsideEmirate: string | null;
  /** True while there is no server trial quote (hook `trialIsEstimate`). */
  estimate: boolean;
}

export function trialTeaserPrice(b: PlanBuilderState): TrialTeaserPrice {
  return { label: b.trialPriceLabel, outsideEmirate: b.trialOutside ? b.address.emirate : null, estimate: b.trialIsEstimate };
}

/**
 * "AED 598 incl. delivery to Sharjah · Estimate". Without a live price (older callers) it says
 * "from AED 99", so the teaser never shows less than the visitor will pay. Currency and amount
 * never wrap apart.
 */
function TrialPrice({ price }: { price?: TrialTeaserPrice }) {
  if (!price) {
    return (
      <>
        from <span className={s.nowrap}>{TRIAL_PRICE}</span>
      </>
    );
  }
  return (
    <>
      <span className={s.nowrap}>{price.label}</span>
      {price.outsideEmirate ? <span className={s.trialPriceNote}>incl. delivery to {price.outsideEmirate}</span> : null}
      {price.estimate ? <span className={s.est}>Estimate</span> : null}
    </>
  );
}

/** Desktop/tablet teaser that jumps to the Taste Trial panel (#trial). */
export function TrialCard({
  data,
  goal,
  days,
  price,
}: {
  data: PlanBuilderDishData;
  goal: GoalId | null;
  days: number | null;
  price?: TrialTeaserPrice;
}) {
  const dish = trialDish(data, goal);
  return (
    <a className={s.trial} href={`#${PLAN_IDS.trial}`}>
      <span className={s.trialImg} aria-hidden="true">
        {dish ? <DishImg dish={dish} sizes="64px" photoClassName={s.photo} /> : null}
      </span>
      <span className={s.trialTxt}>
        <b>{trialTitle(days)}</b>
        <span>Taste Trial · one day · 2 meals, 1 snack, 1 detox</span>
        <span className={s.trialPrice}>
          <TrialPrice price={price} />
        </span>
        <span className={s.trialLink}>Try a day first</span>
      </span>
    </a>
  );
}

/** Phone version (mockup .trial-m), shown under the lengths in step 3. */
export function TrialCardMobile({
  data,
  goal,
  days,
  price,
}: {
  data: PlanBuilderDishData;
  goal: GoalId | null;
  days: number | null;
  price?: TrialTeaserPrice;
}) {
  const dish = trialDish(data, goal);
  return (
    <div className={s.trialM}>
      <span className={s.trialImg} aria-hidden="true">
        {dish ? <DishImg dish={dish} sizes="64px" photoClassName={s.photo} /> : null}
      </span>
      <span className={s.trialMTxt}>
        <b>{trialTitle(days)}</b>
        <span>Try a day · 2 meals, 1 snack, 1 detox</span>
        <span className={s.trialPrice}>
          <TrialPrice price={price} />
        </span>
      </span>
      <a className={cx("nc-btn nc-btn-dark", s.trialMBtn)} href={`#${PLAN_IDS.trial}`}>
        Try a day first
        <ArrowIcon />
      </a>
    </div>
  );
}

function swapHeadNote(goalLabel: string) {
  return `Suits ${goalLabel}`;
}

/** "Swap any dish": real goal-suited dishes. Swaps are arranged on WhatsApp (in-app swaps are not live). */
export function SwapCard({ data, goal, goalLabel }: { data: PlanBuilderDishData; goal: GoalId | null; goalLabel: string }) {
  const picks = (data.swapPicks[goal ?? "balanced"] ?? []).slice(0, 4);
  if (!picks.length) return null;
  return (
    <section className={s.swap} aria-labelledby="plans-swap-h">
      <div className={s.swapHead}>
        <h3 id="plans-swap-h">Swap any dish</h3>
        <span>{swapHeadNote(goalLabel)}</span>
      </div>
      <ul className={s.swapList}>
        {picks.map((d, i) => (
          <li key={d.id} className={`nc-w-${SWAP_WEDGES[i % SWAP_WEDGES.length]}`}>
            <span className={s.swapImg} aria-hidden="true">
              <DishImg dish={d} sizes="56px" photoClassName={s.photo} />
            </span>
            <span className={s.swapTxt}>
              <Link href={NS.dish(d.slug)}>{d.title}</Link>
              {d.macrosKnown ? (
                <span>
                  {d.protein} g protein · {d.carbs} g carbs
                </span>
              ) : null}
            </span>
            <KcalPill kcal={d.kcal} className={s.kcal} />
          </li>
        ))}
      </ul>
      <p className={s.swapNote}>Pause up to 10 days with 48 hours&rsquo; notice on WhatsApp. Any dish can be swapped for another on the menu.</p>
      <Link className={cx("nc-link", s.swapLink)} href={menuHrefForGoal(goal)}>
        See all {data.dishCount} dishes
        <ArrowIcon width={16} height={16} />
      </Link>
    </section>
  );
}

/** Phone version (mockup .swap-m): a swipeable row, shown under the add-ons in step 4. */
export function SwapCardMobile({ data, goal, goalLabel }: { data: PlanBuilderDishData; goal: GoalId | null; goalLabel: string }) {
  const picks = (data.swapPicks[goal ?? "balanced"] ?? []).slice(0, 4);
  if (!picks.length) return null;
  return (
    <section className={s.swapM} aria-labelledby="plans-swap-m-h">
      <div className={s.swapHead}>
        <h3 id="plans-swap-m-h">Swap any dish</h3>
        <span>{swapHeadNote(goalLabel)}</span>
      </div>
      <ul className={s.swapMList}>
        {picks.map((d, i) => (
          <li key={d.id} className={`nc-w-${SWAP_WEDGES[i % SWAP_WEDGES.length]}`}>
            <span className={s.swapImg} aria-hidden="true">
              <DishImg dish={d} sizes="56px" photoClassName={s.photo} />
            </span>
            <span className={s.swapTxt}>
              <Link href={NS.dish(d.slug)}>{d.title}</Link>
            </span>
            <KcalPill kcal={d.kcal} className={s.kcal} />
          </li>
        ))}
      </ul>
      <p className={s.swapNote}>Pause up to 10 days with 48 hours&rsquo; notice on WhatsApp. Any dish can be swapped for another on the menu.</p>
      <Link className={cx("nc-link", s.swapLink)} href={menuHrefForGoal(goal)}>
        See all {data.dishCount} dishes
        <ArrowIcon width={16} height={16} />
      </Link>
    </section>
  );
}

export function HelpCard() {
  return (
    <div className={s.help}>
      <span className={s.helpPh} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8.5" r="3.5" />
          <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
        </svg>
      </span>
      <span className={s.helpTxt}>
        <b>Not sure which plan fits?</b>
        <span>Our team helps you choose a goal and package on WhatsApp or by phone.</span>
        <span className={s.helpRow}>
          <a className="nc-link" href={whatsappLink("Hi NutriChef, can you help me choose a meal plan?")} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon width={16} height={16} />
            Chat on WhatsApp
          </a>
          <a className="nc-link" href={`tel:${CONTACT.phoneTel}`}>
            <PhoneIcon width={16} height={16} />
            {CONTACT.phone}
          </a>
        </span>
      </span>
    </div>
  );
}
