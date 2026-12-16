"use client";
/**
 * Phones only (<768px): sticky plan bar (mockup 07 "sheet", floating state) that opens a bottom
 * sheet with the full price breakdown. The sheet is a modal <dialog> (showModal: the page behind
 * is inert, Escape closes it); Tab is also wrapped inside it, and focus returns to the opener.
 *
 * The bar carries PAGE_MBAR_ATTR: /plans is a "page bar" route in components/site/mbarRoutes.ts,
 * so the site MobileStickyBar and the floating WhatsApp button step aside on phones.
 * It slides in once the visitor scrolls past the hero and steps aside while step 5's own pay
 * button, the Taste Trial panel or the footer is on screen.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/components/nc/cx";
import { DishImg } from "@/components/dish-nc/DishImg";
import { ArrowIcon, CloseIcon, WhatsAppIcon } from "@/components/nc/icons";
import { Tbc } from "@/components/nc/Tbc";
import { PAGE_MBAR_ATTR } from "@/components/site/mbarRoutes";
import type { PlanBuilderState } from "@/lib/plans-nc/usePlanBuilder";
import type { PlanBuilderDishData } from "@/lib/plans-nc/types";
import { whatsappLink } from "@/lib/site-config";
import { PLAN_IDS } from "./ids";
import { checkoutDisabled, continueLabel, PlanSummary, startCheckout } from "./PlanSummary";
import { summaryModel } from "./summaryModel";
import s from "./MobileSummaryBar.module.css";

const SHEET_ID = "plans-summary-sheet";
const SHEET_TITLE_ID = "plans-sheet-title";
const HIDE_TARGETS = [`#${PLAN_IDS.pay}`, `#${PLAN_IDS.trial}`, ".nc-site-footer"];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function MobileSummaryBar({ b, dishData }: { b: PlanBuilderState; dishData: PlanBuilderDishData }) {
  const m = summaryModel(b, dishData);
  const [pastHero, setPastHero] = useState(false);
  const [covered, setCovered] = useState(false);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  /* reveal after the hero; step aside over step 5's pay button, the trial panel and the footer */
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    let io: IntersectionObserver | null = null;
    let mo: MutationObserver | null = null;
    const seen = new Map<Element, boolean>();
    const observed = new Set<Element>();
    const watch = () => {
      if (!io) return;
      for (const sel of HIDE_TARGETS) {
        const el = document.querySelector(sel);
        if (el && !observed.has(el)) {
          observed.add(el);
          io.observe(el);
        }
      }
    };
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((entries) => {
        for (const e of entries) seen.set(e.target, e.isIntersecting);
        setCovered([...seen.values()].some(Boolean));
      });
      watch();
      // Targets can mount after this bar (client sections): keep looking for a while.
      if (typeof MutationObserver !== "undefined") {
        mo = new MutationObserver(watch);
        mo.observe(document.body, { childList: true, subtree: true });
      }
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io?.disconnect();
      mo?.disconnect();
    };
  }, []);

  const close = useCallback(() => {
    const d = dialogRef.current;
    if (d?.open) d.close(); // fires "close": state + focus return happen there
    else setOpen(false);
  }, []);

  const show = useCallback(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (!d.open) {
      if (typeof d.showModal === "function") d.showModal();
      else d.setAttribute("open", "");
    }
    setOpen(true);
    window.requestAnimationFrame(() => d.querySelector<HTMLElement>("[data-sheet-close]")?.focus());
  }, []);

  /* dialog lifecycle: Escape (cancel), backdrop click, focus return, Tab wrap */
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onClose = () => {
      setOpen(false);
      openerRef.current?.focus({ preventScroll: true });
    };
    const onCancel = (e: Event) => {
      e.preventDefault();
      close();
    };
    const onClick = (e: MouseEvent) => {
      if (e.target === d) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [...d.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !d.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !d.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    d.addEventListener("close", onClose);
    d.addEventListener("cancel", onCancel);
    d.addEventListener("click", onClick);
    d.addEventListener("keydown", onKey);
    return () => {
      d.removeEventListener("close", onClose);
      d.removeEventListener("cancel", onCancel);
      d.removeEventListener("click", onClick);
      d.removeEventListener("keydown", onKey);
    };
  }, [close]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => mq.matches && close();
    mq.addEventListener?.("change", onMq);
    return () => {
      root.style.overflow = prev;
      mq.removeEventListener?.("change", onMq);
    };
  }, [open, close]);

  const visible = open || (pastHero && !covered);
  const title =
    m.packageTitle && m.days ? (
      <>
        {m.nickname ? <Tbc>{m.nickname}</Tbc> : m.packageTitle} · {m.days} days
      </>
    ) : (
      m.goalTitle
    );

  return (
    <div className={cx("nc", s.root)}>
      {/* Price changes are announced once, by the page's live region in PlanBuilder. */}

      <div
        className={cx(s.bar, visible && s.isVisible, `nc-w-${m.wedge}`)}
        role="region"
        aria-label="Plan summary"
        inert={!visible}
        {...{ [PAGE_MBAR_ATTR]: "" }}
      >
        <span className={s.handle} aria-hidden="true" />
        <div className={s.row}>
          <span className={s.thumb} aria-hidden="true">
            {m.dish ? <DishImg dish={m.dish} sizes="44px" photoClassName={s.photo} /> : null}
          </span>
          <span className={s.txt}>
            <b>{title}</b>
            <span>{m.barSub}</span>
          </span>
          <button
            ref={openerRef}
            type="button"
            className={s.more}
            aria-label="Show price breakdown"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={SHEET_ID}
            onClick={show}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 15 6-6 6 6" />
            </svg>
          </button>
        </div>
        {b.quoteError || b.formError ? (
          <p className={s.err} aria-hidden="true">
            {b.formError || b.quoteError}
          </p>
        ) : null}
        <button
          type="button"
          className={cx("nc-btn nc-btn-light nc-btn-block", s.cta)}
          onClick={() => startCheckout(b)}
          disabled={checkoutDisabled(b)}
          aria-busy={b.checkoutLoading || undefined}
        >
          <span>
            {continueLabel(b, m)}
            {m.isEstimate && m.total && !b.quoteError && !b.checkoutLoading ? <span className={s.est}> est.</span> : null}
          </span>
          <span className={s.go} aria-hidden="true">
            <ArrowIcon />
          </span>
        </button>
      </div>

      <dialog ref={dialogRef} id={SHEET_ID} className={cx("nc", s.sheet)} aria-labelledby={SHEET_TITLE_ID} aria-modal="true">
        <div className={s.sheetInner}>
          <div className={s.sheetHead}>
            <span className={s.handle} aria-hidden="true" />
            <button type="button" className={s.close} onClick={close} aria-label="Close price breakdown" data-sheet-close="">
              <CloseIcon />
            </button>
          </div>
          <PlanSummary b={b} dishData={dishData} variant="sheet" headingId={SHEET_TITLE_ID} onNavigate={close} />
          <a className={cx("nc-link", s.sheetHelp)} href={whatsappLink("Hi NutriChef, can you help me choose a meal plan?")} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon width={16} height={16} />
            Questions? Chat on WhatsApp
          </a>
        </div>
      </dialog>
    </div>
  );
}
