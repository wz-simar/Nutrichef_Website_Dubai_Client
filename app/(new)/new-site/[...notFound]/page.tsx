import { notFound } from "next/navigation";

/**
 * Unmatched /new-site/* URLs: 404 inside the redesigned site's chrome (renders ./not-found.tsx).
 * Unmatched URLs outside /new-site are handled by app/global-not-found.tsx.
 */
export default function UnmatchedNewSiteRoute() {
  notFound();
}
