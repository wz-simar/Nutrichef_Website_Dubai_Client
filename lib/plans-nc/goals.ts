/**
 * Goals for the public plan builder: the 6 primary tiles (same keys, api values and wedges as the
 * homepage goal cards) + mapping to backend templates (signed in or public catalogue) and to the
 * package family (signed out, no template).
 *
 * ?goal= accepts what the site links with today:
 *   homepage goal cards / price check: the onboarding api value  (fatloss, muscle_gain, maintenance,
 *                                       diabetic, glp1, vegetarian)  — GoalCards.data.ts goalPlanHref
 *   lead-capture landing:              a label slug                  (fat-loss, muscle-gain, balanced …)
 *   any other onboarding api value     (gut_health, thyroid, pcos_pcod, pregnancy, custom …) selects
 *                                       that programme under "More programmes".
 */
import { GOAL_CARDS } from "@/components/home-nc/GoalCards.data";
import { iconForTemplate } from "@/lib/mealPlanTemplateDisplay";
import { resolvePackageFamily, type PackageFamily } from "@/lib/nutrichefPackages";
import { resolvePlanIdForGoal } from "@/lib/resolvePlanFromGoal";
import { matchPlanIdForGoal } from "./matchPlan";
import type { BackendPlan, CatalogueTemplate, GoalId, Programme } from "./types";

export const DEFAULT_GOAL: GoalId = "fat-loss";

/** Tile subtitles from mockup 07. */
const TAGLINES: Record<GoalId, string> = {
  "fat-loss": "Lean, high protein",
  "muscle-gain": "More protein, bigger plates",
  balanced: "Everyday healthy eating",
  diabetic: "Steady, lower-carb days",
  glp1: "Small, protein-first portions",
  vegetarian: "Plant-forward, no meat or fish",
};

export interface PlanGoalDef {
  id: GoalId;
  label: string;
  tagline: string;
  desc: string;
  /** Onboarding `user.goal` api value; what the homepage sends as ?goal=. */
  api: string;
  family: PackageFamily;
  wedge: (typeof GOAL_CARDS)[number]["wedge"];
}

/** The 6 primary tiles, in homepage order. */
export const PLAN_GOALS: PlanGoalDef[] = GOAL_CARDS.map((g) => ({
  id: g.key,
  label: g.label,
  tagline: TAGLINES[g.key],
  desc: g.desc,
  api: g.api,
  family: g.family,
  wedge: g.wedge,
}));

export const GOAL_IDS: GoalId[] = PLAN_GOALS.map((g) => g.id);

export function isGoalId(v: unknown): v is GoalId {
  return typeof v === "string" && (GOAL_IDS as string[]).includes(v);
}

export function goalDef(id: GoalId): PlanGoalDef {
  return PLAN_GOALS.find((g) => g.id === id) ?? PLAN_GOALS[0];
}

export function familyForGoal(id: GoalId): PackageFamily {
  return goalDef(id).family;
}

/** Onboarding / profile goal api value → primary tile, or null for "More programmes" goals. */
const PROFILE_TO_GOAL: Record<string, GoalId> = {
  fatloss: "fat-loss",
  lose_weight: "fat-loss",
  muscle_gain: "muscle-gain",
  gain_muscle: "muscle-gain",
  weight_gain: "muscle-gain",
  maintenance: "balanced",
  maintain: "balanced",
  health: "balanced",
  balanced: "balanced",
  diabetic: "diabetic",
  glp1: "glp1",
  vegetarian: "vegetarian",
};

export function goalIdForProfileGoal(api: string | null | undefined): GoalId | null {
  const k = (api ?? "").trim().toLowerCase();
  return PROFILE_TO_GOAL[k] ?? null;
}

export type GoalParam =
  | { kind: "goal"; goalId: GoalId }
  /** A non-primary programme, by onboarding api value (resolved against templates later). */
  | { kind: "programme"; goalApi: string };

/** Parses ?goal= (api value, GoalId or label slug). */
export function parseGoalParam(raw: string | null | undefined): GoalParam | null {
  const v = (raw ?? "").trim().toLowerCase();
  if (!v) return null;
  if (isGoalId(v)) return { kind: "goal", goalId: v };
  const fromApi = goalIdForProfileGoal(v) ?? goalIdForProfileGoal(v.replace(/-/g, "_"));
  if (fromApi) return { kind: "goal", goalId: fromApi };
  const bySlug = PLAN_GOALS.find(
    (g) => g.label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") === v,
  );
  if (bySlug) return { kind: "goal", goalId: bySlug.id };
  if (/^balanced/.test(v)) return { kind: "goal", goalId: "balanced" };
  if (/^[a-z0-9_-]{2,40}$/.test(v)) return { kind: "programme", goalApi: v.replace(/-/g, "_") };
  return null;
}

type TemplateLike = { _id: string; title?: string; goalType?: string; dietType?: string };

/**
 * Template for a goal tile. Vegetarian has no template of its own today: every programme has a
 * vegetarian rotation, so it maps to a vegetarian template when one exists, else Balanced.
 */
export function templateIdForGoal(goalId: GoalId, templates: readonly TemplateLike[]): string | null {
  const list = [...templates];
  if (!list.length) return null;
  if (goalId === "vegetarian") {
    return (
      matchPlanIdForGoal(list, "vegetarian") ??
      matchPlanIdForGoal(list, "maintenance") ??
      resolvePlanIdForGoal(list, "maintenance")
    );
  }
  return resolvePlanIdForGoal(list, goalDef(goalId).api) || null;
}

/** The primary tile whose template is `templateId` (first match in tile order), else null. */
export function goalIdForTemplate(templateId: string, templates: readonly TemplateLike[]): GoalId | null {
  for (const g of PLAN_GOALS) {
    if (g.id === "vegetarian") continue; // vegetarian borrows Balanced; Balanced wins the reverse map
    if (templateIdForGoal(g.id, templates) === templateId) return g.id;
  }
  return null;
}

/** Finds a programme's template after sign-in: by id, then onboarding goal, then exact title. */
export function resolveProgrammeTemplateId(
  hint: { id?: string | null; goalApi?: string | null; title?: string | null },
  templates: readonly TemplateLike[],
): string | null {
  const list = [...templates];
  if (!list.length) return null;
  if (hint.id && list.some((t) => t._id === hint.id)) return hint.id;
  if (hint.goalApi) {
    const m = matchPlanIdForGoal(list, hint.goalApi);
    if (m) return m;
  }
  const title = (hint.title ?? "").trim().toLowerCase();
  if (title) {
    const t = list.find((x) => (x.title ?? "").trim().toLowerCase() === title);
    if (t) return t._id;
  }
  return null;
}

/** Package family of a template (same rule as the backend quote). */
export function familyForTemplate(t: TemplateLike | null | undefined, fallbackGoal: GoalId): PackageFamily {
  if (!t) return familyForGoal(fallbackGoal);
  return resolvePackageFamily({ title: t.title, goalType: t.goalType, dietType: t.dietType });
}

/* ---------- programmes (old page mapping, kept exactly) ------------------------------------ */

function formatApiLabel(value: string | undefined): string {
  if (!value?.trim()) return "";
  return value
    .replace(/[-_]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

export function buildPlanDescription(goalType?: string, dietType?: string): string {
  const goal = formatApiLabel(goalType);
  const diet = formatApiLabel(dietType);
  if (goal && diet) return `${goal} • ${diet}`;
  return goal || diet || "Customized meal plan";
}

export function planCalories(p: Pick<BackendPlan, "structure">): number | null {
  const n = p.structure?.nutrition;
  if (!n) return null;
  if (n.calories && n.calories > 0) return Math.round(n.calories);
  const kcal = (n.protein ?? 0) * 4 + (n.carbs ?? 0) * 4 + (n.fat ?? 0) * 9;
  return kcal > 0 ? Math.round(kcal) : null;
}

/** Slims a template for the client (drops the heavy structure). */
export function toCatalogueTemplate(p: BackendPlan): CatalogueTemplate {
  return { _id: p._id, title: p.title, goalType: p.goalType, dietType: p.dietType, kcal: planCalories(p) };
}

/**
 * Visible programmes, exactly as the old /plans built them: endometriosis hidden, the PCOD / PCOS
 * templates collapsed into one "PCOS / Hormonal health" row (the first one wins).
 */
/** One template as a programme row (old page mapping), before the endometriosis / PCOS rules. */
export function programmeFromTemplate(p: CatalogueTemplate | BackendPlan): Programme {
  const key = (p.dietType || p.goalType || p.title || "").toLowerCase();
  const kcal = "kcal" in p ? p.kcal : planCalories(p);
  return {
    id: p._id,
    title: p.title,
    desc: buildPlanDescription(p.goalType, p.dietType),
    emoji: iconForTemplate(p),
    style: key.includes("custom") ? "custom" : "default",
    kcal,
    isTemplate: true,
  };
}

export function toProgrammes(templates: readonly (CatalogueTemplate | BackendPlan)[]): Programme[] {
  const mapped: Programme[] = templates.map(programmeFromTemplate);
  let keptHormonal = false;
  return mapped.flatMap((plan) => {
    const blob = `${plan.title} ${plan.desc}`;
    if (/endometriosis/i.test(blob)) return [];
    if (!/pcod|pcos/i.test(blob)) return [plan];
    if (keptHormonal) return [];
    keptHormonal = true;
    return [{ ...plan, title: "PCOS / Hormonal health", desc: "Hormone-balancing meals" }];
  });
}

/** Static programmes (the old FALLBACK_PLAN_TYPES) for when no template list could be loaded. */
export const FALLBACK_PROGRAMMES: Programme[] = [
  { id: "fat-loss", title: "Fat Loss", desc: "Calorie-controlled meals that melt fat, not muscle", emoji: "🔥", goalApi: "fatloss" },
  { id: "muscle-gain", title: "Muscle Gain", desc: "Protein-forward plates built for strength", emoji: "💪", goalApi: "muscle_gain" },
  { id: "balanced", title: "Balanced Diet", desc: "Everyday nutrition, perfectly proportioned", emoji: "🥗", goalApi: "maintenance" },
  { id: "diabetic", title: "Diabetic Friendly", desc: "Low-GI meals that keep blood sugar steady", emoji: "❤️", goalApi: "diabetic" },
  { id: "detox", title: "Body Detox", desc: "Clean, plant-rich meals that reset your system", emoji: "🌿", goalApi: "detox" },
  { id: "gut", title: "Gut Health", desc: "Fibre and ferment-rich food for a happy gut", emoji: "🦠", goalApi: "gut_health" },
  { id: "age", title: "Age Reverse", desc: "Antioxidant-dense menus for longevity", emoji: "⏳", goalApi: "age_reverse" },
  { id: "custom", title: "Customized Meal Plan", desc: "Built with our chef around your exact needs", emoji: "👨‍🍳", goalApi: "custom" },
  { id: "pcod-pcos", title: "PCOS / Hormonal health", desc: "Hormone-balancing meals", emoji: "🌸", goalApi: "pcos_pcod" },
  { id: "thyroid", title: "Thyroid Care", desc: "Nutrient-targeted meals that support thyroid function", emoji: "🦋", goalApi: "thyroid" },
  { id: "pregnancy", title: "Pregnancy Nutrition", desc: "Wholesome, doctor-informed meals for every trimester", emoji: "🤰", goalApi: "pregnancy" },
  { id: "anti-inflammatory", title: "Anti-Inflammatory", desc: "Meals that calm chronic inflammation", emoji: "🫒", goalApi: "anti_inflammatory" },
  { id: "glp1", title: "GLP-1 Support", desc: "High-protein plates for GLP-1 support", emoji: "⚖️", goalApi: "glp1" },
].map((p) => ({ ...p, style: p.id === "custom" ? "custom" : "default", kcal: null, isTemplate: false }) as Programme);

const FALLBACK_PRIMARY_IDS = new Set(["fat-loss", "muscle-gain", "balanced", "diabetic", "glp1"]);

/**
 * "More programmes": every visible programme that no primary tile maps to. With no templates,
 * the static fallback list minus the primary goals.
 */
export function moreProgrammes(programmes: readonly Programme[], templates: readonly TemplateLike[]): Programme[] {
  if (!templates.length) return FALLBACK_PROGRAMMES.filter((p) => !FALLBACK_PRIMARY_IDS.has(p.id));
  const primary = new Set(PLAN_GOALS.map((g) => templateIdForGoal(g.id, templates)).filter(Boolean));
  return programmes.filter((p) => !primary.has(p.id));
}
