/**
 * Keyboard support shared by the builder's radio groups (goal, package, length, programmes):
 * WAI-ARIA radio pattern with a roving tabindex. Arrow keys move AND select (like native radios),
 * Home/End jump to the ends, Space/Enter select the focused option.
 */
import type { KeyboardEvent } from "react";

const STEP: Record<string, 1 | -1> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** tabIndex for option `index`: the checked one, or the first when nothing in the group is checked. */
export function rovingTabIndex(index: number, checkedIndex: number): 0 | -1 {
  return index === (checkedIndex >= 0 ? checkedIndex : 0) ? 0 : -1;
}

/**
 * onKeyDown for an element with role="radio" inside role="radiogroup".
 * `select(i)` receives the index (DOM order) of the option to select.
 */
export function radioKeyDown(e: KeyboardEvent<HTMLElement>, select: (index: number) => void): void {
  const group = e.currentTarget.closest('[role="radiogroup"]');
  if (!group) return;
  const radios = Array.from(group.querySelectorAll<HTMLElement>('[role="radio"]')).filter(
    (el) => el.getAttribute("aria-disabled") !== "true",
  );
  const n = radios.length;
  const i = radios.indexOf(e.currentTarget);
  if (!n || i < 0) return;

  let next: number | null = null;
  if (e.key in STEP) next = (i + STEP[e.key] + n) % n;
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = n - 1;
  else if ((e.key === " " || e.key === "Enter") && e.currentTarget.tagName !== "BUTTON") next = i;
  if (next == null) return;

  e.preventDefault();
  select(next);
  radios[next].focus();
}
