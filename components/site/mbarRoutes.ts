/**
 * Which phone bottom bar a route gets. One place for the rules, read by
 * MobileStickyBar (the site bar) and WhatsAppButton (hides its floating
 * button on phones whenever any bottom bar is shown).
 *
 *   "site" — the site-wide MobileStickyBar.
 *   "page" — the page renders its own bar (dish pages: DishMobileBar; /plans: MobileSummaryBar), so the site bar steps aside.
 *            The page bar carries PAGE_MBAR_ATTR; when a "page" route renders without one (an
 *            unknown /menu/<slug> 404), MobileStickyBar falls back to the site bar, so phones
 *            are never left with no bottom bar and no floating WhatsApp button.
 *   "none" — flows with their own bottom actions; the floating WhatsApp button stays on phones.
 */
import { stripBase } from "@/lib/redesign/routes";

export type MobileBarKind = "site" | "page" | "none";

/** Attribute a page-owned bar renders (DishMobileBar, plans MobileSummaryBar), read by MobileStickyBar's fallback. */
export const PAGE_MBAR_ATTR = "data-nc-page-mbar";

/** Routes (and their sub-routes) with no bottom bar at all. */
const MBAR_HIDDEN_PREFIXES = ["/auth", "/payment", "/profile", "/subscribe", "/meal-plans"];

/**
 * Routes that render their own bottom bar. `/menu/<slug>` is the dish page (`/menu` itself keeps the
 * site bar); `/plans` is the plan builder (price bar + bottom sheet). Sub-routes of /plans have no bar.
 */
const PAGE_BAR_ROUTES: RegExp[] = [/^\/menu\/[^/]+\/?$/, /^\/plans\/?$/];
const PLANS_SUBROUTE = /^\/plans\/./;

const under = (p: string, prefix: string) => p === prefix || p.startsWith(`${prefix}/`);

export function mobileBarFor(pathname: string | null): MobileBarKind {
  // Rules are written against the final URLs; drop the /new-site staging prefix first.
  const p = stripBase(pathname);
  if (MBAR_HIDDEN_PREFIXES.some((prefix) => under(p, prefix)) || PLANS_SUBROUTE.test(p)) return "none";
  if (PAGE_BAR_ROUTES.some((re) => re.test(p))) return "page";
  return "site";
}

/** A bottom bar (site or page-owned) is shown on phones. */
export function showsMobileBar(pathname: string | null): boolean {
  return mobileBarFor(pathname) !== "none";
}

/** The site-wide MobileStickyBar renders on this route. */
export function showsSiteMobileBar(pathname: string | null): boolean {
  return mobileBarFor(pathname) === "site";
}
