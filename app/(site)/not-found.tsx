/**
 * Live-site 404 boundary for notFound() calls in live pages (e.g. an unknown /blogs/<slug>).
 * With two root layouts there is no app/not-found.tsx; this renders Next's own built-in 404
 * UI inside the live site's layout, as the single root layout did before. Unmatched URLs are
 * handled by app/global-not-found.tsx.
 */
export { default } from "next/dist/client/components/builtin/not-found";
