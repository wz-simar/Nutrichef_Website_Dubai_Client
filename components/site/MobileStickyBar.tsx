"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/nc/Button";
import { cx } from "@/components/nc/cx";
import { WhatsAppIcon } from "@/components/nc/icons";
import { PRICES } from "@/lib/redesign/samples";
import { whatsappLink } from "@/lib/site-config";
import { PAGE_MBAR_ATTR, mobileBarFor } from "./mbarRoutes";
import { NS } from "@/lib/redesign/routes";

/** Element whose bottom edge reveals the bar; falls back to 80% of a screen. */
const HERO_SELECTOR = "[data-nc-hero], #hero";
/** Sections with their own price/CTA bar (e.g. the homepage price check): the bar steps aside while one is on screen. */
const HIDE_SELECTOR = "[data-nc-mbar-hide]";

/**
 * Phones only (<768px, CSS): [WhatsApp] [Build my plan · from AED {perDay}/day].
 * Slides in once the hero has scrolled away. Replaces the floating WhatsApp
 * button on phones (WhatsAppButton hides itself below md on these routes).
 * Hidden while a [data-nc-mbar-hide] section is in view, so it never shows a
 * second, different price next to a live estimate. Routes without it, or with
 * their own page bar (dish pages), are listed in mbarRoutes.ts. A page-bar
 * route that renders without its bar (an unknown /menu/<slug> 404) gets this
 * bar instead, so phones always keep a WhatsApp and plan action.
 */
export function MobileStickyBar() {
  const pathname = usePathname();
  const kind = mobileBarFor(pathname);
  /** Pathname of a "page" route whose own bar never rendered (e.g. a 404): the site bar stands in. */
  const [fallbackPath, setFallbackPath] = useState<string | null>(null);
  const enabled = kind === "site" || (kind === "page" && fallbackPath === pathname);

  useEffect(() => {
    if (kind !== "page") return;
    const selector = `[${PAGE_MBAR_ATTR}]`;
    let frame = 0;
    let mo: MutationObserver | null = null;
    const check = () => {
      frame = 0;
      const hasPageBar = document.querySelector(selector) !== null;
      setFallbackPath(hasPageBar ? null : pathname);
      if (hasPageBar) mo?.disconnect();
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };
    schedule();
    // The page bar can arrive after this effect (streamed segment): keep looking until it does.
    if (typeof MutationObserver !== "undefined") {
      mo = new MutationObserver(schedule);
      mo.observe(document.body, { childList: true, subtree: true });
    }
    return () => {
      mo?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [kind, pathname]);
  const [visible, setVisible] = useState(false);
  const [suppressed, setSuppressed] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const evaluate = () => {
      frame = 0;
      const hero = document.querySelector(HERO_SELECTOR);
      const past = hero ? hero.getBoundingClientRect().bottom < 80 : window.scrollY > window.innerHeight * 0.8;
      setVisible(past);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(evaluate);
    };
    frame = window.requestAnimationFrame(evaluate);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [enabled, pathname]);

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === "undefined") return;
    const targets = Array.from(document.querySelectorAll(HIDE_SELECTOR));
    if (targets.length === 0) return;
    const onScreen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      setSuppressed(onScreen.size > 0);
    });
    targets.forEach((t) => io.observe(t));
    return () => {
      io.disconnect();
      setSuppressed(false);
    };
  }, [enabled, pathname]);

  if (!enabled) return null;
  const shown = visible && !suppressed;

  return (
    <div className={cx("nc nc-mbar", shown && "nc-is-visible")} role="region" aria-label="Quick actions" inert={!shown}>
      <a
        className="nc-btn nc-btn-whatsapp"
        href={whatsappLink("Hi NutriChef, I'd like to know more about your meal plans in Dubai.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with NutriChef on WhatsApp"
      >
        <WhatsAppIcon />
      </a>
      <Button href={NS.plans}>
        Build my plan
        <span className="nc-mbar__price">from&nbsp;AED&nbsp;{PRICES.perDay}/day</span>
      </Button>
    </div>
  );
}
