"use client";

import Image from "next/image";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Button } from "@/components/nc/Button";
import { cx } from "@/components/nc/cx";
import { ArrowIcon, CloseIcon } from "@/components/nc/icons";
import { WedgeDial } from "@/components/nc/WedgeDial";
import type { DishCategory } from "@/lib/redesign/types";
import { GoalChips, KcalRange, SortChips, SortSelect, VegSwitch } from "./FilterControls";
import { MenuCard } from "./MenuCard";
import {
  CATEGORY_LABEL,
  DEFAULT_FILTERS,
  GOALS,
  KCAL_CAP,
  PAGE_SIZE,
  SORTS,
  applyFilters,
  buildQuery,
  hasNarrowing,
  isDefaultFilters,
  kcalLabel,
  parseQuery,
  type CategoryTab,
  type MenuDish,
  type MenuFilters,
} from "./menu-data";
import s from "./MenuBrowser.module.css";
import { UrlSync } from "./UrlSync";
import { NS } from "@/lib/redesign/routes";

/** Number of cards before the Chef's picks band in the default view. */
const PICKS_AFTER = 8;

type TabKey = DishCategory | "all";

function pageList(current: number, last: number): (number | "gap")[] {
  if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);
  const set = new Set([1, 2, last, current - 1, current, current + 1].filter((n) => n >= 1 && n <= last));
  if (current <= 3) [3, 4].forEach((n) => set.add(n));
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The /menu filter island. Every dish arrives server-rendered in recommended
 * order; this component filters, sorts and visually paginates them, and keeps
 * the URL query in sync so a filtered view can be shared.
 */
export function MenuBrowser({
  dishes,
  tabs,
  picks,
}: {
  dishes: MenuDish[];
  tabs: CategoryTab[];
  /** Server-rendered Chef's picks band, shown inside the default view. */
  picks?: ReactNode;
}) {
  const [filters, setFilters] = useState<MenuFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [extra, setExtra] = useState(0);
  const [stuck, setStuck] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const anchorRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  /** Last query string read from / written to the URL (null until the URL was read). */
  const lastQs = useRef<string | null>(null);

  const results = useMemo(() => applyFilters(dishes, filters), [dishes, filters]);
  const total = results.length;
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, lastPage);
  const start = (safePage - 1) * PAGE_SIZE;
  const end = Math.min(total, start + PAGE_SIZE * (extra + 1));
  const isDefault = isDefaultFilters(filters);
  const canClear = hasNarrowing(filters) || filters.sort !== "recommended";
  const showPicks = Boolean(picks) && isDefault && start === 0 && total > PICKS_AFTER;

  /* ---------- URL <-> state ---------------------------------------- */

  const applyQuery = useCallback((qs: string) => {
    if (qs === lastQs.current) return;
    lastQs.current = qs;
    const parsed = parseQuery(new URLSearchParams(qs));
    setFilters(parsed.filters);
    setPage(parsed.page);
    setExtra(0);
  }, []);

  useEffect(() => {
    if (lastQs.current === null) return; // never overwrite a URL we have not read yet
    const qs = buildQuery(filters, safePage);
    if (qs === lastQs.current) return;
    const t = window.setTimeout(() => {
      lastQs.current = qs;
      const url = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
      window.history.replaceState(null, "", url);
    }, 250);
    return () => window.clearTimeout(t);
  }, [filters, safePage]);

  /* ---------- sticky bar shadow ------------------------------------ */

  useEffect(() => {
    const el = anchorRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const hh = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nc-header-h"), 10) || 76;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < hh + 2), {
      rootMargin: `-${hh + 1}px 0px 0px 0px`,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /** Brings the top of the results back under the sticky bar if the user scrolled past it. */
  const scrollToBrowse = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const hh = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nc-header-h"), 10) || 76;
    if (el.getBoundingClientRect().top < hh) {
      el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    }
  }, []);

  const patch = useCallback((p: Partial<MenuFilters>) => {
    setFilters((f) => ({ ...f, ...p }));
    setPage(1);
    setExtra(0);
  }, []);

  const clearAll = useCallback(() => {
    setFilters((f) => ({ ...DEFAULT_FILTERS, cat: f.cat }));
    setPage(1);
    setExtra(0);
  }, []);

  /* ---------- category tabs (roving tabindex, auto-activate) -------- */

  const tabKeys: TabKey[] = useMemo(() => ["all", ...tabs.map((t) => t.key)], [tabs]);

  const selectTab = (key: TabKey) => {
    patch({ cat: key });
    scrollToBrowse();
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = tabKeys.length;
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % n;
    else if (e.key === "ArrowLeft") next = (i - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    tabRefs.current[next]?.focus();
    selectTab(tabKeys[next]);
  };

  /* ---------- sheet (native <dialog>) ------------------------------- */

  const openSheet = () => {
    sheetRef.current?.showModal();
    setSheetOpen(true);
  };
  const closeSheet = () => sheetRef.current?.close();
  const onSheetClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) closeSheet(); // click on the backdrop
  };

  /* ---------- paging ------------------------------------------------ */

  const goToPage = (e: MouseEvent<HTMLAnchorElement>, n: number) => {
    e.preventDefault();
    setPage(n);
    setExtra(0);
    scrollToBrowse();
  };

  /* ---------- labels ------------------------------------------------ */

  const goalLabel = filters.goal ? GOALS.find((g) => g.key === filters.goal)?.label : null;
  const sortLabel = SORTS.find((o) => o.key === filters.sort)?.label.toLowerCase() ?? "recommended";
  const activeCount =
    Number(filters.goal !== null) +
    Number(filters.kcalMin > 0 || filters.kcalMax < KCAL_CAP) +
    Number(filters.veg) +
    Number(filters.sort !== "recommended");
  const parts = [
    filters.cat !== "all" ? CATEGORY_LABEL[filters.cat] : null,
    goalLabel,
    filters.kcalMin > 0 || filters.kcalMax < KCAL_CAP ? kcalLabel(filters) : null,
    filters.veg ? "vegetarian" : null,
  ].filter(Boolean);

  const head = showPicks ? results.slice(0, PICKS_AFTER) : results;
  const tail = showPicks ? results.slice(PICKS_AFTER) : [];
  const offset = head.length;
  const isHidden = (i: number) => i < start || i >= end;
  const activeTab = tabKeys.indexOf(filters.cat);
  const currentPage = Math.ceil(end / PAGE_SIZE);

  return (
    <>
      <Suspense fallback={null}>
        <UrlSync onQuery={applyQuery} />
      </Suspense>

      <div ref={anchorRef} id="browse" className={s.anchor} style={{ scrollMarginTop: "var(--nc-header-h)" }} />

      {/* ============ Sticky filter bar ============ */}
      <div className={cx(s.fbar, stuck && s.stuck)}>
        <div className={cx("nc-container", s.fbarInner)}>
          <div className={cx(s.row, s.rowTabs)}>
            <button
              type="button"
              className={s.fbtn}
              aria-haspopup="dialog"
              aria-controls="menu-filter-sheet"
              aria-expanded={sheetOpen}
              onClick={openSheet}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
                <circle cx="16" cy="7" r="2" />
                <circle cx="10" cy="17" r="2" />
              </svg>
              Filters
              {activeCount > 0 ? <span className={s.fbtnCount}>{activeCount}</span> : null}
            </button>

            <div className={s.tabs} role="tablist" aria-label="Category">
              {tabKeys.map((key, i) => {
                const tab = key === "all" ? null : tabs.find((t) => t.key === key);
                const selected = filters.cat === key;
                const thumb = tab?.thumb;
                const img = thumb?.cutout ?? (thumb?.photoUrl ? { src: thumb.photoUrl, w: 120, h: 120 } : null);
                return (
                  <button
                    key={key}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`menu-tab-${key}`}
                    aria-selected={selected}
                    aria-controls="menu-results"
                    tabIndex={i === (activeTab < 0 ? 0 : activeTab) ? 0 : -1}
                    className={cx(s.tab, selected && s.tabOn)}
                    onClick={() => selectTab(key)}
                    onKeyDown={(e) => onTabKey(e, i)}
                  >
                    {key === "all" ? (
                      <span className={cx(s.thumb, s.thumbAll)} aria-hidden="true">
                        <WedgeDial gapColor={selected ? "var(--nc-cream-0)" : "var(--nc-stone-100)"} className={s.thumbDial} />
                      </span>
                    ) : (
                      <span className={cx(s.thumb, tab && `nc-w-${tab.wedge}`, thumb && !thumb.cutout && s.thumbPhoto)} aria-hidden="true">
                        {img ? (
                          <Image
                            src={img.src}
                            width={img.w}
                            height={img.h}
                            alt=""
                            sizes="48px"
                            className={cx(key === "drinks" && s.thumbTall)}
                          />
                        ) : null}
                      </span>
                    )}
                    {key === "all" ? "All" : tab?.label}
                    {key === "all" ? <span className={s.tabCount}>{dishes.length}</span> : null}
                  </button>
                );
              })}
            </div>

            <SortSelect sort={filters.sort} onChange={patch} />
          </div>

          <div className={cx(s.row, s.rowFilters)}>
            <span className={s.label} aria-hidden="true">
              Goal
            </span>
            <GoalChips goal={filters.goal} onChange={patch} />
            <span className={s.sep} aria-hidden="true" />
            <KcalRange min={filters.kcalMin} max={filters.kcalMax} onChange={patch} />
            <span className={s.sep} aria-hidden="true" />
            <VegSwitch on={filters.veg} onChange={patch} />
          </div>
        </div>
      </div>

      {/* ============ Results ============ */}
      <section className={s.results} aria-labelledby="menu-results-h">
        {/* Keeps the outline h1 → h2 → h3: the dish cards are h3s and the picks h2 comes later. */}
        <h2 id="menu-results-h" className="nc-sr-only">
          All dishes
        </h2>
        <div className="nc-container">
          <div id="menu-results" role="tabpanel" aria-labelledby={`menu-tab-${filters.cat}`}>
            <div className={s.resultsBar}>
              <div className={s.countWrap}>
                <p className={s.count} aria-live="polite">
                  {isDefault ? (
                    <>
                      Showing <b>all {total} dishes</b> · sorted by recommended
                    </>
                  ) : (
                    <>
                      Showing{" "}
                      <b>
                        {total} {total === 1 ? "dish" : "dishes"}
                      </b>
                      {parts.length ? ` · ${parts.join(" · ")}` : ""} · sorted by {sortLabel}
                    </>
                  )}
                </p>
                {canClear ? (
                  <button type="button" className={s.clear} onClick={clearAll}>
                    Clear filters
                  </button>
                ) : null}
              </div>
              <div className={s.legend}>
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

            {total === 0 ? (
              <div className={s.empty}>
                <p className="nc-h4">
                  {dishes.length === 0 ? "The menu is being refreshed." : "No dishes match these filters."}
                </p>
                <p className="nc-muted">
                  {dishes.length === 0
                    ? "Please check back in a few minutes."
                    : "Try a wider kcal range or another goal."}
                </p>
                {dishes.length > 0 ? (
                  <Button variant="secondary" onClick={clearAll}>
                    Clear filters
                  </Button>
                ) : null}
              </div>
            ) : (
              <>
                <div className={cx("nc-grid nc-grid-4", s.grid)}>
                  {head.map((d, i) => (
                    <MenuCard key={d.id} dish={d} hidden={isHidden(i)} />
                  ))}
                </div>
                {showPicks ? (
                  <>
                    {picks}
                    <div className={cx("nc-grid nc-grid-4", s.grid)}>
                      {tail.map((d, i) => (
                        <MenuCard key={d.id} dish={d} hidden={isHidden(offset + i)} />
                      ))}
                    </div>
                  </>
                ) : null}
              </>
            )}

            {total > 0 ? (
              <div className={s.more}>
                <p className={s.moreCount}>
                  {start === 0 ? (
                    <>
                      You&apos;ve seen <b>{end}</b> of <b>{total}</b> {total === 1 ? "dish" : "dishes"}
                    </>
                  ) : (
                    <>
                      Showing <b>
                        {start + 1}–{end}
                      </b>{" "}
                      of <b>{total}</b> dishes
                    </>
                  )}
                </p>
                <div className={s.moreBar} aria-hidden="true">
                  <span style={{ width: `${(end / total) * 100}%`, marginLeft: `${(start / total) * 100}%` }} />
                </div>
                {end < total ? (
                  <Button variant="secondary" size="lg" onClick={() => setExtra((x) => x + 1)}>
                    Load {Math.min(PAGE_SIZE, total - end)} more
                    <ArrowIcon className={s.down} />
                  </Button>
                ) : null}
                {lastPage > 1 ? (
                  <nav className={s.pages} aria-label="Pagination">
                    <span className={s.pagesL}>Or browse by page</span>
                    <ol className={s.pager}>
                      {pageList(currentPage, lastPage).map((n, i) =>
                        n === "gap" ? (
                          <li key={`gap-${i}`}>
                            <span aria-hidden="true">…</span>
                          </li>
                        ) : (
                          <li key={n}>
                            <a
                              href={`${NS.menu}${buildQuery(filters, n) ? `?${buildQuery(filters, n)}` : ""}`}
                              aria-current={n === currentPage ? "page" : undefined}
                              aria-label={`Page ${n}`}
                              onClick={(e) => goToPage(e, n)}
                            >
                              {n}
                            </a>
                          </li>
                        ),
                      )}
                    </ol>
                  </nav>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* ============ Filter sheet (below 1180px) ============ */}
      <dialog
        ref={sheetRef}
        id="menu-filter-sheet"
        className={s.sheet}
        aria-labelledby="menu-sheet-title"
        onClose={() => setSheetOpen(false)}
        onClick={onSheetClick}
      >
        <div className={s.sheetBody}>
          <div className={s.sheetHandle} aria-hidden="true" />
          <div className={s.sheetHead}>
            <h2 id="menu-sheet-title">Filter &amp; sort</h2>
            <button type="button" className={s.sheetClose} aria-label="Close filters" onClick={closeSheet}>
              <CloseIcon />
            </button>
          </div>
          <div className={s.sheetGroup}>
            <span className={s.label}>Goal</span>
            <GoalChips goal={filters.goal} onChange={patch} className={s.wrap} />
          </div>
          <div className={s.sheetGroup}>
            <KcalRange
              min={filters.kcalMin}
              max={filters.kcalMax}
              onChange={patch}
              label="Calories per dish"
              className={s.sheetRange}
            />
          </div>
          <div className={s.sheetGroup}>
            <VegSwitch on={filters.veg} onChange={patch} />
          </div>
          <div className={cx(s.sheetGroup, s.sheetGroupLast)}>
            <span className={s.label}>Sort by</span>
            <SortChips sort={filters.sort} onChange={patch} />
          </div>
          <div className={s.sheetFoot}>
            <Button variant="ghost" onClick={clearAll}>
              Clear
            </Button>
            <Button
              onClick={() => {
                closeSheet();
                scrollToBrowse();
              }}
            >
              Show {total} {total === 1 ? "dish" : "dishes"}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
