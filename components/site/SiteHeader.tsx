"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { RegionSelector } from "./RegionSelector";
import { SiteMenuOverlay } from "./SiteMenuOverlay";
import { Button } from "@/components/nc/Button";
import { Logo } from "@/components/nc/Logo";
import { cx } from "@/components/nc/cx";
import { ArrowIcon, CloseIcon, MenuIcon } from "@/components/nc/icons";
import { useAuth } from "@/contexts/AuthContext";
import { BLOG_HUB_HREF } from "./links";
import styles from "./SiteHeader.module.css";
import { NS, prefetchFor } from "@/lib/redesign/routes";

/**
 * Sign-in returns to the redesigned page it was opened from (e.g. /new-site/plans), or to the
 * redesigned home from anywhere else (the login page itself is the live site's).
 */
function loginHref(pathname: string): string {
  const back = pathname === NS.home || pathname.startsWith(`${NS.home.replace(/\/$/, "")}/`) ? pathname : NS.home;
  return `/auth/login?redirect=${encodeURIComponent(back)}`;
}

/** Primary nav (mockup order). */
const PRIMARY_LINKS = [
  { href: NS.menu, label: "Menu" },
  { href: NS.plans, label: "Plans" },
  { href: NS.goals, label: "Goals" },
  { href: NS.howItWorks, label: "How it works" },
  { href: BLOG_HUB_HREF, label: "Blog" },
] as const;

/** Links the old navbar carried; kept in the drawer (and footer). */
const SECONDARY_LINKS = [
  { href: "/why-us", label: "Why us" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact-us", label: "Contact" },
  { href: "/blogs/Office-Meal-Delivery-Dubai", label: "Office meal delivery" },
] as const;

const LG = "(min-width: 1024px)";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Visible, tabbable elements inside `root`, in DOM order. */
function tabbables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.tabIndex >= 0 && el.getClientRects().length > 0 && !el.closest("[inert]"),
  );
}

/**
 * Make everything outside `keep` inert (walks up to <body>, marking each ancestor's siblings).
 * Returns an undo that clears only the elements this call marked.
 */
function inertOutside(keep: HTMLElement): () => void {
  const marked: Element[] = [];
  for (let node: HTMLElement | null = keep; node && node !== document.body; node = node.parentElement) {
    const parent: HTMLElement | null = node.parentElement;
    if (!parent) break;
    for (const sib of Array.from<Element>(parent.children)) {
      if (sib === node || sib.hasAttribute("inert") || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(sib.tagName)) continue;
      sib.setAttribute("inert", "");
      marked.push(sib);
    }
  }
  return () => marked.forEach((el) => el.removeAttribute("inert"));
}

function isCurrent(pathname: string, href: string): boolean {
  if (href.includes("#")) return false;
  return pathname === href || (href !== "/" && href !== NS.home && pathname.startsWith(`${href}/`));
}

function initialsOf(name?: string): string {
  if (!name) return "U";
  return name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/** Logged-in account button + dropdown (name, contact, goals, log out). */
function AccountMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    // Capture phase + preventDefault: Escape closes this menu first, not the drawer around it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  const contact = user?.email || (user?.phone ? `+${user.countryCode} ${user.phone}` : "");

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        className="flex min-h-11 items-center gap-2 rounded-full border border-nc-line bg-nc-cream-0 py-1 pl-1 pr-3 text-sm font-semibold text-nc-forest-900 transition-colors hover:border-nc-line-2"
      >
        <span
          className="grid h-8 w-8 place-items-center rounded-full bg-nc-forest-600 text-xs font-bold text-white"
          aria-hidden="true"
        >
          {initialsOf(user?.name)}
        </span>
        <span className="max-w-[110px] truncate">{user?.name || "Account"}</span>
        <svg
          className={cx("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open ? (
        <div
          id={menuId}
          className="absolute right-0 top-full z-[80] mt-2 w-[230px] rounded-[20px] border border-nc-line bg-nc-cream-0 py-2 shadow-nc-2"
        >
          <div className="border-b border-nc-line px-4 py-3">
            <p className="truncate text-sm font-semibold text-nc-forest-900">{user?.name || "User"}</p>
            {contact ? <p className="truncate text-xs text-nc-ink-2">{contact}</p> : null}
          </div>
          <Link
            href="/profile/goal"
            prefetch={prefetchFor("/profile/goal")}
            className="flex min-h-11 items-center px-4 text-sm font-semibold text-nc-forest-900 hover:bg-nc-stone-100"
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
          >
            My goals &amp; profile
          </Link>
          <Link
            href={NS.plans}
            className="flex min-h-11 items-center px-4 text-sm font-semibold text-nc-forest-900 hover:bg-nc-stone-100"
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
          >
            My plan
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              setOpen(false);
              onNavigate?.();
            }}
            className="flex min-h-11 w-full items-center px-4 text-left text-sm font-semibold text-[#B42318] hover:bg-[#FEF3F2]"
          >
            Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Global header (replaces components/Navbar.tsx). Sticky, cream glass.
 * ≥1024: logo · nav · region/language · Log in or account · Build my plan.
 * <1024: logo · CTA · menu button → drawer with every nav link, region,
 * account and the full-site overlay (language select).
 */
export function SiteHeader() {
  const pathname = usePathname() || "/";
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [fullMenuOpen, setFullMenuOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  /** Set by closes that should hand focus back to the menu button (Escape, close button, backdrop). */
  const returnFocus = useRef(false);
  const drawerId = useId();

  // While the drawer is open: lock scroll, make the page behind it inert, move focus in,
  // trap Tab / Shift+Tab inside the panel, close on Escape. On close, focus returns to the
  // menu button when the close came from Escape, the close button or the backdrop.
  useEffect(() => {
    if (!open) return;
    const layer = layerRef.current;
    const panel = panelRef.current;
    const burger = burgerRef.current;
    document.body.style.overflow = "hidden";
    const undoInert = layer ? inertOutside(layer) : () => {};
    const t = window.setTimeout(() => closeRef.current?.focus(), 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (e.defaultPrevented) return;
        // An open popover inside the panel (region / language) owns this Escape: it closes
        // itself and the drawer stays open. RegionSelector listens on window (bubble), which
        // runs after this document listener, so it cannot preventDefault in time.
        if (panel?.querySelector('[aria-expanded="true"]')) return;
        returnFocus.current = true;
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = tabbables(panel);
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (!(current instanceof HTMLElement) || !panel.contains(current)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && current === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      undoInert();
      if (returnFocus.current) {
        returnFocus.current = false;
        burger?.focus();
      }
    };
  }, [open]);

  // Close the drawer when the viewport grows to desktop.
  useEffect(() => {
    const mq = window.matchMedia(LG);
    const onChange = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const close = () => setOpen(false);
  /** Close and hand focus back to the menu button. */
  const dismiss = () => {
    returnFocus.current = true;
    setOpen(false);
  };

  return (
    <>
      <header className={cx("nc nc-site-header pt-[env(safe-area-inset-top,0px)]", styles.header)}>
        <div className="nc-container nc-site-header__inner">
          <Logo onClick={close} />
          <nav className="nc-nav" aria-label="Primary">
            {PRIMARY_LINKS.map((l) => (
              <Link key={l.href} href={l.href} aria-current={isCurrent(pathname, l.href) ? "page" : undefined}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="nc-header-actions">
            <RegionSelector />
            {isAuthenticated ? (
              <div className="nc-header-login">
                <AccountMenu />
              </div>
            ) : (
              <Button href={loginHref(pathname)} variant="ghost" size="sm" className="nc-header-login">
                Log in
              </Button>
            )}
            {pathname === NS.plans ? (
              /* On the plan builder itself the CTA would link to this page: phones get "Log in" instead
                 (desktop already shows it), signed-in visitors get nothing extra. */
              !isAuthenticated ? (
                <Button href={loginHref(pathname)} variant="secondary" size="sm" className="nc-header-cta-short">
                  Log in
                </Button>
              ) : null
            ) : (
              <>
                <Button href={NS.plans} size="sm" arrow className="nc-header-cta-long">
                  Build my plan
                </Button>
                <Button href={NS.plans} size="sm" className="nc-header-cta-short">
                  Build plan
                </Button>
              </>
            )}
            <button
              ref={burgerRef}
              type="button"
              className="nc-menu-btn"
              aria-expanded={open}
              aria-controls={drawerId}
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / tablet drawer. Outside <header>: its backdrop-filter would
          otherwise become the containing block for this fixed layer. */}
      <div
        ref={layerRef}
        className={cx(
          // z-95: above the WhatsApp FAB (z-90), below the full-site SiteMenuOverlay (z-100).
          "nc fixed inset-0 z-[95] lg:hidden",
          // Visibility flips at once on open (so focus can move in on the next tick) and is
          // delayed on close so the slide-out stays visible.
          open ? "visible" : "invisible transition-[visibility] delay-500",
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          className={cx(
            "absolute inset-0 bg-nc-forest-950/30 backdrop-blur-[2px] transition-opacity duration-500",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={dismiss}
        />
        <div
          ref={panelRef}
          id={drawerId}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className={cx(
            "absolute inset-y-0 right-0 flex w-full max-w-[420px] flex-col bg-nc-cream-50 shadow-nc-3 transition-transform duration-500 ease-nc-out",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex h-[var(--nc-header-h)] shrink-0 items-center justify-between border-b border-nc-line px-5 pt-[env(safe-area-inset-top,0px)]">
            <Logo onClick={close} />
            <button
              ref={closeRef}
              type="button"
              className="nc-menu-btn"
              style={{ display: "inline-flex" }}
              aria-label="Close menu"
              onClick={dismiss}
            >
              <CloseIcon />
            </button>
          </div>
          <nav
            className="flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(24px+env(safe-area-inset-bottom,0px))] pt-4"
            aria-label="Mobile"
          >
            <ul className="grid">
              {PRIMARY_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={close}
                    aria-current={isCurrent(pathname, l.href) ? "page" : undefined}
                    className="flex min-h-14 items-center justify-between border-b border-nc-line font-nc-display text-[26px] font-medium tracking-[-0.015em] text-nc-forest-900"
                  >
                    {l.label}
                    <ArrowIcon className="h-5 w-5 text-nc-forest-600" />
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-4 grid grid-cols-2 gap-x-4">
              {SECONDARY_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    prefetch={prefetchFor(l.href)}
                    onClick={close}
                    className="flex min-h-11 items-center text-[15px] font-semibold text-nc-ink-2 hover:text-nc-forest-900"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <RegionSelector align="left" />
              {isAuthenticated ? (
                <AccountMenu onNavigate={close} />
              ) : (
                <Button href={loginHref(pathname)} variant="secondary" size="sm" onClick={close}>
                  Log in
                </Button>
              )}
            </div>
            <div className="mt-6 grid gap-3">
              <Button href={NS.plans} block arrow onClick={close}>
                Build my plan
              </Button>
              <Button
                variant="ghost"
                block
                onClick={() => {
                  setFullMenuOpen(true);
                  close();
                }}
              >
                Full site menu &amp; language
              </Button>
            </div>
          </nav>
        </div>
      </div>

      {/* Its opener sits in the drawer, which is closed (inert) by then, so focus returns to the burger. */}
      <SiteMenuOverlay
        isOpen={fullMenuOpen}
        onClose={() => {
          setFullMenuOpen(false);
          burgerRef.current?.focus();
        }}
      />
    </>
  );
}
