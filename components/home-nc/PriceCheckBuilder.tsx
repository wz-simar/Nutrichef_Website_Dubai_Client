"use client";

import Link from "next/link";
import { useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "@/components/nc/cx";
import { ArrowIcon, CheckIcon } from "@/components/nc/icons";
import { MacroBar } from "@/components/nc/MacroBar";
import { Plate } from "@/components/nc/Plate";
import { Tbc } from "@/components/nc/Tbc";
import {
  getPackage,
  getPackagesForFamily,
  PACKAGE_DURATION_KEYS,
  resolvePackageFamily,
  type PackageCode,
  type PackageDefinition,
  type PackageDurationKey,
} from "@/lib/nutrichefPackages";
import { mainMealCount } from "@/lib/redesign/pricing";
import { PRICES, SAMPLE_DELIVERY, SHOW_SAMPLES } from "@/lib/redesign/samples";
import type { Dish, GoalKey, Wedge } from "@/lib/redesign/types";
import styles from "./PriceCheck.module.css";
import { NS } from "@/lib/redesign/routes";

export interface PriceGoal {
  key: GoalKey;
  label: string;
  hint: string;
  /** `user.goal` value the plan builder understands (same as the goal cards' links). */
  api: string;
  wedge: Wedge;
  dish: Pick<Dish, "title" | "cutout" | "photoUrl"> | null;
}

const THREE = { "--n": 3 } as CSSProperties;
const DAYS_PER_WEEK = [5, 6, 7] as const;
type DaysPerWeek = (typeof DAYS_PER_WEEK)[number];

const aed = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(n));

/** "50–55 g" → 52.5; "45 g" → 45. */
function mid(range: string): number {
  const nums = (range.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
}

/** Energy split (% of kcal) from the package sheet's gram targets. */
function energySplit(pkg: PackageDefinition): { p: number; c: number; f: number } {
  const p = mid(pkg.macros.protein) * 4;
  const c = mid(pkg.macros.carbs) * 4;
  const f = mid(pkg.macros.fat) * 9;
  const sum = p + c + f;
  if (!sum) return { p: 34, c: 33, f: 33 };
  const pp = Math.round((p / sum) * 100);
  const cp = Math.round((c / sum) * 100);
  return { p: pp, c: cp, f: 100 - pp - cp };
}

function parts(pkg: PackageDefinition): { what: string; when: string } {
  const [what = pkg.summary, when = ""] = pkg.summary.split(" · ");
  return { what, when };
}

/** Short meal label for the plan tiles (fits one line on phones). */
function shortWhen(when: string): string {
  return when.replace(/^Breakfast\b/i, "Bkfst");
}

const mainMeals = mainMealCount;

/** /plans link carrying the builder's selection (the plan page can preselect from it). */
function planHref(goal: string, code: PackageCode, days: string, perWeek: number): string {
  const q = new URLSearchParams({ goal, plan: code, days, perWeek: String(perWeek) });
  return `${NS.plans}?${q.toString()}`;
}

function MealDots({ pkg }: { pkg: PackageDefinition }) {
  const meals = mainMeals(pkg);
  return (
    <span className={styles.mealsIco} aria-hidden="true">
      {Array.from({ length: 3 }, (_, i) => (
        <i key={i} className={cx(i < meals && styles.on)} />
      ))}
      <i className={styles.snack} />
    </span>
  );
}

function Radio({
  name,
  checked,
  onChange,
  className,
  checkedClassName,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  className: string;
  checkedClassName?: string;
  children: ReactNode;
}) {
  return (
    <label className={cx(className, checked && checkedClassName)} data-checked={checked || undefined}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className={styles.radio} />
      {children}
    </label>
  );
}

const TRUCK = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </svg>
);

/**
 * Goal → plan (A/B/C) → delivery days. Totals are the package-sheet prices
 * (lib/nutrichefPackages.ts); per-day / per-meal / per-week are derived from them.
 */
export function PriceCheckBuilder({ goals, dishCount }: { goals: PriceGoal[]; dishCount: number }) {
  const uid = useId();
  const [goalKey, setGoalKey] = useState<GoalKey>("muscle-gain");
  const [code, setCode] = useState<PackageCode>("B");
  const [duration, setDuration] = useState<PackageDurationKey>("24");
  const [perWeek, setPerWeek] = useState<DaysPerWeek>(6);

  const goal = goals.find((g) => g.key === goalKey) ?? goals[0];
  const family = resolvePackageFamily({ title: goal?.label });
  const packages = useMemo(() => getPackagesForFamily(family), [family]);

  const q = useMemo(() => {
    const pkg = getPackage(family, code);
    const days = Number(duration);
    const total = pkg.pricesAed[duration];
    const perDay = total / days;
    const meals = mainMeals(pkg);
    return {
      pkg,
      days,
      total,
      perDay,
      perMeal: perDay / meals,
      perWeek: perDay * perWeek,
      weeks: Math.round((days / perWeek) * 2) / 2,
      split: energySplit(pkg),
      ...parts(pkg),
    };
  }, [family, code, duration, perWeek]);

  if (!goal) return null;
  const href = planHref(goal.api, code, duration, perWeek);
  const weeksLabel = Number.isInteger(q.weeks) ? `${q.weeks}` : `${Math.floor(q.weeks)}½`;
  const ids = { goal: `${uid}-goal`, tier: `${uid}-tier`, len: `${uid}-len`, days: `${uid}-days`, per: `${uid}-per` };

  return (
    <div className={styles.grid}>
      <div className={styles.builder}>
        {/* 1 · Goal */}
        <div className={styles.step}>
          <span className={styles.stepN} aria-hidden="true">
            1
          </span>
          <div className={styles.stepHead}>
            <h3 id={ids.goal} data-n="1">
              Your goal
            </h3>
            <small>Sets the macros our nutritionist signs off</small>
          </div>
          <div className={styles.stepBody}>
            <div className={styles.goals} role="radiogroup" aria-labelledby={ids.goal}>
              {goals.map((g) => (
                <Radio
                  key={g.key}
                  name={`${uid}-g`}
                  checked={g.key === goalKey}
                  onChange={() => setGoalKey(g.key)}
                  className={cx(styles.goal, `nc-w-${g.wedge}`)}
                  checkedClassName={styles.checked}
                >
                  {g.dish ? (
                    <Plate dish={g.dish} alt="" backdrop="pale" className={styles.goalPlate} sizes="56px" />
                  ) : (
                    <span className={cx("nc-plate nc-plate--pale", styles.goalPlate)} aria-hidden="true" />
                  )}
                  <span className={styles.goalT}>
                    <b>{g.label}</b>
                    <span>{g.hint}</span>
                  </span>
                  <span className={styles.tick} aria-hidden="true">
                    <CheckIcon />
                  </span>
                </Radio>
              ))}
            </div>
          </div>
        </div>

        {/* 2 · Plan (meals a day) */}
        <div className={styles.step}>
          <span className={styles.stepN} aria-hidden="true">
            2
          </span>
          <div className={styles.stepHead}>
            <h3 id={ids.tier} data-n="2">
              How much you eat
            </h3>
            <small>Every plan includes snacks and a detox drink</small>
          </div>
          <div className={styles.stepBody}>
            <div className={styles.seg} role="radiogroup" aria-labelledby={ids.tier} style={THREE}>
              {packages.map((p) => {
                const { when, what } = parts(p);
                return (
                  <Radio
                    key={p.code}
                    name={`${uid}-t`}
                    checked={p.code === code}
                    onChange={() => setCode(p.code)}
                    className={styles.segItem}
                    checkedClassName={styles.checked}
                  >
                    <MealDots pkg={p} />
                    <b>{p.title}</b>
                    <span aria-hidden="true">
                      <span className={styles.whenLong}>{when || `${mainMeals(p)} meals`}</span>
                      <span className={styles.whenShort}>{shortWhen(when) || `${mainMeals(p)} meals`}</span>
                    </span>
                    <span className="nc-sr-only">
                      , {when ? `${when}, ` : ""}
                      {what}
                    </span>
                  </Radio>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3 · Length */}
        <div className={styles.step}>
          <span className={styles.stepN} aria-hidden="true">
            3
          </span>
          <div className={styles.stepHead}>
            <h3 id={ids.len} data-n="3">
              For how long
            </h3>
            <small>20, 24 or 28 delivery days</small>
          </div>
          <div className={cx(styles.stepBody, styles.length)}>
            <div>
              <p className={styles.label} id={ids.days}>
                Delivery days
              </p>
              <div className={cx(styles.seg, styles.segCompact)} role="radiogroup" aria-labelledby={ids.days} style={THREE}>
                {PACKAGE_DURATION_KEYS.map((d) => (
                  <Radio
                    key={d}
                    name={`${uid}-d`}
                    checked={d === duration}
                    onChange={() => setDuration(d)}
                    className={styles.segItem}
                    checkedClassName={styles.checked}
                  >
                    <b>{d} days</b>
                  </Radio>
                ))}
              </div>
            </div>
            <div>
              <p className={styles.label} id={ids.per}>
                Days a week
              </p>
              <div className={cx(styles.seg, styles.segCompact)} role="radiogroup" aria-labelledby={ids.per} style={THREE}>
                {DAYS_PER_WEEK.map((n) => (
                  <Radio
                    key={n}
                    name={`${uid}-w`}
                    checked={n === perWeek}
                    onChange={() => setPerWeek(n)}
                    className={styles.segItem}
                    checkedClassName={styles.checked}
                  >
                    <b>{n} days</b>
                  </Radio>
                ))}
              </div>
            </div>
            <p className={styles.firstDrop}>
              {TRUCK}
              <span>
                {SHOW_SAMPLES ? (
                  <>
                    <Tbc>Order by {SAMPLE_DELIVERY.orderCutoff}</Tbc> for a next-day start.{" "}
                  </>
                ) : null}
                First bag at your door before 10 AM. Days off move your end date, so you get every day you pay for.
              </span>
            </p>
          </div>
        </div>

        {/* ≤1023: pinned price bar (sticks to the viewport bottom while the steps are on screen) */}
        <div className={cx(styles.pbar, `nc-w-${goal.wedge}`)}>
          <span className={styles.pbarThumb} aria-hidden="true">
            {goal.dish ? <Plate dish={goal.dish} alt="" backdrop="bare" sizes="48px" className={styles.pbarPlate} /> : null}
          </span>
          <span className={styles.pbarTxt}>
            <span className={styles.pbarPlan}>
              {goal.label}
              <span className={styles.pbarCode}> · {q.pkg.title}</span>
            </span>
            <span className={styles.pbarPrice}>
              AED <b>{aed(q.perDay)}</b>
              <small> / day</small>
            </span>
          </span>
          <Link className={cx("nc-btn nc-btn-light", styles.pbarCta)} href={href}>
            Build my plan <ArrowIcon className="nc-arrow" />
          </Link>
        </div>
      </div>

      {/* Sticky dark summary */}
      <aside className={cx(styles.summary, `nc-w-${goal.wedge}`)} aria-label="Your plan summary">
        {goal.dish ? <Plate dish={goal.dish} alt="" backdrop="bare" className={styles.sumPlate} sizes="200px" /> : null}
        <div className={styles.sumTop}>
          <span className={cx("nc-eyebrow", styles.sumEyebrow)}>Your plan</span>
          <p className={styles.sumPlan}>
            {goal.label}{" "}
            <em>
              <span className={styles.sumSep} aria-hidden="true">
                ·{" "}
              </span>
              {q.pkg.title}
            </em>
          </p>
          <p className={styles.sumMeta}>
            <span>
              {q.what}
              {q.when ? ` · ${q.when}` : ""}
            </span>
            <span>
              {perWeek} days a week · about {weeksLabel} weeks
            </span>
          </p>
        </div>
        <p className={styles.big}>
          <b>
            <span className={styles.cur}>AED</span>
            {aed(q.perDay)}
          </b>
          <small>per day</small>
        </p>
        <p className="nc-sr-only" aria-live="polite">
          {goal.label}, {q.pkg.title}: AED {aed(q.perDay)} per day, AED {aed(q.total)} for {q.days} delivery days.
        </p>
        <div className={styles.trio}>
          <div>
            <span>Per meal</span>
            <b>AED {aed(q.perMeal)}</b>
          </div>
          <div className={styles.trioOn}>
            <span>Per day</span>
            <b>AED {aed(q.perDay)}</b>
          </div>
          <div>
            <span>Per week</span>
            <b>AED {aed(q.perWeek)}</b>
          </div>
        </div>
        <div className={styles.macros}>
          <MacroBar
            p={q.split.p}
            c={q.split.c}
            f={q.split.f}
            size="lg"
            legend
            label={`Daily energy split: protein ${q.split.p}%, carbs ${q.split.c}%, fat ${q.split.f}%`}
          />
          <p className={styles.kcalLine}>
            {q.pkg.macros.calories} · {q.pkg.macros.protein} protein a day
          </p>
        </div>
        <ul className={styles.incl}>
          <li>
            <CheckIcon />
            Macros set to your goal, signed off by our nutritionist
          </li>
          {dishCount > 0 ? (
            <li>
              <CheckIcon />
              Your pick of {dishCount} dishes on the menu
            </li>
          ) : null}
          <li>
            <CheckIcon />
            Delivered before 10 AM · Dubai, Abu Dhabi, Sharjah &amp; Ajman
          </li>
        </ul>
        <div className={styles.total}>
          <span>
            {q.days} delivery days
          </span>
          <b>AED {aed(q.total)}</b>
        </div>
        <div className={styles.cta}>
          <Link className={cx("nc-btn nc-btn-light nc-btn-lg nc-btn-block", styles.ctaMain)} href={href}>
            Build my plan
            <span className={styles.arrowC} aria-hidden="true">
              <ArrowIcon />
            </span>
          </Link>
          <Link className="nc-btn nc-btn-secondary nc-on-dark nc-btn-block" href={NS.trial}>
            Try the Taste Trial · AED {PRICES.tasteTrial}
          </Link>
          <p className={styles.fine}>No login to see prices. OTP only at checkout.</p>
        </div>
      </aside>
    </div>
  );
}
