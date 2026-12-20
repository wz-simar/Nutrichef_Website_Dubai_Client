/**
 * Where the redesigned site lives.
 *
 * While the redesign is being signed off it is staged under /new-site, next to the
 * live site at /. Every redesigned component builds its internal links with `ns()`
 * (and absolute URLs with `nsUrl()`), so going live is one change: set
 * NEW_SITE_BASE to "" (and move app/(new)/new-site/* to the root).
 *
 * Pages that are NOT redesigned (why-us, faq, contact-us, SEO landings, blog posts,
 * auth, profile, payment, meal-plans …) keep plain root URLs ("/faq").
 */
import { SITE_URL } from "@/lib/site-config";

export const NEW_SITE_BASE = "/new-site";

/**
 * Path inside the redesigned site.
 *   ns("/")            → "/new-site"
 *   ns("/menu")        → "/new-site/menu"
 *   ns("/#goals")      → "/new-site#goals"
 *   ns("/plans#trial") → "/new-site/plans#trial"
 * With NEW_SITE_BASE = "" every path comes back unchanged.
 */
export function ns(path: string = "/"): string {
  if (!NEW_SITE_BASE) return path;
  if (path === "/" || path === "") return NEW_SITE_BASE;
  if (path.startsWith("/#") || path.startsWith("/?")) return `${NEW_SITE_BASE}${path.slice(1)}`;
  return `${NEW_SITE_BASE}${path}`;
}

/** Absolute URL of a redesigned page (JSON-LD, canonicals). nsUrl("/") → "https://…/new-site". */
export function nsUrl(path: string = "/"): string {
  const p = ns(path);
  return p === "/" ? SITE_URL : `${SITE_URL}${p}`;
}

/**
 * Pathname with the base removed, for route rules written against the final URLs
 * ("/new-site/menu/x" → "/menu/x", "/new-site" → "/"). Paths outside the base are
 * returned unchanged.
 */
export function stripBase(pathname: string | null): string {
  const p = pathname || "/";
  if (!NEW_SITE_BASE) return p;
  if (p === NEW_SITE_BASE) return "/";
  if (p.startsWith(`${NEW_SITE_BASE}/`)) return p.slice(NEW_SITE_BASE.length);
  return p;
}

/**
 * `prefetch` value for a Next <Link> in the redesigned site. A link that leaves the staged
 * site (a live-site page such as "/faq" or "/blogs/<slug>") gets `false`: those pages use
 * the other root layout, so following the link is a full page load and a prefetched
 * payload is thrown away. Same-site and hash links get `undefined` (Next's default).
 * With NEW_SITE_BASE = "" (go-live) it always returns `undefined`.
 */
export function prefetchFor(href: string): false | undefined {
  if (!NEW_SITE_BASE || !href.startsWith("/") || href.startsWith("//")) return undefined;
  const path = href.split(/[?#]/)[0] || "/";
  if (path === NEW_SITE_BASE || path.startsWith(`${NEW_SITE_BASE}/`)) return undefined;
  return false;
}

/** Redesigned pages, as used across the new chrome and sections. */
export const NS = {
  home: ns("/"),
  menu: ns("/menu"),
  plans: ns("/plans"),
  trial: ns("/plans#trial"),
  goals: ns("/#goals"),
  howItWorks: ns("/#how-it-works"),
  price: ns("/#price"),
  blogs: ns("/blogs"),
  dish: (slug: string) => ns(`/menu/${slug}`),
} as const;
