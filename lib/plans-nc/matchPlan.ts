import { resolvePlanIdForGoal, type GoalResolvablePlan } from "@/lib/resolvePlanFromGoal";

/** Id no real template uses; marks "nothing scored above zero". */
const NO_MATCH_ID = "\u0000nc-no-match";

/**
 * Like resolvePlanIdForGoal, but returns null when no template matches the goal at all
 * (resolvePlanIdForGoal falls back to the first plan). Used by the public plan builder
 * to tell "no template for this goal" apart from a real match.
 *
 * Reuses the shared matcher instead of copying it: a blank sentinel goes first and scores 0,
 * so it is only returned when no real template scores above 0 (ties keep the first template,
 * exactly as resolvePlanIdForGoal does).
 */
export function matchPlanIdForGoal<T extends GoalResolvablePlan>(
  plans: T[],
  goal: string | null | undefined,
): string | null {
  if (!plans.length || !(goal || "").trim()) return null;
  const sentinel = { _id: NO_MATCH_ID } as T;
  const id = resolvePlanIdForGoal([sentinel, ...plans], goal);
  return id === NO_MATCH_ID ? null : id;
}
