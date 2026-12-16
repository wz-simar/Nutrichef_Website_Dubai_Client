"use client";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { cx } from "@/components/nc/cx";
import { CheckIcon } from "@/components/nc/icons";
import { STEP_IDS, STEP_ORDER, type StepKey } from "./StepperHead";
import s from "./Stepper.module.css";

export type StepperStatus = "done" | "preset" | "upcoming";

export interface StepperItem {
  key: StepKey;
  label: string;
  /** Second line: the current value ("Fat Loss", "20 days · pre-set") or a hint. */
  sub: string;
  status: StepperStatus;
}

/** Long names for the phone stepper's "Step 2 of 5 · Choose your plan". */
const PHONE_TITLE: Record<StepKey, string> = {
  goal: "Pick your goal",
  plan: "Choose your plan",
  length: "Set your length",
  addons: "Add extras",
  summary: "Delivery & pay",
};

/** State word for assistive tech; the visible "· pre-set" in a sub-line is not repeated. */
const STATE_WORD: Record<StepperStatus, string> = { done: "done", preset: "pre-set", upcoming: "" };

/**
 * "Length: 20 days, pre-set, step 3 of 5" — one short accessible name per stepper link (starts with
 * the visible label, so voice control matches it; the visible text itself is aria-hidden).
 */
function stepName(it: StepperItem, i: number, withSub: boolean): string {
  const sub = it.sub.replace(/\s*·\s*pre-set$/i, "").trim();
  return [`${it.label}${withSub && sub ? `: ${sub}` : ""}`, STATE_WORD[it.status], `step ${i + 1} of 5`].filter(Boolean).join(", ");
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function anchorTop(): number {
  // Step sections carry scroll-margin-top = header + sticky stepper (PlanBuilder.module.css).
  const first = document.getElementById(STEP_IDS.goal);
  const v = first ? parseFloat(getComputedStyle(first).scrollMarginTop || "0") : 0;
  return Number.isFinite(v) && v > 0 ? v : 160;
}

/**
 * Scroll spy: the step whose section has reached the band just under the sticky stepper.
 * Returns "goal" until the builder is scrolled to.
 */
export function useActiveStep(): StepKey {
  const [active, setActive] = useState<StepKey>("goal");
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const line = anchorTop() + 48;
      let current: StepKey = "goal";
      for (const key of STEP_ORDER) {
        const el = document.getElementById(STEP_IDS[key]);
        if (el && el.getBoundingClientRect().top <= line) current = key;
      }
      // Reaching the bottom of the page counts as the last step.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        const last = document.getElementById(STEP_IDS.summary);
        if (last && last.getBoundingClientRect().top < window.innerHeight) current = "summary";
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return active;
}

function jump(e: MouseEvent<HTMLAnchorElement>, key: StepKey) {
  const el = document.getElementById(STEP_IDS[key]);
  if (!el) return; // let the browser follow the hash
  e.preventDefault();
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${STEP_IDS[key]}`);
  // Move focus to the step heading so keyboard and screen-reader users land there too.
  const heading = el.querySelector<HTMLElement>("h2");
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }
}

/**
 * The 5-step progress bar (mockup .stepper / .stepper-m). Sticks under the site header while the
 * builder scrolls; when stuck it compacts (and on desktop narrows to the left column so the sticky
 * summary keeps its place). Each step is a link that jumps to its section.
 */
export function Stepper({ items, active, goalLabel }: { items: StepperItem[]; active: StepKey; goalLabel: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const mRef = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);
  const [restH, setRestH] = useState<number | null>(null);

  // Reserve the resting height so compacting while stuck never shifts the page.
  useIsoLayoutEffect(() => {
    const measure = () => {
      if (wrapRef.current?.dataset.stuck === "true") return;
      const el = [navRef.current, mRef.current].find((x) => x && x.offsetParent !== null);
      if (el) setRestH(el.offsetHeight);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const el = wrapRef.current;
      if (!el) return;
      const top = parseFloat(getComputedStyle(el).top || "0");
      const r = el.getBoundingClientRect();
      const parent = el.parentElement?.getBoundingClientRect();
      // stuck = pinned at its sticky offset while its container still continues below
      setStuck(r.top <= top + 0.5 && (!parent || parent.bottom > r.bottom + 8) && window.scrollY > 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const activeIndex = Math.max(0, STEP_ORDER.indexOf(active));
  const activeItem = items[activeIndex];

  return (
    <div
      ref={wrapRef}
      className={cx(s.wrap, stuck && s.stuck)}
      data-stuck={stuck ? "true" : "false"}
      style={restH ? { height: restH } : undefined}
    >
      <div className="nc-container">
        {/* desktop / tablet */}
        <nav ref={navRef} className={s.stepper} aria-label="Plan builder progress">
          <ol>
            {items.map((it, i) => {
              const isActive = i === activeIndex;
              return (
                <li
                  key={it.key}
                  className={cx(
                    s.step,
                    it.status === "done" && s.isDone,
                    it.status === "preset" && s.isPreset,
                    it.status === "upcoming" && s.isUpcoming,
                    isActive && s.isActive,
                  )}
                >
                  <a
                    className={s.pill}
                    href={`#${STEP_IDS[it.key]}`}
                    aria-current={isActive ? "step" : undefined}
                    aria-label={stepName(it, i, true)}
                    onClick={(e) => jump(e, it.key)}
                  >
                    <span className={s.dot} aria-hidden="true">
                      {it.status === "done" ? <CheckIcon /> : i + 1}
                    </span>
                    <span className={s.txt} aria-hidden="true">
                      <b>{it.label}</b>
                      <span>{it.sub}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* phones */}
        <nav ref={mRef} className={s.stepperM} aria-label="Plan builder progress (compact)">
          <p className={s.mTop}>
            <b>
              Step {activeIndex + 1} of 5 · <span className={s.mLong}>{PHONE_TITLE[activeItem?.key ?? "goal"]}</span>
              {/* stuck (one slim row): the short step label instead of the long title */}
              <span className={s.mShort}>
                {activeItem?.label ?? "Goal"}
              </span>
            </b>
            <span>Goal: {goalLabel}</span>
          </p>
          <ol className={s.mList}>
            {items.map((it, i) => {
              const isActive = i === activeIndex;
              return (
                <li key={it.key}>
                  <a
                    href={`#${STEP_IDS[it.key]}`}
                    aria-current={isActive ? "step" : undefined}
                    aria-label={stepName(it, i, false)}
                    onClick={(e) => jump(e, it.key)}
                    className={cx(
                      s.mItem,
                      it.status === "done" && s.mOn,
                      it.status === "preset" && s.mPre,
                      isActive && s.mNow,
                    )}
                  >
                    <i aria-hidden="true" />
                    <span aria-hidden="true">{it.label}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </div>
  );
}
