"use client";
/**
 * /new-site/plans programme preview ("Preview the <goal> menu"). A fork of the legacy
 * components/PlanPreviewModal.tsx (which the old /plans keeps using, unchanged) with:
 *   - redesign styling (nc tokens, CSS module) instead of the legacy Tailwind look;
 *   - no raw API slug under the title (the legacy modal printed "lose_weight · fat loss"):
 *     only the template's readable dietType, and only when it adds something to the title;
 *   - focus moved to the close button on open, kept inside the dialog (Tab wraps), and returned
 *     to the element that opened it on close; Esc closes;
 *   - no "Open on big screen" link: it went to the old /meal-plans/{id} route and left /new-site.
 * Same props and same data source (public GET /menu/list) as the legacy modal.
 */
import Image from "next/image";
import { type KeyboardEvent as ReactKeyboardEvent, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { cx } from "@/components/nc/cx";
import { CloseIcon } from "@/components/nc/icons";
import { api } from "@/lib/api";
import {
  type ApiRecipe,
  type ApiTemplate,
  displayMealDescription,
  displayMealImage,
  displayMealTitle,
  formatSlotLabel,
  mealNumericField,
  normalizeDaysMeals,
  resolveRecipeId,
  resolveTemplateImage,
  sortMealsBySlot,
  sumInlineMealMacros,
} from "@/lib/mealPlanTemplateDisplay";
import s from "./PlanPreviewModal.module.css";

type PreviewStatus = "loading" | "ready" | "not_found" | "error";

interface LoadResult {
  id: string;
  status: Exclude<PreviewStatus, "loading">;
  template: ApiTemplate | null;
  recipes: ApiRecipe[];
}

const noopSubscribe = () => () => {};

export interface PlanPreviewModalProps {
  planId: string | null;
  planTitle?: string;
  /** Kept for prop compatibility with the legacy modal; the redesign does not show emoji. */
  planEmoji?: string;
  open: boolean;
  onClose: () => void;
  onSelectPlan?: (planId: string) => void;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/** The template's readable diet line ("High-protein plates for GLP-1 support"), unless it only repeats the title. */
function subtitleFor(t: ApiTemplate | null, title: string): string | null {
  const raw = (t?.dietType ?? "").trim();
  if (!raw || /_/.test(raw)) return null;
  const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (norm(raw) === norm(title)) return null;
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function MealCard({ meal, recipe }: { meal: Record<string, unknown>; recipe: ApiRecipe | undefined }) {
  const title = displayMealTitle(meal, recipe);
  const imageUrl = displayMealImage(meal, recipe);
  const slotLabel = formatSlotLabel(meal.slot);
  const desc = displayMealDescription(meal, recipe);
  const cal = mealNumericField(meal, "calories");
  const protein = mealNumericField(meal, "protein");
  const carbs = mealNumericField(meal, "carbs");
  const fat = mealNumericField(meal, "fat");
  const macros: string[] = [];
  if (protein != null) macros.push(`${Math.round(protein)}\u00a0g protein`);
  if (carbs != null) macros.push(`${Math.round(carbs)}\u00a0g carbs`);
  if (fat != null) macros.push(`${Math.round(fat)}\u00a0g fat`);

  return (
    <article className={s.meal}>
      <div className={s.mealMedia}>
        {slotLabel ? <span className={s.slot}>{slotLabel}</span> : null}
        {imageUrl ? (
          <Image src={imageUrl} alt="" fill className={s.mealImg} sizes="(max-width: 640px) 46vw, 200px" />
        ) : null}
      </div>
      <div className={s.mealBody}>
        <h4 className={s.mealTitle}>{title}</h4>
        {cal != null ? (
          <span className="nc-kcal">
            <b>{Math.round(cal).toLocaleString("en-US")}</b> kcal
          </span>
        ) : null}
        {macros.length ? <p className={s.mealMacros}>{macros.join(" · ")}</p> : null}
        {desc ? <p className={s.mealDesc}>{desc}</p> : null}
      </div>
    </article>
  );
}

export function PlanPreviewModal({ planId, planTitle, open, onClose, onSelectPlan }: PlanPreviewModalProps) {
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  /* One fetch result per opened plan id; anything else reads as "loading". */
  const [result, setResult] = useState<LoadResult | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open || !planId) return;
    let alive = true;
    const id = planId;
    const done = (r: Omit<LoadResult, "id">) => {
      if (alive) setResult({ id, ...r });
    };
    api
      .get<{ recipes?: ApiRecipe[]; templates?: ApiTemplate[] }>("/menu/list", { noAuth: true })
      .then((res) => {
        const t = (res.data?.templates ?? []).find((x) => x._id === id) ?? null;
        if (!t) done({ status: "not_found", template: null, recipes: [] });
        else done({ status: "ready", template: t, recipes: res.data?.recipes ?? [] });
      })
      .catch(() => done({ status: "error", template: null, recipes: [] }));
    return () => {
      alive = false;
    };
  }, [open, planId]);

  const current = open && result && result.id === planId ? result : null;
  const status: PreviewStatus = current ? current.status : "loading";
  const template = current?.template ?? null;
  const recipes = current?.recipes;

  const recipeById = useMemo(() => {
    const m = new Map<string, ApiRecipe>();
    for (const r of recipes ?? []) m.set(r._id, r);
    return m;
  }, [recipes]);

  const visible = mounted && open && Boolean(planId);

  /* Focus: into the dialog on open, back to the opener on close. Scroll lock + Esc while open. */
  useEffect(() => {
    if (!visible) return;
    returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const frame = requestAnimationFrame(() => closeRef.current?.focus());
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      const el = returnTo.current;
      returnTo.current = null;
      if (el && el.isConnected) el.focus();
    };
  }, [visible, onClose]);

  /* Tab / Shift+Tab wrap inside the dialog. */
  const onDialogKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !dialogRef.current) return;
    const items = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!visible || !planId) return null;

  const cover = template ? resolveTemplateImage(template) : null;
  const title = template?.title || planTitle || "Meal plan";
  const subtitle = subtitleFor(template, title);
  const grams = template ? sumInlineMealMacros(template.structure ?? {}) : null;
  const nutrition = template?.structure?.nutrition as { calories?: number } | undefined;
  const calories =
    nutrition?.calories && nutrition.calories > 0
      ? Math.round(nutrition.calories)
      : grams
        ? Math.round(grams.p * 4 + grams.c * 4 + grams.f * 9)
        : null;
  const days = template
    ? normalizeDaysMeals(template.structure ?? {}).map((d) => ({ label: d.label, meals: sortMealsBySlot(d.meals) }))
    : [];
  const totalMeals = days.reduce((n, d) => n + d.meals.length, 0);

  return createPortal(
    <div className={cx("nc", s.layer)} role="presentation">
      <button type="button" tabIndex={-1} aria-hidden="true" className={s.scrim} onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-preview-title"
        aria-describedby={subtitle ? "plan-preview-sub" : undefined}
        className={s.dialog}
        onKeyDown={onDialogKeyDown}
      >
        <header className={s.head}>
          {status === "ready" && cover ? (
            <span className={s.cover} aria-hidden="true">
              <Image src={cover} alt="" fill sizes="72px" className={s.coverImg} />
            </span>
          ) : null}
          <div className={s.headTxt}>
            <span className={s.eyebrow}>Programme menu</span>
            <h2 id="plan-preview-title" className={s.title}>
              {title}
            </h2>
            {subtitle ? (
              <p id="plan-preview-sub" className={s.sub}>
                {subtitle}
              </p>
            ) : null}
          </div>
          <button ref={closeRef} type="button" className={s.close} onClick={onClose} aria-label="Close preview">
            <CloseIcon aria-hidden="true" />
          </button>
        </header>

        <div className={s.body}>
          {status === "loading" ? (
            <p className={s.state} role="status">
              <span className={s.spinner} aria-hidden="true" />
              Loading the menu…
            </p>
          ) : null}
          {status === "error" ? (
            <p className={s.state} role="alert">
              We couldn’t load this menu right now. You can still select the programme and continue.
            </p>
          ) : null}
          {status === "not_found" ? (
            <p className={s.state}>Detailed meals for this programme aren’t published yet. You can still select it and continue.</p>
          ) : null}

          {status === "ready" && template ? (
            <>
              <ul className={s.chips} aria-label="Programme overview">
                {calories != null && calories > 0 ? (
                  <li className={s.chipStrong}>~{calories.toLocaleString("en-US")} kcal a day</li>
                ) : null}
                {grams ? (
                  <>
                    <li>{Math.round(grams.p)} g protein</li>
                    <li>{Math.round(grams.c)} g carbs</li>
                    <li>{Math.round(grams.f)} g fat</li>
                  </>
                ) : null}
                {days.length ? (
                  <li>
                    {days.length} day{days.length === 1 ? "" : "s"} · {totalMeals} meals
                  </li>
                ) : null}
              </ul>
              <p className={s.lead}>The programme’s full menu, day by day. Dishes and nutrition come from the live menu.</p>

              {days.length && totalMeals ? (
                days.map((day) => (
                  <section key={day.label} className={s.day} aria-label={day.label}>
                    <div className={s.dayHead}>
                      <h3>{day.label}</h3>
                      <span>
                        {day.meals.length} meal{day.meals.length === 1 ? "" : "s"}
                      </span>
                    </div>
                    {day.meals.length ? (
                      <div className={s.grid}>
                        {day.meals.map((meal, i) => {
                          const rid = resolveRecipeId(meal) ?? "";
                          return <MealCard key={`${day.label}-${rid || i}-${i}`} meal={meal} recipe={rid ? recipeById.get(rid) : undefined} />;
                        })}
                      </div>
                    ) : (
                      <p className={s.state}>No meals listed for this day yet.</p>
                    )}
                  </section>
                ))
              ) : (
                <p className={s.state}>The meal line-up for this programme is still being finalised.</p>
              )}
            </>
          ) : null}
        </div>

        <footer className={s.foot}>
          {onSelectPlan ? (
            <button
              type="button"
              className="nc-btn nc-btn-primary"
              onClick={() => {
                onSelectPlan(planId);
                onClose();
              }}
            >
              Select this plan
            </button>
          ) : null}
          <button type="button" className={cx("nc-btn", onSelectPlan ? "nc-btn-ghost" : "nc-btn-primary")} onClick={onClose}>
            Keep browsing
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
