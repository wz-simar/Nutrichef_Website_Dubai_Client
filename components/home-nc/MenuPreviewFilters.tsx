"use client";

import { useState, type ReactNode } from "react";
import { Chip, ChipGroup } from "@/components/nc/Chip";
import type { MenuFilterKey } from "./MenuPreview.data";

const ICON = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const ICONS: Record<MenuFilterKey, ReactNode> = {
  hp: (
    <svg {...ICON}>
      <path d="M13 3 5 14h6l-1 7 8-11h-6z" />
    </svg>
  ),
  bal: (
    <svg {...ICON}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4v16M4 12h8" />
    </svg>
  ),
  veg: (
    <svg {...ICON}>
      <path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15" />
      <path d="M5 19 13 11" />
    </svg>
  ),
  chef: (
    <svg {...ICON}>
      <path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" />
    </svg>
  ),
  low: (
    <svg {...ICON}>
      <path d="M4 7h16M7 12h10M10 17h4" />
    </svg>
  ),
};

export interface MenuFilterOption {
  key: MenuFilterKey;
  label: string;
  /** For the live status: "Showing 8 high-protein dishes". */
  noun: string;
  count: number;
}

/**
 * Filter island for the homepage menu preview. The cards are server-rendered
 * children (every name and kcal is in the HTML); this only toggles which ones
 * show, via `data-active` on the grid + CSS (see MenuPreview.module.css).
 * Chips are single-select toggles: pressing the active chip returns to this week's picks.
 */
export function MenuPreviewFilters({
  filters,
  barClassName,
  legendClassName,
  gridClassName,
  children,
}: {
  filters: MenuFilterOption[];
  barClassName?: string;
  legendClassName?: string;
  gridClassName?: string;
  children: ReactNode;
}) {
  const [active, setActive] = useState<MenuFilterKey | null>(null);
  const current = filters.find((f) => f.key === active);
  const status = current ? `Showing ${current.count} ${current.noun} dishes.` : "";

  return (
    <>
      <div className={barClassName}>
        <ChipGroup label="Filter dishes" scroll>
          {filters
            .filter((f) => f.count > 0)
            .map((f) => (
              <Chip key={f.key} active={active === f.key} icon={ICONS[f.key]} onClick={() => setActive((a) => (a === f.key ? null : f.key))}>
                {f.label}
              </Chip>
            ))}
        </ChipGroup>
        <div className={legendClassName} aria-hidden="true">
          <span className="nc-macro nc-macro--p">
            <b>P</b>&nbsp;protein
          </span>
          <span className="nc-macro nc-macro--c">
            <b>C</b>&nbsp;carbs
          </span>
          <span className="nc-macro nc-macro--f">
            <b>F</b>&nbsp;fat
          </span>
        </div>
      </div>
      <p className="nc-sr-only" role="status" aria-live="polite">
        {status}
      </p>
      <ul className={gridClassName} data-active={active ?? undefined} aria-label="Dishes">
        {children}
      </ul>
    </>
  );
}
