"use client";

import { useId, type CSSProperties } from "react";
import { Chip } from "@/components/nc/Chip";
import { cx } from "@/components/nc/cx";
import { GOALS, KCAL_CAP, KCAL_STEP, SORTS, kcalLabel, type MenuFilters, type MenuGoal, type SortKey } from "./menu-data";
import s from "./MenuBrowser.module.css";

type Patch = (p: Partial<MenuFilters>) => void;

/** Goal chips (single choice; pressing the active one clears it). */
export function GoalChips({ goal, onChange, className }: { goal: MenuGoal | null; onChange: Patch; className?: string }) {
  return (
    <div className={cx("nc-chips", s.chips, className)} role="group" aria-label="Goal">
      {GOALS.map((g) => (
        <Chip
          key={g.key}
          active={goal === g.key}
          className={cx(s.gchip, `nc-w-${g.wedge}`)}
          icon={<i aria-hidden="true" />}
          onClick={() => onChange({ goal: goal === g.key ? null : g.key })}
        >
          {g.label}
        </Chip>
      ))}
    </div>
  );
}

/** Dual-thumb kcal range built from two native range inputs (keyboard + AT for free). */
export function KcalRange({
  min,
  max,
  onChange,
  label = "kcal",
  hideLabel,
  className,
}: {
  min: number;
  max: number;
  onChange: Patch;
  label?: string;
  hideLabel?: boolean;
  className?: string;
}) {
  const id = useId();
  const a = (min / KCAL_CAP) * 100;
  const b = (max / KCAL_CAP) * 100;
  const valueText = (v: number) => (v >= KCAL_CAP ? `${KCAL_CAP}+ kcal` : `${v} kcal`);
  return (
    <div className={cx(s.krange, className)} role="group" aria-labelledby={`${id}-l`}>
      <span id={`${id}-l`} className={cx(s.label, hideLabel && "nc-sr-only")}>
        {label}
      </span>
      <div className={s.track} style={{ "--a": a, "--b": b } as CSSProperties}>
        <span className={s.fill} aria-hidden="true" />
        <input
          type="range"
          className={cx(s.range, min > KCAL_CAP / 2 && s.rangeTop)}
          min={0}
          max={KCAL_CAP}
          step={KCAL_STEP}
          value={min}
          aria-label="Minimum kcal per dish"
          aria-valuetext={valueText(min)}
          onChange={(e) => onChange({ kcalMin: Math.min(Number(e.target.value), max - KCAL_STEP) })}
        />
        <input
          type="range"
          className={s.range}
          min={0}
          max={KCAL_CAP}
          step={KCAL_STEP}
          value={max}
          aria-label="Maximum kcal per dish"
          aria-valuetext={valueText(max)}
          onChange={(e) => onChange({ kcalMax: Math.max(Number(e.target.value), min + KCAL_STEP) })}
        />
      </div>
      <output className={cx(s.kval, "nc-num")} aria-live="off">
        {kcalLabel({ kcalMin: min, kcalMax: max })}
      </output>
    </div>
  );
}

const LeafIcon = () => (
  <svg className={s.vegMark} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 19c0-8 5-13 14-14-.5 9-6 14-14 14z" />
    <path d="M5 19c3-4 6-7 10-9.5" />
  </svg>
);

/** Vegetarian-only switch (role=switch). */
export function VegSwitch({ on, onChange }: { on: boolean; onChange: Patch }) {
  return (
    <button type="button" role="switch" aria-checked={on} className={s.switch} onClick={() => onChange({ veg: !on })}>
      <span className={s.switchTrack} aria-hidden="true">
        <span className={s.switchThumb} />
      </span>
      <LeafIcon />
      Vegetarian only
    </button>
  );
}

/** Sort as a compact native select (desktop bar). */
export function SortSelect({ sort, onChange }: { sort: SortKey; onChange: Patch }) {
  const id = useId();
  return (
    <div className={s.sort}>
      <label htmlFor={id}>Sort:</label>
      <select id={id} value={sort} onChange={(e) => onChange({ sort: e.target.value as SortKey })}>
        {SORTS.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}

/** Sort as native radios styled as chips (mobile sheet). */
export function SortChips({ sort, onChange }: { sort: SortKey; onChange: Patch }) {
  const name = useId();
  return (
    <div className={cx("nc-chips", s.chips)} role="radiogroup" aria-label="Sort by">
      {SORTS.map((o) => (
        <label key={o.key} className={cx("nc-chip", s.radioChip, sort === o.key && "nc-is-active")}>
          <input
            type="radio"
            className="nc-sr-only"
            name={name}
            value={o.key}
            checked={sort === o.key}
            onChange={() => onChange({ sort: o.key })}
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}
